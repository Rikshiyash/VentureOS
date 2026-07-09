"""
services/pptx_generator.py
Premium Pitch Deck PPTX generator using python-pptx.
"""

from __future__ import annotations

import io
from datetime import date
from typing import Any

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt
import lxml.etree as etree

# ── Colour Palette ──────────────────────────────────────────────────────────────
GREEN       = RGBColor(0x22, 0xC5, 0x5E)
GREEN_DARK  = RGBColor(0x15, 0x80, 0x3D)
GREEN_LIGHT = RGBColor(0xF0, 0xFD, 0xF4)
GRAY_DARK   = RGBColor(0x11, 0x18, 0x27)
GRAY_MID    = RGBColor(0x37, 0x41, 0x51)
GRAY_LIGHT  = RGBColor(0xF9, 0xFA, 0xFB)
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
AMBER       = RGBColor(0xF5, 0x9E, 0x0B)

# ── Slide Dimensions (16:9 widescreen) ─────────────────────────────────────────
SLIDE_W = Inches(13.33)
SLIDE_H = Inches(7.5)


# ── Helper: set solid fill ──────────────────────────────────────────────────────
def _solid_fill(shape, rgb: RGBColor):
    fill = shape.fill
    fill.solid()
    fill.fore_color.rgb = rgb


# ── Helper: add rounded rectangle ──────────────────────────────────────────────
def _add_rect(slide, l, t, w, h, fill_rgb: RGBColor, round_pt: int = 0):
    shape = slide.shapes.add_shape(
        1,  # MSO_SHAPE_TYPE.RECTANGLE
        Inches(l), Inches(t), Inches(w), Inches(h)
    )
    _solid_fill(shape, fill_rgb)
    shape.line.fill.background()  # no border
    if round_pt:
        # Adjust corner radius via XML
        sp = shape._element
        prstGeom = sp.find(qn("p:spPr") + "/" + qn("a:prstGeom"))
        if prstGeom is not None:
            prstGeom.set("prst", "roundRect")
            avLst = prstGeom.find(qn("a:avLst"))
            if avLst is None:
                avLst = etree.SubElement(prstGeom, qn("a:avLst"))
            gd = etree.SubElement(avLst, qn("a:gd"))
            gd.set("name", "adj")
            gd.set("fmla", f"val {round_pt * 1000}")
    return shape


# ── Helper: add text box ───────────────────────────────────────────────────────
def _textbox(
    slide, text: str,
    l: float, t: float, w: float, h: float,
    font_size: int = 18,
    bold: bool = False,
    italic: bool = False,
    color: RGBColor = GRAY_DARK,
    align=PP_ALIGN.LEFT,
    wrap: bool = True,
    font_name: str = "Calibri",
):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tf = txBox.text_frame
    tf.word_wrap = wrap
    para = tf.paragraphs[0]
    para.alignment = align
    run = para.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name = font_name
    return txBox


# ── Helper: add bottom green strip ─────────────────────────────────────────────
def _bottom_strip(slide, slide_num: int | None = None):
    """6pt green accent bar at slide bottom + slide number."""
    strip = slide.shapes.add_shape(
        1, 0, SLIDE_H - Inches(0.12), SLIDE_W, Inches(0.12)
    )
    _solid_fill(strip, GREEN)
    strip.line.fill.background()

    # Slide number
    if slide_num is not None:
        _textbox(slide, str(slide_num),
                 SLIDE_W / 914400 - 0.5, SLIDE_H / 914400 - 0.25,
                 0.4, 0.2,
                 font_size=9, color=GRAY_MID, align=PP_ALIGN.RIGHT)


# ── Helper: VentureOS watermark (top right) ─────────────────────────────────────
def _watermark(slide):
    _textbox(slide, "⚡ VentureOS",
             SLIDE_W / 914400 - 1.4, 0.1, 1.3, 0.3,
             font_size=9, color=GRAY_MID, bold=False)


