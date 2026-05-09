"""
Convert SkinVision Markdown documents to Word (.docx).

Handles:
  - Headings (#, ##, ###, ####)
  - Bold (**text**), italic (*text*)
  - Bulleted lists (- item)
  - Numbered lists (1. item)
  - Tables (| col | col |)
  - Code blocks (```)
  - Inline code (`code`)
  - Horizontal rules (---)
  - Blockquotes (> )

Usage:
    python _md_to_docx.py PROJECT_REPORT.md PROJECT_REPORT.docx
    python _md_to_docx.py POSTER_CONTENT.md POSTER_CONTENT.docx
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.shared import Pt, Inches, RGBColor


# ─── Styling helpers ───────────────────────────────────────
SAGE_DARK   = RGBColor(0x42, 0x53, 0x3F)   # #42533F
SAGE        = RGBColor(0x6F, 0x82, 0x65)   # #6F8265
INK         = RGBColor(0x22, 0x22, 0x22)   # #222222
INK_LIGHT   = RGBColor(0x55, 0x55, 0x55)


def setup_document_defaults(doc: Document) -> None:
    """Apply readable defaults: serif fonts, sensible spacing, page margins."""
    # Margins
    for section in doc.sections:
        section.top_margin    = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin   = Inches(1.0)
        section.right_margin  = Inches(1.0)

    # Default body style
    style = doc.styles["Normal"]
    style.font.name = "Cambria"
    style.font.size = Pt(11)
    style.paragraph_format.line_spacing = 1.5
    style.paragraph_format.space_after = Pt(6)


def style_heading(doc: Document, text: str, level: int) -> None:
    """Add a styled heading. Level 1=chapter, 2=section, 3=subsection."""
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.name = "Cambria"
        if level == 1:
            run.font.size = Pt(20); run.bold = True; run.font.color.rgb = SAGE_DARK
        elif level == 2:
            run.font.size = Pt(16); run.bold = True; run.font.color.rgb = SAGE_DARK
        elif level == 3:
            run.font.size = Pt(13); run.bold = True; run.font.color.rgb = SAGE
        else:
            run.font.size = Pt(11); run.bold = True; run.font.color.rgb = INK


# ─── Inline formatter ──────────────────────────────────────
INLINE_PATTERN = re.compile(
    r"(\*\*[^*]+\*\*"     # bold
    r"|\*[^*]+\*"         # italic
    r"|`[^`]+`"           # inline code
    r"|\[[^\]]+\]\([^)]+\))"  # markdown links
)


def add_inline_runs(paragraph, text: str) -> None:
    """Parse markdown inline formatting and add styled runs to a paragraph."""
    if not text:
        return

    pos = 0
    for match in INLINE_PATTERN.finditer(text):
        if match.start() > pos:
            paragraph.add_run(text[pos:match.start()])
        token = match.group(0)
        if token.startswith("**") and token.endswith("**"):
            run = paragraph.add_run(token[2:-2])
            run.bold = True
        elif token.startswith("*") and token.endswith("*"):
            run = paragraph.add_run(token[1:-1])
            run.italic = True
        elif token.startswith("`") and token.endswith("`"):
            run = paragraph.add_run(token[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(10)
        elif token.startswith("["):
            link_match = re.match(r"\[([^\]]+)\]\(([^)]+)\)", token)
            if link_match:
                label = link_match.group(1)
                run = paragraph.add_run(label)
                run.font.color.rgb = SAGE_DARK
                run.underline = True
        pos = match.end()
    if pos < len(text):
        paragraph.add_run(text[pos:])


# ─── Markdown parser (line-based) ──────────────────────────
def parse_table(lines: list[str], start: int) -> tuple[list[list[str]], int]:
    """Parse a Markdown table starting at lines[start]. Return (rows, end_index)."""
    rows: list[list[str]] = []
    i = start
    while i < len(lines) and "|" in lines[i]:
        row = [c.strip() for c in lines[i].strip().strip("|").split("|")]
        # Skip the separator line (---|---|---)
        if not all(re.fullmatch(r":?-+:?", c) for c in row):
            rows.append(row)
        i += 1
    return rows, i


def add_table(doc: Document, rows: list[list[str]]) -> None:
    """Render a parsed table to the document."""
    if not rows:
        return
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=cols)
    table.style = "Light Grid Accent 1"
    table.autofit = True

    for r_idx, row in enumerate(rows):
        for c_idx in range(cols):
            cell = table.rows[r_idx].cells[c_idx]
            cell.paragraphs[0].text = ""
            text = row[c_idx] if c_idx < len(row) else ""
            add_inline_runs(cell.paragraphs[0], text)
            # Bold the header row
            if r_idx == 0:
                for run in cell.paragraphs[0].runs:
                    run.bold = True
                    run.font.color.rgb = SAGE_DARK


def add_horizontal_rule(doc: Document) -> None:
    """Insert a horizontal rule (page-width line)."""
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "6f8265")
    pBdr.append(bottom)
    pPr.append(pBdr)


# ─── Main converter ────────────────────────────────────────
def convert(md_path: Path, out_path: Path) -> None:
    text = md_path.read_text(encoding="utf-8")
    lines = text.splitlines()

    doc = Document()
    setup_document_defaults(doc)

    in_code_block = False
    code_buffer: list[str] = []
    list_in_progress = False

    i = 0
    while i < len(lines):
        line = lines[i]

        # ── Code block fence ───────────────────────────────
        if line.strip().startswith("```"):
            if in_code_block:
                # closing fence — flush
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(0.3)
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(4)
                run = p.add_run("\n".join(code_buffer))
                run.font.name = "Consolas"
                run.font.size = Pt(9)
                code_buffer = []
                in_code_block = False
            else:
                in_code_block = True
            i += 1
            continue

        if in_code_block:
            code_buffer.append(line)
            i += 1
            continue

        stripped = line.strip()

        # ── Empty line ─────────────────────────────────────
        if not stripped:
            list_in_progress = False
            i += 1
            continue

        # ── Horizontal rule ────────────────────────────────
        if stripped in ("---", "***", "___"):
            add_horizontal_rule(doc)
            i += 1
            continue

        # ── Heading ────────────────────────────────────────
        h_match = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if h_match:
            level = len(h_match.group(1))
            heading_text = h_match.group(2).strip()
            # Strip inline markdown from headings (keep clean text)
            heading_text = re.sub(r"\*\*([^*]+)\*\*", r"\1", heading_text)
            heading_text = re.sub(r"\*([^*]+)\*", r"\1", heading_text)
            style_heading(doc, heading_text, level)
            list_in_progress = False
            i += 1
            continue

        # ── Table ──────────────────────────────────────────
        if stripped.startswith("|") and i + 1 < len(lines) and "---" in lines[i + 1]:
            rows, end_i = parse_table(lines, i)
            add_table(doc, rows)
            i = end_i
            continue

        # ── Blockquote ─────────────────────────────────────
        if stripped.startswith(">"):
            content = stripped.lstrip(">").strip()
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.4)
            run = p.add_run("│  ")
            run.font.color.rgb = SAGE
            add_inline_runs(p, content)
            for run in p.runs[1:]:
                run.italic = True
                run.font.color.rgb = INK_LIGHT
            i += 1
            continue

        # ── Numbered list ──────────────────────────────────
        n_match = re.match(r"^(\d+)\.\s+(.*)$", stripped)
        if n_match:
            p = doc.add_paragraph(style="List Number")
            add_inline_runs(p, n_match.group(2))
            list_in_progress = True
            i += 1
            continue

        # ── Bullet list ────────────────────────────────────
        b_match = re.match(r"^[-*]\s+(.*)$", stripped)
        if b_match:
            p = doc.add_paragraph(style="List Bullet")
            add_inline_runs(p, b_match.group(1))
            list_in_progress = True
            i += 1
            continue

        # ── Default: regular paragraph ─────────────────────
        p = doc.add_paragraph()
        add_inline_runs(p, stripped)
        list_in_progress = False
        i += 1

    doc.save(out_path)
    print(f"  {md_path.name:<25} -> {out_path.name}")


def main() -> None:
    docs_dir = Path(__file__).parent

    targets = [
        ("PROJECT_REPORT.md", "PROJECT_REPORT.docx"),
        ("POSTER_CONTENT.md", "POSTER_CONTENT.docx"),
    ]

    print("Converting Markdown to Word:")
    for src_name, dst_name in targets:
        src = docs_dir / src_name
        if not src.exists():
            print(f"  SKIP: {src_name} not found")
            continue
        convert(src, docs_dir / dst_name)

    print("\nDone. Files saved to docs/")


if __name__ == "__main__":
    main()
