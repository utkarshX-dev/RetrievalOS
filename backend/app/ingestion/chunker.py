from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field
from typing import Any

from app.ingestion.parser import sha256_text


@dataclass
class ChunkOutput:
    chunk_index: int
    section_id: str | None
    heading_path: str
    text: str
    content_hash: str
    token_count: int
    char_count: int
    chunking_strategy: str
    metadata: dict[str, Any] = field(default_factory=dict)


def estimate_tokens(text: str) -> int:
    return max(1, int(round(len(text) / 4)))


def config_fingerprint(strategy: str, chunk_size: int, chunk_overlap: int, embedding_model: str, dimensions: int) -> str:
    raw = f"{strategy}|{chunk_size}|{chunk_overlap}|{embedding_model}|{dimensions}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def _recursive_split(text: str, chunk_size: int, overlap: int) -> list[str]:
    text = text.strip()
    if len(text) <= chunk_size:
        return [text] if text else []

    separators = ["\n\n", "\n", ". ", " "]
    pieces: list[str] = [text]
    for sep in separators:
        next_pieces: list[str] = []
        for piece in pieces:
            if len(piece) <= chunk_size:
                next_pieces.append(piece)
            else:
                parts = piece.split(sep)
                if len(parts) == 1:
                    next_pieces.append(piece)
                else:
                    buf = ""
                    for p in parts:
                        candidate = (buf + sep + p).strip() if buf else p
                        if len(candidate) <= chunk_size:
                            buf = candidate
                        else:
                            if buf:
                                next_pieces.append(buf)
                            buf = p
                    if buf:
                        next_pieces.append(buf)
        pieces = next_pieces

    # Hard split any remaining oversized pieces
    final_pieces: list[str] = []
    for piece in pieces:
        if len(piece) <= chunk_size:
            final_pieces.append(piece.strip())
        else:
            step = max(1, chunk_size - overlap)
            for i in range(0, len(piece), step):
                part = piece[i : i + chunk_size].strip()
                if part:
                    final_pieces.append(part)

    # Apply overlap context between adjacent chunks
    if overlap > 0 and len(final_pieces) > 1:
        overlapped: list[str] = [final_pieces[0]]
        for i in range(1, len(final_pieces)):
            tail = final_pieces[i - 1][-overlap:].strip()
            combined = f"{tail}\n{final_pieces[i]}" if tail and not final_pieces[i].startswith(tail) else final_pieces[i]
            overlapped.append(combined)
        return overlapped

    return final_pieces


def _semantic_split(text: str, chunk_size: int, overlap: int) -> list[str]:
    """Deterministic sentence-group splitter using lexical similarity shift boundaries."""
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]
    if len(sentences) <= 2 or len(text) <= chunk_size:
        return _recursive_split(text, chunk_size, overlap)

    def word_set(s: str) -> set[str]:
        return {w for w in re.findall(r"[a-zA-Z0-9]{3,}", s.lower())}

    chunks: list[str] = []
    buf: list[str] = [sentences[0]]
    buf_len = len(sentences[0])

    for i in range(1, len(sentences)):
        prev_words = word_set(sentences[i - 1])
        cur_words = word_set(sentences[i])
        union = prev_words | cur_words
        sim = len(prev_words & cur_words) / len(union) if union else 1.0
        sent = sentences[i]

        boundary = (buf_len + len(sent) > chunk_size) or (buf_len > chunk_size * 0.55 and sim < 0.08)
        if boundary:
            chunks.append(" ".join(buf))
            if overlap > 0 and buf:
                last = buf[-1]
                buf = [last, sent] if len(last) <= overlap * 2 else [sent]
            else:
                buf = [sent]
            buf_len = sum(len(x) for x in buf)
        else:
            buf.append(sent)
            buf_len += len(sent) + 1

    if buf:
        chunks.append(" ".join(buf))
    return chunks


def _table_split(content: str, chunk_size: int) -> list[str]:
    lines = [l for l in content.splitlines() if l.strip()]
    if len(lines) <= 4 or len(content) <= chunk_size:
        return [content]
    header = lines[:2] if len(lines) >= 2 and "---" in lines[1] else lines[:1]
    body = lines[len(header) :]
    chunks: list[str] = []
    buf: list[str] = []
    base_len = sum(len(h) + 1 for h in header)
    cur_len = base_len
    for row in body:
        if buf and cur_len + len(row) > chunk_size:
            chunks.append("\n".join(header + buf))
            buf = [row]
            cur_len = base_len + len(row)
        else:
            buf.append(row)
            cur_len += len(row) + 1
    if buf:
        chunks.append("\n".join(header + buf))
    return chunks