# ── Helper: pptx table ─────────────────────────────────────────────────────────
def _add_table(slide, rows_data: list[list[str]],
               l: float, t: float, w: float, h: float):
    """Add a simple table. First row = header (green background)."""
    from pptx.util import Inches, Pt
    from pptx.dml.color import RGBColor

    rows = len(rows_data)
    cols = len(rows_data[0]) if rows_data else 1

    shape = slide.shapes.add_table(rows, cols, Inches(l), Inches(t), Inches(w), Inches(h))
    tbl = shape.table

    # Column widths equal
    col_w = Inches(w / cols)
    for ci in range(cols):
        tbl.columns[ci].width = col_w

    for ri, row_data in enumerate(rows_data):
        for ci, cell_text in enumerate(row_data):
            cell = tbl.cell(ri, ci)
            cell.text = str(cell_text)
            para = cell.text_frame.paragraphs[0]
            run = para.runs[0] if para.runs else para.add_run()
            run.font.size = Pt(11)
            run.font.name = "Calibri"
            if ri == 0:
                run.font.bold = True
                run.font.color.rgb = WHITE
                # Header cell fill — green
                tc = cell._tc
                tcPr = tc.get_or_add_tcPr()
                solidFill = etree.SubElement(tcPr, qn("a:solidFill"))
                srgbClr = etree.SubElement(solidFill, qn("a:srgbClr"))
                srgbClr.set("val", "22C55E")
            else:
                run.font.color.rgb = GRAY_DARK
                # Alternating rows
                if ri % 2 == 0:
                    tc = cell._tc
                    tcPr = tc.get_or_add_tcPr()
                    solidFill = etree.SubElement(tcPr, qn("a:solidFill"))
                    srgbClr = etree.SubElement(solidFill, qn("a:srgbClr"))
                    srgbClr.set("val", "F0FDF4")

    return shape


