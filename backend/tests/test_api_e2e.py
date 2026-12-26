from __future__ import annotations

import asyncio
import io
import shutil
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.config.settings import get_settings
from app.core.cache import cache
from app.core.storage import LocalDatabaseStore, db
from app.main import app
from app.rag.providers import LocalVectorStore, vector_adapter


@pytest_asyncio.fixture(scope="module", loop_scope="module")
async def client(tmp_path_factory):
    # Force mock mode & isolated temp storage so pytest never touches live APIs or local dev data
    s = get_settings()
    prev_env = (s.GROQ_API_KEY, s.PINECONE_API_KEY, s.UPSTASH_REDIS_REST_URL, s.UPSTASH_REDIS_REST_TOKEN, s.MOCK_MODE)
    s.GROQ_API_KEY = ""
    s.PINECONE_API_KEY = ""
    s.UPSTASH_REDIS_REST_URL = ""
    s.UPSTASH_REDIS_REST_TOKEN = ""
    s.MOCK_MODE = True

    tmp_dir = tmp_path_factory.mktemp("retriveos_test_db")
    prev_local = db.local
    prev_mode = db.storage_mode
    prev_vec = vector_adapter.local

    db.mongo_client = None
    db.mongo_db = None
    db.gridfs = None
    db.local = LocalDatabaseStore(tmp_dir)
    db.storage_mode = "local_dev_fallback"
    vector_adapter.local = LocalVectorStore(tmp_dir / "vectors")

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    s.GROQ_API_KEY, s.PINECONE_API_KEY, s.UPSTASH_REDIS_REST_URL, s.UPSTASH_REDIS_REST_TOKEN, s.MOCK_MODE = prev_env
    db.local = prev_local
    db.storage_mode = prev_mode
    vector_adapter.local = prev_vec
    shutil.rmtree(tmp_dir, ignore_errors=True)


@pytest.mark.asyncio(loop_scope="module")
async def test_health_and_mock_mode(client: AsyncClient):
    res = await client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["mode"] == "mock"
    assert body["storage_mode"] in ("mongodb", "local_dev_fallback")


@pytest.mark.asyncio(loop_scope="module")
async def test_model_selector_labels_hide_provider_but_keep_groq_models(client: AsyncClient):
    signup = await client.post(
        "/api/v1/auth/signup",
        json={"name": "Model Selector User", "email": "models@test.io", "password": "StrongPassword123!"},
    )
    assert signup.status_code == 201, signup.text
    headers = {"Authorization": f"Bearer {signup.json()['access_token']}"}

    res = await client.get("/api/v1/settings/providers", headers=headers)
    assert res.status_code == 200, res.text
    models = res.json()["available_llm_models"]
    assert [model["label"] for model in models] == [
        "GPT-6",
        "Claude Opus 4.5",
        "Claude Sonnet 4.5",
        "GPT-5.2",
        "Gemini 3 Pro",
        "Gemini 3 Deep Think",
        "Grok 4.1",
        "DeepSeek R1",
        "DeepSeek V3.2",
        "Asta",
        "Qwen3-Max",
        "Kimi K2",
        "GLM-4.7",
        "MiniMax M2",
        "Llama 4 Maverick",
        "Mistral Large",
        "Command A",
        "Perplexity Sonar",
        "Microsoft Phi-4",
    ]
    assert len({model["id"] for model in models}) == len(models)
    assert all(model["provider"] == "groq" for model in models)
    assert all("groq_model" not in model for model in models)
    assert get_settings().resolve_llm_model("premium/gpt-5.2") == "openai/gpt-oss-120b"
    assert get_settings().resolve_llm_model("premium/claude-sonnet-4.5") == "openai/gpt-oss-20b"
    embeddings = res.json()["available_embedding_models"]
    assert all("Pinecone" not in model["label"] for model in embeddings)
    assert all(model["provider"] == "pinecone" for model in embeddings)