def _code_split(content: str, chunk_size: int, overlap: int) -> list[str]:
    blocks = re.split(r"(?=```)", content)
    if len(blocks) <= 1:
        return _recursive_split(content, chunk_size, overlap)
    chunks: list[str] = []
    buf = ""
    for b in blocks:
        if not b.strip():
            continue
        if len(buf) + len(b) <= chunk_size:
            buf = (buf + "\n" + b).strip()
        else:
            if buf:
                chunks.append(buf)
            if len(b) <= chunk_size * 1.4:
                buf = b.strip()
            else:
                chunks.extend(_recursive_split(b, chunk_size, overlap))
                buf = ""
    if buf:
        chunks.append(buf)
    return chunks


def _faq_split(content: str, chunk_size: int, overlap: int) -> list[str]:
    pairs = re.split(r"\n(?=(?:Q:|Question:|### ))", content.strip(), flags=re.I)
    if len(pairs) <= 1:
        return _recursive_split(content, chunk_size, overlap)
    out: list[str] = []
    buf = ""
    for pair in pairs:
        p = pair.strip()
        if not p:
            continue
        if len(buf) + len(p) <= chunk_size:
            buf = (buf + "\n\n" + p).strip()
        else:
            if buf:
                out.append(buf)
            buf = p
    if buf:
        out.append(buf)
    return out


def chunk_sections(
    sections: list[dict[str, Any]],
    *,
    strategy: str = "structure_aware",
    chunk_size: int = 800,
    chunk_overlap: int = 120,
) -> list[ChunkOutput]:
    """
    Deterministic chunking engine supporting 8 strategies.
    Converts character target carefully and guarantees bounded overlap.
    """
    chunk_size = max(200, min(4000, int(chunk_size)))
    chunk_overlap = max(0, min(chunk_size // 2, int(chunk_overlap)))

    outputs: list[ChunkOutput] = []
    idx = 0

    for sec in sections:
        content = (sec.get("content") or "").strip()
        if not content:
            continue
        heading_path = sec.get("heading_path") or sec.get("heading") or "Document"
        sec_type = sec.get("section_type") or "prose"
        sec_id = sec.get("id") or sec.get("section_key")
        page = sec.get("page")

        if strategy == "table_aware" or (strategy == "structure_aware" and sec_type == "table"):
            parts = _table_split(content, chunk_size)
        elif strategy == "code_aware" or (strategy == "structure_aware" and sec_type == "code"):
            parts = _code_split(content, chunk_size, chunk_overlap)
        elif strategy == "faq_aware" or (strategy == "structure_aware" and sec_type == "faq"):
            parts = _faq_split(content, chunk_size, chunk_overlap)
        elif strategy == "semantic":
            parts = _semantic_split(content, chunk_size, chunk_overlap)
        elif strategy == "heading_based":
            parts = [content] if len(content) <= chunk_size * 1.5 else _recursive_split(content, chunk_size, chunk_overlap)
        elif strategy == "parent_child":
            # Emit child chunks referencing the full parent section summary in metadata
            parts = _recursive_split(content, max(250, chunk_size // 2), min(chunk_overlap, 80))
        else:
            parts = _recursive_split(content, chunk_size, chunk_overlap)

        for part_idx, part in enumerate(parts):
            text = part.strip()
            if not text:
                continue
            enriched_text = f"[{heading_path}]\n{text}" if strategy in ("structure_aware", "heading_based", "parent_child") else text
            meta: dict[str, Any] = {
                "section_key": sec.get("section_key"),
                "section_type": sec_type,
                "heading_path": heading_path,
                "part_index": part_idx,
            }
            if page is not None:
                meta["page"] = page
            if strategy == "parent_child":
                meta["parent_preview"] = content[:600]

            outputs.append(
                ChunkOutput(
                    chunk_index=idx,
                    section_id=sec_id,
                    heading_path=heading_path,
                    text=enriched_text,
                    content_hash=sha256_text(enriched_text),
                    token_count=estimate_tokens(enriched_text),
                    char_count=len(enriched_text),
                    chunking_strategy=strategy,
                    metadata=meta,
                )
            )
            idx += 1

    return outputs