# ── TAM/SAM/SOM Visual ─────────────────────────────────────────────────────────
def _add_market_visual(slide, tam: float, sam: float, som: float):
    """Three nested rectangles representing TAM/SAM/SOM."""
    # TAM (outer, lightest)
    r1 = _add_rect(slide, 8.5, 1.5, 4.4, 4.8, RGBColor(0xDC, 0xFC, 0xE7))
    r2 = _add_rect(slide, 8.9, 1.9, 3.6, 3.6, RGBColor(0x86, 0xEF, 0xAC))
    r3 = _add_rect(slide, 9.5, 2.5, 2.4, 2.4, GREEN)

    _textbox(slide, f"TAM  ${tam}M", 8.55, 1.6, 4.3, 0.4,
             font_size=10, bold=True, color=GREEN_DARK)
    _textbox(slide, f"SAM  ${sam}M", 8.95, 2.0, 3.5, 0.4,
             font_size=9, bold=True, color=GREEN_DARK)
    _textbox(slide, f"SOM  ${som}M", 9.55, 3.0, 2.2, 0.5,
             font_size=9, bold=True, color=WHITE, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# MAIN GENERATOR
# ══════════════════════════════════════════════════════════════════════════════
def generate_pitch_deck(idea: str, startup_type: str, pitch_data: dict) -> bytes:
    """Generate a premium 10-slide investor pitch deck PPTX. Returns raw bytes."""

    prs = Presentation()
    prs.slide_width  = SLIDE_W
    prs.slide_height = SLIDE_H
    blank = prs.slide_layouts[6]  # blank layout

    today = date.today().strftime("%d %B %Y")
    elevator_pitch = pitch_data.get("elevator_pitch", "")
    pitch_score    = pitch_data.get("pitch_score", "—")
    strengths      = pitch_data.get("top_strengths", [])
    weaknesses     = pitch_data.get("top_weaknesses", [])

    # ── Slide 1 — TITLE ──────────────────────────────────────────────────────
    s = prs.slides.add_slide(blank)
    # White background
    bg = s.background.fill
    bg.solid()
    bg.fore_color.rgb = WHITE

    # Green hero strip at top (1/3 of slide height)
    hero = _add_rect(s, 0, 0, 13.33, 4.5, GREEN)

    # Startup type chip
    chip = _add_rect(s, 0.6, 0.45, 1.8, 0.45, GREEN_DARK)
    _textbox(s, startup_type.upper(), 0.65, 0.47, 1.7, 0.4,
             font_size=9, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

    # Main title
    _textbox(s, idea, 0.6, 1.1, 12.0, 2.0,
             font_size=36, bold=True, color=WHITE, font_name="Calibri")

    # Subtitle
    _textbox(s, f"Investor Pitch Deck  |  {today}", 0.6, 3.1, 9.0, 0.6,
             font_size=16, color=WHITE, italic=True)

    # Elevator pitch blurb (below hero strip)
    if elevator_pitch:
        _textbox(s, f'"{elevator_pitch}"', 0.8, 4.7, 11.5, 1.5,
                 font_size=13, color=GRAY_MID, italic=True, wrap=True)

    # Bottom labels
    _textbox(s, "Prepared with VentureOS AI", 0.6, 6.95, 5, 0.3,
             font_size=9, color=GRAY_LIGHT)

    # Green accent circle top-right
    circle = s.shapes.add_shape(9, Inches(11.8), Inches(0.1), Inches(1.2), Inches(1.2))
    _solid_fill(circle, RGBColor(0x15, 0x80, 0x3D))
    circle.line.fill.background()

    _watermark(s)
    _bottom_strip(s, 1)

    # ── Slides 2-9 — CONTENT ─────────────────────────────────────────────────
    # Build synthetic slide content from pitch_data
    default_slides = [
        {
            "title": "The Problem",
            "bullets": [
                "Pain point 1 — identified via market research",
                "Pain point 2 — validated with target users",
                "Existing solutions fail to address the core issue",
            ],
            "speaker_notes": "Open with a compelling story about the problem."
        },
        {
            "title": "Our Solution",
            "bullets": [
                f"{idea} solves this with an AI-powered approach",
                "Frictionless UX designed for speed and simplicity",
                "First-mover advantage in an underserved niche",
            ],
            "speaker_notes": "Demo the core flow if possible."
        },
        {
            "title": "Market Size",
            "bullets": [
                "TAM — Total Addressable Market",
                "SAM — Serviceable Addressable Market",
                "SOM — Year 1 Obtainable Market",
            ],
            "speaker_notes": "Use bottom-up methodology to build credibility."
        },
        {
            "title": "Product",
            "bullets": [
                "Core feature #1 — value driver",
                "Core feature #2 — retention hook",
                "Roadmap: Phase 1 MVP → Phase 2 expansion",
            ],
            "speaker_notes": "Keep product walk-through under 2 minutes."
        },
        {
            "title": "Business Model",
            "bullets": [
                "SaaS subscription — monthly & annual plans",
                "Transaction / usage-based tier for scale",
                "Target LTV: $1,200 | CAC target: $120 (10x LTV:CAC)",
            ],
            "speaker_notes": "Show unit economics clearly."
        },
        {
            "title": "Traction",
            "bullets": [
                "Early waitlist or pilot customers",
                "Key metric: growth rate / engagement",
                "Letters of intent / signed pilots",
            ],
            "speaker_notes": "Lead with the strongest signal."
        },
        {
            "title": "Competitive Landscape",
            "bullets": [
                "Competitor A — well-funded but legacy tech",
                "Competitor B — niche player, limited scale",
                "Our moat: AI-native + vertical integration",
            ],
            "speaker_notes": "Be honest about competitors — VCs already know them."
        },
        {
            "title": "Team",
            "bullets": [
                "Founder / CEO — domain expert",
                "CTO — engineering background",
                "Advisors with relevant network",
            ],
            "speaker_notes": "Why this team, why now."
        },
        {
            "title": "Financials & Ask",
            "bullets": [
                f"Raising: pre-seed / seed round",
                "Use of funds: 40% eng, 20% GTM, 40% ops",
                "18-month runway — reaching break-even",
            ],
            "speaker_notes": "Be specific about how you'll deploy capital."
        },
    ]

    for slide_num, slide_info in enumerate(default_slides, 2):
        s = prs.slides.add_slide(blank)

        # White background
        bg = s.background.fill
        bg.solid()
        bg.fore_color.rgb = WHITE

        # Left accent bar (narrow green)
        _add_rect(s, 0, 0, 0.08, 7.5, GREEN)

        # Slide number chip
        chip = _add_rect(s, 0.22, 0.22, 0.45, 0.45, GREEN)
        _textbox(s, str(slide_num), 0.22, 0.22, 0.45, 0.45,
                 font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

        # Title
        title = slide_info.get("title", "")
        _textbox(s, title, 0.8, 0.18, 11.0, 0.7,
                 font_size=28, bold=True, color=GRAY_DARK, font_name="Calibri")

        # Green divider line
        _add_rect(s, 0.8, 0.95, usable_w := 11.8, 0.03, GREEN)

        # Bullets
        bullets = slide_info.get("bullets", [])
        by = 1.15
        for bullet in bullets[:6]:
            # Bullet circle accent
            dot = s.shapes.add_shape(9, Inches(0.82), Inches(by + 0.05), Inches(0.15), Inches(0.15))
            _solid_fill(dot, GREEN)
            dot.line.fill.background()
            _textbox(s, bullet, 1.1, by, 11.0, 0.55,
                     font_size=15, color=GRAY_MID, wrap=True)
            by += 0.72

        # Special slide: Market Size — add TAM/SAM/SOM visual
        if "Market" in title and "Size" in title:
            market_d = pitch_data.get("market_data", {})
            tam = market_d.get("tam_millions", 150)
            sam = market_d.get("sam_millions", 30)
            som = market_d.get("som_millions", 10)
            _add_market_visual(s, tam, sam, som)

        # Special slide: Competitive Landscape — add comparison table
        if "Competitive" in title or "Competition" in title:
            comp_rows = [
                ["Company", "Stage", "Weakness", "Our Advantage"],
                ["Competitor A", "Series B", "Legacy tech stack", "AI-native platform"],
                ["Competitor B", "Seed", "Limited geography", "Global from day 1"],
                [idea[:20], "Pre-Seed", "—", "Full-stack + AI edge"],
            ]
            _add_table(s, comp_rows, 0.8, 3.5, 11.8, 2.8)

        # Speaker notes
        notes_text = slide_info.get("speaker_notes", "")
        if notes_text:
            notes_slide = s.notes_slide
            tf = notes_slide.notes_text_frame
            tf.text = notes_text

        _watermark(s)
        _bottom_strip(s, slide_num)

    # ── Final Thank You Slide ─────────────────────────────────────────────────
    s = prs.slides.add_slide(blank)
    bg = s.background.fill
    bg.solid()
    bg.fore_color.rgb = GREEN

    _textbox(s, "Thank You", 1, 2.2, 11.0, 1.8,
             font_size=60, bold=True, color=WHITE, align=PP_ALIGN.CENTER, font_name="Calibri")
    _textbox(s, idea, 1, 3.9, 11.0, 0.8,
             font_size=20, color=WHITE, italic=True, align=PP_ALIGN.CENTER)
    _textbox(s, "Powered by VentureOS  ·  ventureos.app", 1, 6.5, 11.0, 0.5,
             font_size=11, color=RGBColor(0xD1, 0xFA, 0xE5), align=PP_ALIGN.CENTER)

    # Strengths / weaknesses bar
    if strengths:
        _textbox(s, "  ✓  " + "    ✓  ".join(strengths[:2]), 0.5, 5.3, 12.0, 0.5,
                 font_size=11, color=WHITE, align=PP_ALIGN.CENTER)

    buffer = io.BytesIO()
    prs.save(buffer)
    return buffer.getvalue()
