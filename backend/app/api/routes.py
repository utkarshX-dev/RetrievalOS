from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from typing import Literal
from uuid import uuid4
from datetime import datetime, timezone
import asyncio
import hashlib
import secrets
from app.rag.providers import ProviderStatus

router = APIRouter()

def now(): return datetime.now(timezone.utc).isoformat()
store = {"projects": [], "documents": [], "pipelines": [], "experiments": [], "deployments": [], "messages": [], "events": []}

users = {}
sessions = {}

class SignupCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)

class LoginCreate(BaseModel):
    email: str
    password: str

def password_hash(password: str, salt: str | None = None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.sha256((salt + password).encode()).hexdigest()
    return salt, digest

@router.post("/v1/auth/signup", status_code=201)
async def signup(body: SignupCreate):
    email = body.email.lower()
    if email in users:
        raise HTTPException(409, "An account already exists for this email")
    salt, digest = password_hash(body.password)
    user = {"id": str(uuid4()), "name": body.name, "email": email}
    users[email] = {"user": user, "salt": salt, "digest": digest}
    token = secrets.token_urlsafe(32)
    sessions[token] = user
    return {"item": user, "access_token": token, "mode": "local"}

@router.post("/v1/auth/login")
async def login(body: LoginCreate):
    email = body.email.lower()
    record = users.get(email)
    if not record:
        raise HTTPException(401, "Invalid email or password")
    _, digest = password_hash(body.password, record["salt"])
    if digest != record["digest"]:
        raise HTTPException(401, "Invalid email or password")
    token = secrets.token_urlsafe(32)
    sessions[token] = record["user"]
    return {"item": record["user"], "access_token": token, "mode": "local"}

@router.get("/v1/auth/me")
async def me(authorization: str | None = None):
    if authorization and authorization.startswith("Bearer "):
        user = sessions.get(authorization.removeprefix("Bearer "))
        if user:
            return {"item": user, "mode": "local"}
    raise HTTPException(401, "Authentication required")

@router.get("/providers")
async def provider_status():
    status=ProviderStatus.status()
    return {"items":status,"mode":"mock" if not all(status.values()) else "live"}

class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=1000)

class DocumentUpdate(BaseModel):
    status: Literal["UPLOADED","EXTRACTING","ANALYZING","CHUNKING","EMBEDDING","INDEXING","COMPLETED","FAILED"]

class PipelineCreate(BaseModel):
    project_id: str
    name: str = Field(default="Recommended pipeline", min_length=1, max_length=100)

class ExperimentCreate(BaseModel):
    project_id: str
    pipeline_id: str
    name: str = Field(default="Retrieval comparison", min_length=1)

class DeploymentCreate(BaseModel):
    project_id: str
    pipeline_id: str
    access_mode: Literal["private","public"] = "private"

class ChatCreate(BaseModel):
    pipeline_id: str
    message: str = Field(min_length=1, max_length=4000)

@router.get("/projects")
async def list_projects(): return {"items": store["projects"], "mode": "mock"}

@router.post("/projects", status_code=201)
async def create_project(body: ProjectCreate):
    item={"id":str(uuid4()),"name":body.name,"description":body.description,"created_at":now(),"document_count":0}
    store["projects"].append(item); return {"item":item,"mode":"mock"}

@router.get("/projects/{project_id}")
async def get_project(project_id: str):
    item=next((x for x in store["projects"] if x["id"]==project_id),None)
    if not item: raise HTTPException(404,"Project not found")
    return {"item":item,"mode":"mock"}

