from __future__ import annotations

import asyncio
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase, AsyncIOMotorGridFSBucket

from app.config.settings import get_settings

COLLECTIONS = [
    "users",
    "workspaces",
    "workspace_members",
    "refresh_tokens",
    "password_resets",
    "projects",
    "documents",
    "document_versions",
    "extracted_documents",
    "document_sections",
    "chunks",
    "pipelines",
    "pipeline_versions",
    "agent_runs",
    "agent_logs",
    "agent_decisions",
    "experiments",
    "evaluation_datasets",
    "evaluation_runs",
    "deployments",
    "api_keys",
    "conversations",
    "query_logs",
    "usage_records",
    "feedback_records",
    "jobs",
    "audit_logs",
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _matches(doc: dict[str, Any], query: dict[str, Any]) -> bool:
    for key, val in query.items():
        if key == "$or" and isinstance(val, list):
            if not any(_matches(doc, sub) for sub in val):
                return False
            continue
        actual = doc.get(key)
        if isinstance(val, dict):
            for op, target in val.items():
                if op == "$in":
                    if actual not in target:
                        return False
                elif op == "$ne":
                    if actual == target:
                        return False
                elif op == "$gte":
                    if actual is None or actual < target:
                        return False
                elif op == "$lte":
                    if actual is None or actual > target:
                        return False
                elif op == "$regex":
                    flags = re.IGNORECASE if "i" in val.get("$options", "") else 0
                    if not re.search(target, str(actual or ""), flags):
                        return False
        else:
            if actual != val:
                return False
    return True


class LocalDatabaseStore:
    """
    Persistent file-backed local development fallback store.
    ONLY used when MongoDB is unreachable and MOCK_MODE / USE_LOCAL_STORAGE_FALLBACK is enabled.
    """

    def __init__(self, base_dir: Path) -> None:
        self.base_dir = base_dir
        self.files_dir = base_dir / "files"
        self.base_dir.mkdir(parents=True, exist_ok=True)
        self.files_dir.mkdir(parents=True, exist_ok=True)
        self._lock = asyncio.Lock()
        self._cache: dict[str, list[dict[str, Any]]] = {}
        self._load_all()

    def _path(self, collection: str) -> Path:
        return self.base_dir / f"{collection}.json"

    def _load_all(self) -> None:
        for col in COLLECTIONS:
            p = self._path(col)
            if p.exists():
                try:
                    self._cache[col] = json.loads(p.read_text(encoding="utf-8"))
                except Exception:
                    self._cache[col] = []
            else:
                self._cache[col] = []

    def _persist(self, collection: str) -> None:
        import time
        self.base_dir.mkdir(parents=True, exist_ok=True)
        p = self._path(collection)
        payload = json.dumps(self._cache.get(collection, []), ensure_ascii=False, indent=2)
        tmp = p.with_suffix(".tmp")
        for attempt in range(5):
            try:
                tmp.write_text(payload, encoding="utf-8")
                os.replace(tmp, p)
                return
            except PermissionError:
                time.sleep(0.03 * (attempt + 1))
        p.write_text(payload, encoding="utf-8")

    async def insert_one(self, collection: str, doc: dict[str, Any]) -> dict[str, Any]:
        async with self._lock:
            record = dict(doc)
            record.setdefault("id", str(uuid4()))
            self._cache.setdefault(collection, []).append(record)
            self._persist(collection)
            return record

    async def find_one(self, collection: str, query: dict[str, Any]) -> dict[str, Any] | None:
        for doc in self._cache.get(collection, []):
            if _matches(doc, query):
                return dict(doc)
        return None

    async def find_many(
        self,
        collection: str,
        query: dict[str, Any] | None = None,
        sort_by: str | None = None,
        descending: bool = True,
        limit: int | None = None,
        skip: int = 0,
    ) -> list[dict[str, Any]]:
        items = [dict(d) for d in self._cache.get(collection, []) if not query or _matches(d, query)]
        if sort_by:
            items.sort(key=lambda d: str(d.get(sort_by) or ""), reverse=descending)
        if skip:
            items = items[skip:]
        if limit is not None:
            items = items[:limit]
        return items

    async def count(self, collection: str, query: dict[str, Any] | None = None) -> int:
        if not query:
            return len(self._cache.get(collection, []))
        return sum(1 for d in self._cache.get(collection, []) if _matches(d, query))

    async def update_one(
        self,
        collection: str,
        query: dict[str, Any],
        updates: dict[str, Any],
        upsert: bool = False,
    ) -> dict[str, Any] | None:
        async with self._lock:
            rows = self._cache.setdefault(collection, [])
            for idx, doc in enumerate(rows):
                if _matches(doc, query):
                    merged = dict(doc)
                    merged.update(updates)
                    rows[idx] = merged
                    self._persist(collection)
                    return dict(merged)
            if upsert:
                new_doc = dict(query)
                new_doc.update(updates)
                new_doc.setdefault("id", str(uuid4()))
                rows.append(new_doc)
                self._persist(collection)
                return dict(new_doc)
            return None

    async def update_many(self, collection: str, query: dict[str, Any], updates: dict[str, Any]) -> int:
        async with self._lock:
            count = 0
            rows = self._cache.setdefault(collection, [])
            for idx, doc in enumerate(rows):
                if _matches(doc, query):
                    merged = dict(doc)
                    merged.update(updates)
                    rows[idx] = merged
                    count += 1
            if count:
                self._persist(collection)
            return count

    async def delete_one(self, collection: str, query: dict[str, Any]) -> bool:
        async with self._lock:
            rows = self._cache.get(collection, [])
            for idx, doc in enumerate(rows):
                if _matches(doc, query):
                    rows.pop(idx)
                    self._persist(collection)
                    return True
            return False

    async def delete_many(self, collection: str, query: dict[str, Any]) -> int:
        async with self._lock:
            rows = self._cache.get(collection, [])
            kept = [d for d in rows if not _matches(d, query)]
            deleted = len(rows) - len(kept)
            if deleted:
                self._cache[collection] = kept
                self._persist(collection)
            return deleted

    async def save_file(self, filename: str, content: bytes, metadata: dict[str, Any] | None = None) -> tuple[str, str]:
        self.files_dir.mkdir(parents=True, exist_ok=True)
        file_id = str(uuid4())
        safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", filename)
        path = self.files_dir / f"{file_id}_{safe_name}"
        path.write_bytes(content)
        return file_id, "local_fs"

    async def read_file(self, file_id: str) -> bytes | None:
        matches = list(self.files_dir.glob(f"{file_id}_*"))
        if not matches:
            return None
        return matches[0].read_bytes()

    async def delete_file(self, file_id: str) -> None:
        for p in self.files_dir.glob(f"{file_id}_*"):
            try:
                p.unlink()
            except OSError:
                pass


class DatabaseManager:
    """Unified database + GridFS manager supporting MongoDB and local dev fallback."""

    def __init__(self) -> None:
        self.mongo_client: AsyncIOMotorClient | None = None
        self.mongo_db: AsyncIOMotorDatabase | None = None
        self.gridfs: AsyncIOMotorGridFSBucket | None = None
        self.local: LocalDatabaseStore | None = None
        self.storage_mode: str = "uninitialized"

    async def connect(self) -> None:
        settings = get_settings()
        try:
            client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=1500)
            await client.admin.command("ping")
            self.mongo_client = client
            self.mongo_db = client[settings.DATABASE_NAME]
            self.gridfs = AsyncIOMotorGridFSBucket(self.mongo_db)
            await self._ensure_indexes()
            self.storage_mode = "mongodb"
        except Exception:
            if not settings.USE_LOCAL_STORAGE_FALLBACK and settings.ENVIRONMENT == "production":
                raise RuntimeError("Could not connect to MongoDB and local fallback is disabled.")
            data_dir = Path(__file__).resolve().parents[2] / ".dev_data"
            self.local = LocalDatabaseStore(data_dir)
            self.storage_mode = "local_dev_fallback"

    async def disconnect(self) -> None:
        if self.mongo_client:
            self.mongo_client.close()

    async def _ensure_indexes(self) -> None:
        if self.mongo_db is None:
            return
        await self.mongo_db["users"].create_index("email", unique=True)
        await self.mongo_db["workspaces"].create_index("owner_id")
        await self.mongo_db["workspace_members"].create_index([("workspace_id", 1), ("user_id", 1)], unique=True)
        await self.mongo_db["projects"].create_index([("workspace_id", 1), ("created_at", -1)])
        await self.mongo_db["documents"].create_index([("project_id", 1), ("created_at", -1)])
        await self.mongo_db["documents"].create_index([("project_id", 1), ("sha256", 1)])
        await self.mongo_db["document_sections"].create_index([("document_id", 1), ("order", 1)])
        await self.mongo_db["chunks"].create_index([("project_id", 1), ("document_id", 1), ("is_active", 1)])
        await self.mongo_db["pipeline_versions"].create_index([("project_id", 1), ("version_number", -1)])
        await self.mongo_db["agent_runs"].create_index([("project_id", 1), ("started_at", -1)])
        await self.mongo_db["experiments"].create_index([("project_id", 1), ("created_at", -1)])
        await self.mongo_db["evaluation_runs"].create_index([("project_id", 1), ("created_at", -1)])
        await self.mongo_db["conversations"].create_index([("project_id", 1), ("updated_at", -1)])
        await self.mongo_db["deployments"].create_index("slug", unique=True)
        await self.mongo_db["api_keys"].create_index("key_hash", unique=True)
        await self.mongo_db["query_logs"].create_index([("project_id", 1), ("created_at", -1)])
        await self.mongo_db["jobs"].create_index([("project_id", 1), ("created_at", -1)])

    def _clean(self, doc: dict[str, Any] | None) -> dict[str, Any] | None:
        if doc is None:
            return None
        doc.pop("_id", None)
        return doc

    async def insert_one(self, collection: str, doc: dict[str, Any]) -> dict[str, Any]:
        record = dict(doc)
        record.setdefault("id", str(uuid4()))
        if self.mongo_db is not None:
            await self.mongo_db[collection].insert_one(dict(record))
            return record
        assert self.local is not None
        return await self.local.insert_one(collection, record)

    async def find_one(self, collection: str, query: dict[str, Any]) -> dict[str, Any] | None:
        if self.mongo_db is not None:
            return self._clean(await self.mongo_db[collection].find_one(query, {"_id": 0}))
        assert self.local is not None
        return await self.local.find_one(collection, query)

    async def find_many(
        self,
        collection: str,
        query: dict[str, Any] | None = None,
        sort_by: str | None = None,
        descending: bool = True,
        limit: int | None = None,
        skip: int = 0,
    ) -> list[dict[str, Any]]:
        if self.mongo_db is not None:
            cursor = self.mongo_db[collection].find(query or {}, {"_id": 0})
            if sort_by:
                cursor = cursor.sort(sort_by, -1 if descending else 1)
            if skip:
                cursor = cursor.skip(skip)
            if limit is not None:
                cursor = cursor.limit(limit)
            return [doc async for doc in cursor]
        assert self.local is not None
        return await self.local.find_many(collection, query, sort_by, descending, limit, skip)

    async def count(self, collection: str, query: dict[str, Any] | None = None) -> int:
        if self.mongo_db is not None:
            return await self.mongo_db[collection].count_documents(query or {})
        assert self.local is not None
        return await self.local.count(collection, query)

    async def update_one(
        self,
        collection: str,
        query: dict[str, Any],
        updates: dict[str, Any],
        upsert: bool = False,
    ) -> dict[str, Any] | None:
        if self.mongo_db is not None:
            await self.mongo_db[collection].update_one(query, {"$set": updates}, upsert=upsert)
            return await self.find_one(collection, query)
        assert self.local is not None
        return await self.local.update_one(collection, query, updates, upsert=upsert)

    async def update_many(self, collection: str, query: dict[str, Any], updates: dict[str, Any]) -> int:
        if self.mongo_db is not None:
            res = await self.mongo_db[collection].update_many(query, {"$set": updates})
            return res.modified_count
        assert self.local is not None
        return await self.local.update_many(collection, query, updates)

    async def delete_one(self, collection: str, query: dict[str, Any]) -> bool:
        if self.mongo_db is not None:
            res = await self.mongo_db[collection].delete_one(query)
            return res.deleted_count > 0
        assert self.local is not None
        return await self.local.delete_one(collection, query)

    async def delete_many(self, collection: str, query: dict[str, Any]) -> int:
        if self.mongo_db is not None:
            res = await self.mongo_db[collection].delete_many(query)
            return res.deleted_count
        assert self.local is not None
        return await self.local.delete_many(collection, query)

    async def save_file(self, filename: str, content: bytes, metadata: dict[str, Any] | None = None) -> tuple[str, str]:
        if self.gridfs is not None:
            file_id = await self.gridfs.upload_from_stream(filename, content, metadata=metadata or {})
            return str(file_id), "gridfs"
        assert self.local is not None
        return await self.local.save_file(filename, content, metadata)

    async def read_file(self, file_id: str) -> bytes | None:
        if self.gridfs is not None:
            from bson import ObjectId
            try:
                stream = await self.gridfs.open_download_stream(ObjectId(file_id))
                return await stream.read()
            except Exception:
                return None
        assert self.local is not None
        return await self.local.read_file(file_id)

    async def delete_file(self, file_id: str) -> None:
        if self.gridfs is not None:
            from bson import ObjectId
            try:
                await self.gridfs.delete(ObjectId(file_id))
            except Exception:
                pass
            return
        assert self.local is not None
        await self.local.delete_file(file_id)


db = DatabaseManager()
