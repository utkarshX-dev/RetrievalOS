from __future__ import annotations

import csv
import hashlib
import io
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


@dataclass
class ExtractedSection:
    section_key: str
    heading: str
    heading_path: str
    content: str
    content_hash: str
    section_type: str  # prose | table | code | faq | list
    order: int
    page: int | None = None


@dataclass
class ExtractedDocument:
    filename: str
    file_type: str
    raw_text: str
    page_count: int | None
    sections: list[ExtractedSection] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def normalize_text(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Strip unreadable PDF font glyphs (Private Use Area, replacement char, control chars)
    text = re.sub(r"[\uE000-\uF8FF\uFFFD\x00-\x08\x0b\x0c\x0e-\x1f]", " ", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def sha256_text(text: str) -> str:
    normalized = re.sub(r"\s+", " ", text.strip().lower())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def detect_section_type(content: str) -> str:
    lines = [l.strip() for l in content.splitlines() if l.strip()]
    if not lines:
        return "prose"
    if "```" in content or sum(1 for l in lines if re.match(r"^(def |class |function |const |import |SELECT )", l)) >= 2:
        return "code"
    if sum(1 for l in lines if "|" in l and l.count("|") >= 2) >= 2:
        return "table"
    qa_hits = sum(1 for l in lines if re.match(r"^(Q:|A:|Question:|Answer:)", l, re.I) or l.endswith("?"))
    if qa_hits >= 2:
        return "faq"
    list_hits = sum(1 for l in lines if re.match(r"^([-*•]|\d+[.)])\s+", l))
    if list_hits >= max(2, len(lines) // 2):
        return "list"
    return "prose"


def _make_section_key(heading_path: str, order: int) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", heading_path.lower()).strip("-") or "section"
    return f"{slug[:48]}-{order}"


def _segment_into_sections(text: str, page_map: list[tuple[int, str]] | None = None) -> list[ExtractedSection]:
    sections: list[ExtractedSection] = []
    if page_map:
        order = 0
        for page_num, page_text in page_map:
            cleaned = normalize_text(page_text)
            if not cleaned:
                continue
            sub_sections = _split_markdown_headings(cleaned, default_heading=f"Page {page_num}")
            for path, heading, body in sub_sections:
                if not body.strip():
                    continue
                order += 1
                sections.append(
                    ExtractedSection(
                        section_key=_make_section_key(path, order),
                        heading=heading,
                        heading_path=path,
                        content=body.strip(),
                        content_hash=sha256_text(body),
                        section_type=detect_section_type(body),
                        order=order,
                        page=page_num,
                    )
                )
        return sections

    sub_sections = _split_markdown_headings(text, default_heading="Document Overview")
    for idx, (path, heading, body) in enumerate(sub_sections, start=1):
        if not body.strip():
            continue
        sections.append(
            ExtractedSection(
                section_key=_make_section_key(path, idx),
                heading=heading,
                heading_path=path,
                content=body.strip(),
                content_hash=sha256_text(body),
                section_type=detect_section_type(body),
                order=idx,
                page=None,
            )
        )
    return sections


def _split_markdown_headings(text: str, default_heading: str = "Introduction") -> list[tuple[str, str, str]]:
    lines = text.splitlines()
    results: list[tuple[str, str, str]] = []
    heading_stack: list[tuple[int, str]] = []
    current_heading = default_heading
    current_path = default_heading
    buffer: list[str] = []
    in_code_fence = False

    def flush() -> None:
        body = "\n".join(buffer).strip()
        if body:
            results.append((current_path, current_heading, body))
        buffer.clear()

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("```"):
            in_code_fence = not in_code_fence
            buffer.append(line)
            continue

        if not in_code_fence:
            md_match = re.match(r"^(#{1,6})\s+(.+)$", stripped)
            if md_match:
                flush()
                level = len(md_match.group(1))
                title = md_match.group(2).strip()
                while heading_stack and heading_stack[-1][0] >= level:
                    heading_stack.pop()
                heading_stack.append((level, title))
                current_heading = title
                current_path = " > ".join(h for _, h in heading_stack)
                continue

            # Detect numbered section headings like "1.2 Overview"
            num_match = re.match(r"^(\d+(?:\.\d+)*)\s+([A-Z][A-Za-z0-9 ,&:/\-]{2,70})$", stripped)
            if num_match and len(stripped) < 80:
                flush()
                level = min(4, num_match.group(1).count(".") + 1)
                title = f"{num_match.group(1)} {num_match.group(2).strip()}"
                while heading_stack and heading_stack[-1][0] >= level:
                    heading_stack.pop()
                heading_stack.append((level, title))
                current_heading = title
                current_path = " > ".join(h for _, h in heading_stack)
                continue

        buffer.append(line)

    flush()
    return results or [(default_heading, default_heading, text.strip())]


def extract_document(filename: str, content: bytes) -> ExtractedDocument:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return _extract_pdf(filename, content)
    if ext == ".docx":
        return _extract_docx(filename, content)
    if ext == ".csv":
        return _extract_csv(filename, content)
    if ext in (".txt", ".md"):
        return _extract_text(filename, content, ext.lstrip("."))
    raise ValueError(f"Unsupported file type '{ext}'. Supported types: PDF, DOCX, TXT, MD, CSV.")


def _extract_text(filename: str, content: bytes, file_type: str) -> ExtractedDocument:
    text = normalize_text(content.decode("utf-8", errors="replace"))
    if not text:
        raise ValueError("Document contains no extractable text.")
    sections = _segment_into_sections(text)
    return ExtractedDocument(
        filename=filename,
        file_type=file_type,
        raw_text=text,
        page_count=None,
        sections=sections,
        metadata={"char_count": len(text), "word_count": len(text.split())},
    )


def _extract_csv(filename: str, content: bytes) -> ExtractedDocument:
    raw = content.decode("utf-8", errors="replace")
    reader = list(csv.reader(io.StringIO(raw)))
    if not reader:
        raise ValueError("CSV file is empty.")
    header = reader[0]
    rows = reader[1:]
    md_lines = [
        "| " + " | ".join(h.strip() for h in header) + " |",
        "| " + " | ".join("---" for _ in header) + " |",
    ]
    for r in rows[:2000]:
        padded = r + [""] * (len(header) - len(r))
        md_lines.append("| " + " | ".join(c.replace("\n", " ").strip() for c in padded[:len(header)]) + " |")

    full_text = "\n".join(md_lines)
    sections: list[ExtractedSection] = []
    batch_size = 25
    for idx in range(0, max(1, len(rows)), batch_size):
        chunk_rows = rows[idx : idx + batch_size]
        lines = md_lines[:2] + [
            "| " + " | ".join(c.replace("\n", " ").strip() for c in (r + [""] * len(header))[:len(header)]) + " |"
            for r in chunk_rows
        ]
        body = "\n".join(lines)
        heading = f"Rows {idx + 1}-{idx + len(chunk_rows)}" if chunk_rows else "Header"
        sections.append(
            ExtractedSection(
                section_key=f"csv-rows-{idx + 1}",
                heading=heading,
                heading_path=f"{filename} > {heading}",
                content=body,
                content_hash=sha256_text(body),
                section_type="table",
                order=len(sections) + 1,
                page=None,
            )
        )

    return ExtractedDocument(
        filename=filename,
        file_type="csv",
        raw_text=full_text,
        page_count=None,
        sections=sections,
        metadata={"row_count": len(rows), "columns": header},
    )


def _extract_pdf(filename: str, content: bytes) -> ExtractedDocument:
    try:
        from pypdf import PdfReader
    except ImportError as exc:
        raise ValueError("PDF parser dependency (pypdf) is not installed.") from exc

    reader = PdfReader(io.BytesIO(content))
    page_map: list[tuple[int, str]] = []
    all_parts: list[str] = []
    for i, page in enumerate(reader.pages, start=1):
        txt = normalize_text(page.extract_text() or "")
        if txt:
            page_map.append((i, txt))
            all_parts.append(txt)

    if not all_parts:
        raise ValueError("PDF contains no extractable text (it may be scanned images).")

    raw_text = "\n\n".join(all_parts)
    sections = _segment_into_sections(raw_text, page_map=page_map)
    return ExtractedDocument(
        filename=filename,
        file_type="pdf",
        raw_text=raw_text,
        page_count=len(reader.pages),
        sections=sections,
        metadata={"page_count": len(reader.pages), "word_count": len(raw_text.split())},
    )


def _extract_docx(filename: str, content: bytes) -> ExtractedDocument:
    try:
        from docx import Document as DocxDocument
    except ImportError as exc:
        raise ValueError("DOCX parser dependency (python-docx) is not installed.") from exc

    doc = DocxDocument(io.BytesIO(content))
    lines: list[str] = []
    for p in doc.paragraphs:
        txt = p.text.strip()
        if not txt:
            continue
        style_name = (p.style.name or "").lower() if p.style else ""
        if "heading 1" in style_name:
            lines.append(f"# {txt}")
        elif "heading 2" in style_name:
            lines.append(f"## {txt}")
        elif "heading 3" in style_name:
            lines.append(f"### {txt}")
        else:
            lines.append(txt)

    for table in doc.tables:
        for r_idx, row in enumerate(table.rows):
            cells = [c.text.replace("\n", " ").strip() for c in row.cells]
            lines.append("| " + " | ".join(cells) + " |")
            if r_idx == 0:
                lines.append("| " + " | ".join("---" for _ in cells) + " |")

    raw_text = normalize_text("\n\n".join(lines))
    if not raw_text:
        raise ValueError("DOCX file contains no extractable text.")
    sections = _segment_into_sections(raw_text)
    return ExtractedDocument(
        filename=filename,
        file_type="docx",
        raw_text=raw_text,
        page_count=None,
        sections=sections,
        metadata={"word_count": len(raw_text.split()), "table_count": len(doc.tables)},
    )


def analyze_document_structure(doc: ExtractedDocument) -> dict[str, Any]:
    """Deterministic structural profiling used by Document Analyzer Agent."""
    section_types = sorted({s.section_type for s in doc.sections})
    has_tables = "table" in section_types
    has_code = "code" in section_types
    has_faq = "faq" in section_types
    heading_depth = max((s.heading_path.count(">") + 1 for s in doc.sections), default=1)
    lengths = [len(s.content) for s in doc.sections] or [len(doc.raw_text)]
    avg_len = int(sum(lengths) / max(1, len(lengths)))
    est_tokens = max(1, int(len(doc.raw_text) / 4))

    complexity = min(
        1.0,
        round(
            0.2
            + (0.2 if has_tables else 0.0)
            + (0.2 if has_code else 0.0)
            + (0.15 if heading_depth >= 2 else 0.0)
            + (0.15 if len(doc.sections) >= 5 else 0.0)
            + (0.1 if est_tokens > 3000 else 0.0),
            2,
        ),
    )

    if has_faq:
        recommended = "faq_aware"
    elif has_code:
        recommended = "code_aware"
    elif has_tables and doc.file_type == "csv":
        recommended = "table_aware"
    elif has_tables or heading_depth >= 2:
        recommended = "structure_aware"
    elif est_tokens > 4000:
        recommended = "heading_based"
    else:
        recommended = "recursive"

    summary_parts = [f"{len(doc.sections)} sections", f"~{est_tokens} tokens"]
    if has_tables:
        summary_parts.append("tabular data detected")
    if has_code:
        summary_parts.append("code blocks detected")
    if has_faq:
        summary_parts.append("FAQ patterns detected")

    return {
        "content_types": section_types or ["prose"],
        "has_tables": has_tables,
        "has_code_blocks": has_code,
        "has_faq": has_faq,
        "heading_depth": heading_depth,
        "section_count": len(doc.sections),
        "avg_section_length": avg_len,
        "complexity_score": complexity,
        "estimated_tokens": est_tokens,
        "recommended_strategy": recommended,
        "summary": ", ".join(summary_parts),
    }