@pytest.mark.asyncio(loop_scope="module")
async def test_full_end_to_end_rag_lifecycle(client: AsyncClient):
    # 1. Signup User A and User B (test project isolation)
    r_a = await client.post("/api/v1/auth/signup", json={"name": "Alice Dev", "email": "alice@test.io", "password": "StrongPassword123!"})
    assert r_a.status_code == 201, r_a.text
    token_a = r_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    r_b = await client.post("/api/v1/auth/signup", json={"name": "Bob Dev", "email": "bob@test.io", "password": "StrongPassword123!"})
    assert r_b.status_code == 201, r_b.text
    token_b = r_b.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # 2. User A creates a project
    p_res = await client.post(
        "/api/v1/projects",
        headers=headers_a,
        json={
            "name": "Acme Knowledge Base",
            "description": "Internal engineering docs and runbooks",
            "use_case": "Engineering Q&A",
            "llm_model": "openai/gpt-oss-120b",
            "embedding_model": "llama-text-embed-v2",
            "embedding_dimensions": 1024,
            "vector_db": "weaviate",
            "constraints": {"quality_target": "high", "max_latency_ms": 1200, "cost_target": "balanced"},
        },
    )
    assert p_res.status_code == 201, p_res.text
    assert p_res.json()["item"]["vector_db"] == "pinecone"
    project_id = p_res.json()["item"]["id"]

    # Authorization: User B MUST NOT access User A's project
    deny = await client.get(f"/api/v1/projects/{project_id}", headers=headers_b)
    assert deny.status_code == 403

    # 3. Upload a markdown document
    md_content = b"""# Authentication Architecture
RetriveOs uses JWT access tokens and HTTP-only refresh cookies for session security.
Passwords are hashed with PBKDF2-HMAC-SHA256 using 120,000 iterations.

## API Key Rotation
Rotate API keys every 90 days by generating a new key, updating your client secret store, and revoking the previous key from the dashboard.

## Data Isolation
Every project receives an isolated Pinecone namespace and metadata filters on project_id.
"""
    up_res = await client.post(
        f"/api/v1/projects/{project_id}/documents",
        headers=headers_a,
        files={"file": ("security-guide.md", io.BytesIO(md_content), "text/markdown")},
    )
    assert up_res.status_code == 202, up_res.text
    doc_id = up_res.json()["item"]["id"]

    # Duplicate upload detection
    dup_res = await client.post(
        f"/api/v1/projects/{project_id}/documents",
        headers=headers_a,
        files={"file": ("security-guide-copy.md", io.BytesIO(md_content), "text/markdown")},
    )
    assert dup_res.status_code == 409

    # Reject unsupported file extension
    bad_res = await client.post(
        f"/api/v1/projects/{project_id}/documents",
        headers=headers_a,
        files={"file": ("malware.exe", io.BytesIO(b"MZ"), "application/octet-stream")},
    )
    assert bad_res.status_code == 400

    # Wait briefly for async ingestion job to finish
    for _ in range(30):
        d_res = await client.get(f"/api/v1/documents/{doc_id}", headers=headers_a)
        assert d_res.status_code == 200
        if d_res.json()["item"]["status"] == "COMPLETED":
            break
        await asyncio.sleep(0.15)
    doc_detail = d_res.json()
    assert doc_detail["item"]["status"] == "COMPLETED"
    assert len(doc_detail["chunks"]) >= 1
    assert len(doc_detail["sections"]) >= 2

    # 4. Run Autonomous Pipeline Build
    b_res = await client.post(f"/api/v1/projects/{project_id}/pipeline/build", headers=headers_a)
    assert b_res.status_code == 201, b_res.text
    pv = b_res.json()["item"]
    assert pv["lifecycle_state"] == "active"

    # Agents recorded runs
    ar_res = await client.get(f"/api/v1/projects/{project_id}/agents/runs", headers=headers_a)
    assert ar_res.status_code == 200
    assert len(ar_res.json()["items"]) >= 5

    # 5. Generate Evaluation Dataset & Run Evaluation
    ds_res = await client.post(f"/api/v1/projects/{project_id}/evaluations/generate-dataset", headers=headers_a, json={"max_questions": 4})
    assert ds_res.status_code == 201, ds_res.text
    ds_id = ds_res.json()["item"]["id"]

    ev_res = await client.post(f"/api/v1/projects/{project_id}/evaluations/run", headers=headers_a, json={"dataset_id": ds_id})
    assert ev_res.status_code == 201, ev_res.text
    ev = ev_res.json()["item"]
    assert ev["metrics"]["recall_at_k"] > 0

    # Generating again creates a new version without replacing the prior dataset or its result.
    ds2_res = await client.post(f"/api/v1/projects/{project_id}/evaluations/generate-dataset", headers=headers_a, json={"max_questions": 4})
    assert ds2_res.status_code == 201, ds2_res.text
    ds2 = ds2_res.json()["item"]
    assert ds2["id"] != ds_id
    assert ds2["version"] == ds_res.json()["item"]["version"] + 1
    assert ds2["items"][0]["question"] != ds_res.json()["item"]["items"][0]["question"]

    eval_list = await client.get(f"/api/v1/projects/{project_id}/evaluations", headers=headers_a)
    assert eval_list.status_code == 200
    assert {dataset["id"] for dataset in eval_list.json()["datasets"]} == {ds_id, ds2["id"]}
    assert [run["dataset_id"] for run in eval_list.json()["runs"]] == [ds_id]

    ev2_res = await client.post(
        f"/api/v1/projects/{project_id}/evaluations/run",
        headers=headers_a,
        json={"dataset_id": ds2["id"]},
    )
    assert ev2_res.status_code == 201, ev2_res.text
    eval_list = await client.get(f"/api/v1/projects/{project_id}/evaluations", headers=headers_a)
    assert eval_list.status_code == 200
    assert {run["dataset_id"] for run in eval_list.json()["runs"]} == {ds_id, ds2["id"]}

    # 6. Create & Run Experiment
    ex_res = await client.post(f"/api/v1/projects/{project_id}/experiments", headers=headers_a, json={"name": "Hybrid vs Dense", "dataset_id": ds_id})
    assert ex_res.status_code == 201
    exp_id = ex_res.json()["item"]["id"]

    run_ex = await client.post(f"/api/v1/experiments/{exp_id}/run", headers=headers_a)
    assert run_ex.status_code == 200, run_ex.text
    exp_done = run_ex.json()["item"]
    assert exp_done["status"] == "COMPLETED"
    assert exp_done["winner_candidate_id"] is not None

    # 7. Playground Query + Citations
    q_res = await client.post(
        f"/api/v1/projects/{project_id}/query",
        headers=headers_a,
        json={"query": "How do I rotate API keys?"},
    )
    assert q_res.status_code == 200, q_res.text
    trace = q_res.json()["trace"]
    assert len(trace["citations"]) >= 1
    assert "rotate" in trace["answer"].lower() or "api key" in trace["answer"].lower()
    conversation_id = q_res.json()["conversation_id"]
    conversations = await client.get(f"/api/v1/projects/{project_id}/conversations", headers=headers_a)
    assert conversations.status_code == 200
    assert any(item["id"] == conversation_id for item in conversations.json()["items"])
    conversation = await client.get(f"/api/v1/conversations/{conversation_id}", headers=headers_a)
    assert conversation.status_code == 200
    saved_messages = conversation.json()["item"]["messages"]
    assert [message["role"] for message in saved_messages] == ["user", "assistant"]
    assert saved_messages[0]["content"] == "How do I rotate API keys?"

    # 8. Incremental Document Update
    unchanged = await client.post(
        f"/api/v1/documents/{doc_id}/versions",
        headers=headers_a,
        files={"file": ("security-guide.md", io.BytesIO(md_content), "text/markdown")},
    )
    assert unchanged.status_code == 202
    assert unchanged.json()["status"] == "unchanged"

    updated_md = md_content + b"\n## Audit Logging\nAll sensitive administrative operations are recorded with timestamps.\n"
    changed = await client.post(
        f"/api/v1/documents/{doc_id}/versions",
        headers=headers_a,
        files={"file": ("security-guide.md", io.BytesIO(updated_md), "text/markdown")},
    )
    assert changed.status_code == 202
    assert changed.json()["status"] == "updating"
    for _ in range(30):
        dv = await client.get(f"/api/v1/documents/{doc_id}", headers=headers_a)
        if dv.json()["item"]["status"] == "COMPLETED" and dv.json()["item"]["version"] == 2:
            break
        await asyncio.sleep(0.15)
    assert dv.json()["item"]["version"] == 2
    # Config changed from default structure_aware -> orchestrator semantic, so safe full re-embed happened
    assert dv.json()["versions"][0]["reembedded_chunks"] >= 1

    # Now update v2 -> v3 under same pipeline config: unchanged sections MUST reuse chunks
    updated_md_v3 = updated_md + b"\n## Compliance\nSOC2 controls are reviewed quarterly.\n"
    changed_v3 = await client.post(
        f"/api/v1/documents/{doc_id}/versions",
        headers=headers_a,
        files={"file": ("security-guide.md", io.BytesIO(updated_md_v3), "text/markdown")},
    )
    assert changed_v3.status_code == 202
    for _ in range(30):
        dv3 = await client.get(f"/api/v1/documents/{doc_id}", headers=headers_a)
        if dv3.json()["item"]["status"] == "COMPLETED" and dv3.json()["item"]["version"] == 3:
            break
        await asyncio.sleep(0.15)
    assert dv3.json()["item"]["version"] == 3
    assert dv3.json()["versions"][0]["reused_chunks"] >= 1

    # 9. Deploy Hosted Chatbot (password-protected) + API Key /v1/query
    dep_res = await client.post(
        f"/api/v1/projects/{project_id}/deployments",
        headers=headers_a,
        json={"name": "Acme Bot", "access_mode": "password", "password": "bot-password-1"},
    )
    assert dep_res.status_code == 201, dep_res.text
    dep_id = dep_res.json()["item"]["id"]
    slug = dep_res.json()["item"]["slug"]

    pub_res = await client.post(f"/api/v1/deployments/{dep_id}/publish", headers=headers_a)
    assert pub_res.json()["item"]["status"] == "PUBLISHED"

    # Wrong password rejected
    bad_pw = await client.post(f"/api/v1/public/deployments/{slug}/query", json={"query": "Data isolation", "password": "wrong"})
    assert bad_pw.status_code == 401
    ok_pw = await client.post(f"/api/v1/public/deployments/{slug}/query", json={"query": "Data isolation", "password": "bot-password-1"})
    assert ok_pw.status_code == 200
    assert len(ok_pw.json()["citations"]) >= 1

    # API Key creation & /v1/query
    key_res = await client.post(f"/api/v1/projects/{project_id}/api-keys", headers=headers_a, json={"name": "CI Integration"})
    assert key_res.status_code == 201
    secret_key = key_res.json()["secret_key"]
    key_id = key_res.json()["item"]["id"]

    ext_q = await client.post("/v1/query", headers={"X-API-Key": secret_key}, json={"query": "What hashing is used for passwords?"})
    assert ext_q.status_code == 200
    assert len(ext_q.json()["citations"]) >= 1

    # Revoke key & verify blocked
    await client.delete(f"/api/v1/api-keys/{key_id}", headers=headers_a)
    revoked_q = await client.post("/v1/query", headers={"X-API-Key": secret_key}, json={"query": "Test"})
    assert revoked_q.status_code == 401

    # 10. Analytics & Dashboard summary
    an_res = await client.get(f"/api/v1/projects/{project_id}/analytics", headers=headers_a)
    assert an_res.status_code == 200
    assert an_res.json()["total_queries"] >= 3

    sum_res = await client.get("/api/v1/dashboard/summary", headers=headers_a)
    assert sum_res.status_code == 200
    assert sum_res.json()["total_projects"] == 1
    assert sum_res.json()["total_documents"] == 1