async def process_document(document_id: str):
    stages=["EXTRACTING","ANALYZING","CHUNKING","EMBEDDING","INDEXING","COMPLETED"]
    for stage in stages:
        await asyncio.sleep(0.35)
        item=next((x for x in store["documents"] if x["id"]==document_id),None)
        if item:
            item["status"]=stage
            item["progress"]={"EXTRACTING":15,"ANALYZING":30,"CHUNKING":50,"EMBEDDING":70,"INDEXING":88,"COMPLETED":100}[stage]
            store["events"].append({"id":str(uuid4()),"document_id":document_id,"stage":stage,"created_at":now()})
    item=next((x for x in store["documents"] if x["id"]==document_id),None)
    if item:
        item["chunks"]=max(1, len(item["filename"])//4)

@router.get("/documents")
async def list_documents(project_id: str | None = None):
    items=[x for x in store["documents"] if not project_id or x["project_id"]==project_id]
    return {"items":items,"mode":"mock"}

@router.post("/documents", status_code=202)
async def upload_document(background_tasks: BackgroundTasks, project_id: str, file: UploadFile=File(...)):
    if not file.filename: raise HTTPException(400,"Filename is required")
    content=await file.read()
    if len(content)>50*1024*1024: raise HTTPException(413,"Maximum file size is 50 MB")
    item={"id":str(uuid4()),"project_id":project_id,"filename":file.filename,"size":len(content),"status":"UPLOADED","progress":5,"chunks":0,"created_at":now()}
    store["documents"].append(item)
    background_tasks.add_task(process_document,item["id"])
    return {"item":item,"mode":"mock","notice":"Deterministic mock processing started"}

@router.get("/documents/{document_id}")
async def get_document(document_id: str):
    item=next((x for x in store["documents"] if x["id"]==document_id),None)
    if not item: raise HTTPException(404,"Document not found")
    return {"item":item,"mode":"mock"}

@router.get("/pipelines")
async def list_pipelines(project_id: str | None = None):
    items=[x for x in store["pipelines"] if not project_id or x["project_id"]==project_id]
    return {"items":items,"mode":"mock"}

@router.post("/pipelines", status_code=201)
async def create_pipeline(body: PipelineCreate):
    item={"id":str(uuid4()),"project_id":body.project_id,"name":body.name,"status":"READY","nodes":11,"edge_count":12,"created_at":now()}
    store["pipelines"].append(item); return {"item":item,"mode":"mock"}

@router.post("/pipelines/{pipeline_id}/run")
async def run_pipeline(pipeline_id: str):
    item=next((x for x in store["pipelines"] if x["id"]==pipeline_id),None)
    if not item: raise HTTPException(404,"Pipeline not found")
    item["status"]="READY"
    return {"item":item,"mode":"mock","notice":"Mock run completed locally"}

@router.get("/experiments")
async def list_experiments(project_id: str | None = None):
    items=[x for x in store["experiments"] if not project_id or x["project_id"]==project_id]
    return {"items":items,"mode":"mock"}

@router.post("/experiments", status_code=201)
async def create_experiment(body: ExperimentCreate):
    item={"id":str(uuid4()),"project_id":body.project_id,"pipeline_id":body.pipeline_id,"name":body.name,"status":"COMPLETED","metrics":{"precision":0.924,"recall":0.889,"latency_ms":284},"created_at":now()}
    store["experiments"].append(item); return {"item":item,"mode":"mock","notice":"Deterministic local mock experiment"}

@router.get("/deployments")
async def list_deployments(project_id: str | None = None):
    items=[x for x in store["deployments"] if not project_id or x["project_id"]==project_id]
    return {"items":items,"mode":"mock"}

@router.post("/deployments", status_code=201)
async def create_deployment(body: DeploymentCreate):
    item={"id":str(uuid4()),"project_id":body.project_id,"pipeline_id":body.pipeline_id,"access_mode":body.access_mode,"status":"DEPLOYED","url":f"https://chat.retriveos.local/{uuid4().hex[:8]}","created_at":now()}
    store["deployments"].append(item); return {"item":item,"mode":"mock","notice":"Mock deployment URL; no public hosting was created"}

@router.post("/chat")
async def chat(body: ChatCreate):
    if not any(x["id"]==body.pipeline_id for x in store["pipelines"]): raise HTTPException(404,"Pipeline not found")
    message={"id":str(uuid4()),"pipeline_id":body.pipeline_id,"role":"assistant","content":"This response is generated by the local mock RAG adapter. Configure GROQ_API_KEY and PINECONE_API_KEY to enable live provider responses.","citations":[],"created_at":now()}
    store["messages"].append(message)
    return {"message":message,"mode":"mock"}
