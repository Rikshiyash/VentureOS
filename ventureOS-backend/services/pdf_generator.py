"""
services/pdf_generator.py
Premium Venture Report PDF generator using ReportLab.
"""

from __future__ import annotations

import io
from datetime import date
from typing import Any, Optional

from reportlab.lib import colors
from reportlab.lib.colors import HexColor, white, black
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.flowables import HRFlowable

# ── Colour Palette ─────────────────────────────────────────────────────────────
GREEN        = HexColor("#22C55E")
GREEN_DARK   = HexColor("#15803D")
GREEN_LIGHT  = HexColor("#F0FDF4")
GREEN_MID    = HexColor("#DCFCE7")
GRAY_DARK    = HexColor("#111827")
GRAY_MID     = HexColor("#374151")
GRAY_LIGHT   = HexColor("#F9FAFB")
YELLOW       = HexColor("#FDE68A")
ORANGE       = HexColor("#FB923C")
RED_LIGHT    = HexColor("#FCA5A5")

PAGE_W, PAGE_H = A4
MARGIN = 18 * mm


# ── Style Helpers ───────────────────────────────────────────────────────────────
def _styles() -> dict[str, ParagraphStyle]:
    base = getSampleStyleSheet()
    S = {}
    S["brand"] = ParagraphStyle(
        "brand", fontSize=10, textColor=GREEN, fontName="Helvetica-Bold", spaceAfter=2
    )
    S["cover_title"] = ParagraphStyle(
        "cover_title", fontSize=32, textColor=GRAY_DARK,
        fontName="Helvetica-Bold", leading=38, spaceAfter=4
    )
    S["cover_sub"] = ParagraphStyle(
        "cover_sub", fontSize=13, textColor=GRAY_MID,
        fontName="Helvetica", spaceAfter=4
    )
    S["h1"] = ParagraphStyle(
        "h1", fontSize=14, textColor=white, fontName="Helvetica-Bold",
        leading=18, spaceBefore=0, spaceAfter=0
    )
    S["h2"] = ParagraphStyle(
        "h2", fontSize=11, textColor=GREEN_DARK, fontName="Helvetica-Bold",
        spaceBefore=10, spaceAfter=4
    )
    S["body"] = ParagraphStyle(
        "body", fontSize=9, textColor=GRAY_DARK, fontName="Helvetica",
        leading=13, spaceAfter=2
    )
    S["bullet"] = ParagraphStyle(
        "bullet", fontSize=9, textColor=GRAY_DARK, fontName="Helvetica",
        leading=13, spaceAfter=2, leftIndent=10, bulletIndent=0
    )
    S["muted"] = ParagraphStyle(
        "muted", fontSize=8, textColor=GRAY_MID, fontName="Helvetica",
        leading=12, spaceAfter=2
    )
    S["metric_val"] = ParagraphStyle(
        "metric_val", fontSize=22, textColor=GREEN, fontName="Helvetica-Bold",
        leading=26, alignment=TA_CENTER
    )
    S["metric_lbl"] = ParagraphStyle(
        "metric_lbl", fontSize=8, textColor=GRAY_MID, fontName="Helvetica",
        leading=11, alignment=TA_CENTER
    )
    S["badge"] = ParagraphStyle(
        "badge", fontSize=9, textColor=white, fontName="Helvetica-Bold",
        backColor=GREEN, borderPadding=(2, 6, 2, 6), leading=14,
        alignment=TA_CENTER
    )
    return S


# ── Table Style Factory ─────────────────────────────────────────────────────────
def _header_table_style(col_count: int, extra: list | None = None) -> TableStyle:
    cmds = [
        ("BACKGROUND",  (0, 0), (-1, 0),  GREEN),
        ("TEXTCOLOR",   (0, 0), (-1, 0),  white),
        ("FONTNAME",    (0, 0), (-1, 0),  "Helvetica-Bold"),
        ("FONTSIZE",    (0, 0), (-1, 0),  8),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 6),
        ("TOPPADDING",    (0, 0), (-1, 0), 6),
        ("FONTNAME",    (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE",    (0, 1), (-1, -1), 8),
        ("TOPPADDING",  (0, 1), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 4),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, GREEN_LIGHT]),
        ("GRID",        (0, 0), (-1, -1), 0.4, HexColor("#D1FAE5")),
        ("VALIGN",      (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]
    if extra:
        cmds.extend(extra)
    return TableStyle(cmds)


# ── Risk Row Colour ─────────────────────────────────────────────────────────────
def _risk_row_color(score: float) -> Any:
    if score < 5:
        return HexColor("#BBF7D0")   # green
    if score < 12:
        return YELLOW
    if score < 18:
        return ORANGE
    return RED_LIGHT


# ── Page Watermark / Header / Footer ───────────────────────────────────────────
def _draw_page(canvas, doc):
    """Called on every page for watermark, header stripe, and footer."""
    canvas.saveState()

    # Watermark — large faded "VentureOS" text
    canvas.setFont("Helvetica-Bold", 90)
    canvas.setFillColor(HexColor("#22C55E"), alpha=0.04)
    canvas.rotate(35)
    canvas.drawCentredString(PAGE_H * 0.55, 10, "VentureOS")
    canvas.rotate(-35)

    # Footer bar
    canvas.setFillColor(GREEN)
    canvas.rect(0, 0, PAGE_W, 7 * mm, fill=1, stroke=0)

    # Footer text
    canvas.setFont("Helvetica", 7)
    canvas.setFillColor(white)
    canvas.drawString(MARGIN, 3.5 * mm, "VentureOS — Confidential Venture Analysis Report")
    canvas.drawRightString(PAGE_W - MARGIN, 3.5 * mm,
                           f"Page {doc.page}  |  {date.today().strftime('%d %b %Y')}")

    canvas.restoreState()


# ── Section Header Flowable ─────────────────────────────────────────────────────
def _section_header(title: str, S: dict) -> list:
    usable_w = PAGE_W - 2 * MARGIN
    tbl = Table([[Paragraph(title, S["h1"])]],
                colWidths=[usable_w])
    tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, -1), GREEN),
        ("TOPPADDING",    (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING",   (0, 0), (-1, -1), 10),
        ("RIGHTPADDING",  (0, 0), (-1, -1), 10),
    ]))
    return [Spacer(1, 6 * mm), tbl, Spacer(1, 4 * mm)]


# ── Metric Card Grid ────────────────────────────────────────────────────────────
def _metric_grid(metrics: list[tuple[str, str]], S: dict) -> Table:
    """metrics = [(label, value), ...]  — builds a 2×N card grid."""
    usable_w = PAGE_W - 2 * MARGIN
    col_w = usable_w / 4

    header_row = []
    value_row = []
    for label, value in metrics:
        header_row.append(Paragraph(label, S["metric_lbl"]))
        value_row.append(Paragraph(str(value), S["metric_val"]))

    tbl = Table([header_row, value_row], colWidths=[col_w] * len(metrics))
    tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, 0), GREEN_LIGHT),
        ("BACKGROUND",    (0, 1), (-1, 1), white),
        ("BOX",           (0, 0), (-1, -1), 0.5, HexColor("#D1FAE5")),
        ("INNERGRID",     (0, 0), (-1, -1), 0.5, HexColor("#D1FAE5")),
        ("TOPPADDING",    (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("VALIGN",        (0, 0), (-1, -1), "MIDDLE"),
    ]))
    return tbl


# ── Main Generator ──────────────────────────────────────────────────────────────
def generate_venture_report(
    session_id: str,
    idea: str,
    startup_type: str,
    budget: float,
    results: dict,
) -> bytes:
    """Generate a premium multi-section PDF venture report. Returns raw bytes."""

    S = _styles()
    buffer = io.BytesIO()
    usable_w = PAGE_W - 2 * MARGIN

    doc = BaseDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=MARGIN,
        leftMargin=MARGIN,
        topMargin=MARGIN,
        bottomMargin=16 * mm,
    )

    frame = Frame(MARGIN, 16 * mm, usable_w, PAGE_H - MARGIN - 16 * mm, id="body")
    doc.addPageTemplates([
        PageTemplate(id="main", frames=[frame], onPage=_draw_page),
    ])

    story: list = []
    today = date.today().strftime("%d %B %Y")

    # ══════════════════════════════════════════════════════════════════
    # COVER PAGE
    # ══════════════════════════════════════════════════════════════════
    story.append(Spacer(1, 20 * mm))
    story.append(Paragraph("⚡ VentureOS", S["brand"]))
    story.append(Spacer(1, 4 * mm))
    story.append(Paragraph("Venture Analysis Report", S["cover_title"]))
    story.append(HRFlowable(width=usable_w, thickness=2, color=GREEN, spaceAfter=6 * mm))
    story.append(Paragraph(idea, ParagraphStyle(
        "idea", fontSize=16, textColor=GREEN_DARK, fontName="Helvetica-Bold",
        leading=20, spaceAfter=4
    )))
    story.append(Paragraph(f"Startup Type: {startup_type}  |  Budget: ${budget:,.0f}", S["cover_sub"]))
    story.append(Paragraph(f"Generated: {today}", S["muted"]))
    story.append(Spacer(1, 6 * mm))

    # Startup type badge
    badge_tbl = Table([[Paragraph(f"  {startup_type.upper()}  ", S["badge"])]],
                      colWidths=[30 * mm])
    badge_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), GREEN),
        ("TOPPADDING", (0, 0), (0, 0), 4),
        ("BOTTOMPADDING", (0, 0), (0, 0), 4),
    ]))
    story.append(badge_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 1 — EXECUTIVE SUMMARY
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 1  —  Executive Summary", S))

    market   = results.get("Market Analysis Agent", {}).get("data", {})
    feasibility = results.get("Feasibility Analyst", {}).get("data", {})
    risk_d   = results.get("Risk Agent", {}).get("data", {})
    synthesis = results.get("Synthesizer Agent", {}).get("data", {})
    burn_d   = results.get("Burn Rate Agent", {}).get("data", {})
    mvp_d    = results.get("MVP Planner", {}).get("data", {})

    tam_val    = f"${market.get('tam_millions', '—')}M"
    risk_val   = f"{risk_d.get('overall_risk_score', '—')}/100"
    burn_val   = f"${burn_d.get('monthly_burn', '—'):,.0f}/mo" if burn_d.get("monthly_burn") else "—"
    timeline_v = f"{feasibility.get('development_timeline_months', '—')} mo"

    story.append(_metric_grid([
        ("Total Addressable Market", tam_val),
        ("Risk Score", risk_val),
        ("Monthly Burn Rate", burn_val),
        ("MVP Timeline", timeline_v),
    ], S))
    story.append(Spacer(1, 6 * mm))

    # 3-paragraph synthesis
    overall_summary = synthesis.get("summary", "")
    rec = synthesis.get("recommendation", "")
    market_sum = results.get("Market Analysis Agent", {}).get("summary", "")
    risk_sum   = results.get("Risk Agent", {}).get("summary", "")
    feasib_sum = results.get("Feasibility Analyst", {}).get("summary", "")

    if overall_summary:
        story.append(Paragraph(overall_summary, S["body"]))
        story.append(Spacer(1, 3 * mm))
    if market_sum:
        story.append(Paragraph(f"<b>Market:</b> {market_sum}", S["body"]))
    if feasib_sum:
        story.append(Paragraph(f"<b>Feasibility:</b> {feasib_sum}", S["body"]))
    if risk_sum:
        story.append(Paragraph(f"<b>Risk:</b> {risk_sum}", S["body"]))
    if rec:
        story.append(Spacer(1, 4 * mm))
        rec_tbl = Table([[Paragraph(f"Recommendation: {rec}", ParagraphStyle(
            "rec", fontSize=10, textColor=white, fontName="Helvetica-Bold", alignment=TA_CENTER
        ))]],  colWidths=[usable_w])
        rec_tbl.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), GREEN_DARK),
            ("TOPPADDING", (0, 0), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ]))
        story.append(rec_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 2 — MARKET RESEARCH
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 2  —  Market Research", S))

    tam_m = market.get("tam_millions", 0)
    sam_m = market.get("sam_millions", 0)
    som_m = market.get("som_millions", 0)

    market_table_data = [
        ["Metric", "Value", "Description"],
        ["TAM — Total Addressable Market", f"${tam_m}M", "Everyone who could ever buy this product"],
        ["SAM — Serviceable Addressable Market", f"${sam_m}M", "Realistic reach within 5 years"],
        ["SOM — Serviceable Obtainable Market", f"${som_m}M", "Realistic Year-1 capture"],
    ]
    market_tbl = Table(market_table_data, colWidths=[usable_w * 0.38, usable_w * 0.18, usable_w * 0.44])
    market_tbl.setStyle(_header_table_style(3))
    story.append(market_tbl)
    story.append(Spacer(1, 5 * mm))

    story.append(Paragraph(f"<b>Market Maturity:</b> {market.get('market_maturity', '—').capitalize()}", S["body"]))
    story.append(Paragraph(f"<b>Projected Growth Rate:</b> {market.get('growth_rate_pct', '—')}% per year", S["body"]))
    story.append(Spacer(1, 3 * mm))

    research_d = results.get("Research Agent", {}).get("data", {})
    story.append(Paragraph("<b>Research Intelligence</b>", S["h2"]))
    for k, v in research_d.items():
        if isinstance(v, str):
            label = k.replace("_", " ").replace("summary", "").strip().title()
            story.append(Paragraph(f"<b>{label}:</b> {v}", S["body"]))
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 3 — RISK MATRIX
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 3  —  Risk Matrix", S))

    top_risks    = risk_d.get("top_risks", [])
    mitigations  = risk_d.get("mitigation_actions", [])
    risk_score   = risk_d.get("overall_risk_score", 50)

    story.append(Paragraph(f"<b>Overall Risk Score: {risk_score}/100</b>", S["h2"]))
    story.append(Spacer(1, 3 * mm))

    risk_rows = [["#", "Risk", "Mitigation Action"]]
    for i, (risk, mit) in enumerate(zip(top_risks, mitigations + ["Review regularly"] * 10), 1):
        risk_rows.append([str(i), risk, mit])

    if len(risk_rows) > 1:
        risk_tbl = Table(risk_rows, colWidths=[usable_w * 0.06, usable_w * 0.44, usable_w * 0.50])
        risk_extra = []
        for row_i, _ in enumerate(risk_rows[1:], 1):
            row_color = YELLOW if risk_score >= 50 else HexColor("#BBF7D0")
            if risk_score >= 70:
                row_color = ORANGE
            risk_extra.append(("BACKGROUND", (0, row_i), (-1, row_i), row_color if row_i % 2 == 0 else white))
        risk_tbl.setStyle(_header_table_style(3, extra=risk_extra))
        story.append(risk_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 4 — FEASIBILITY & TECH STACK
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 4  —  Feasibility & Technology", S))

    f_score    = feasibility.get("feasibility_score", "—")
    f_timeline = feasibility.get("development_timeline_months", "—")
    f_cost     = feasibility.get("estimated_cost_usd", 0)
    f_stack    = feasibility.get("recommended_stack", [])

    story.append(_metric_grid([
        ("Feasibility Score", f"{f_score}/100"),
        ("Dev Timeline", f"{f_timeline} months"),
        ("Est. Build Cost", f"${f_cost:,.0f}" if f_cost else "—"),
        ("Stack Size", f"{len(f_stack)} technologies"),
    ], S))
    story.append(Spacer(1, 5 * mm))

    if f_stack:
        story.append(Paragraph("<b>Recommended Technology Stack</b>", S["h2"]))
        stack_rows = [["Technology", "Role"]]
        for tech in f_stack:
            stack_rows.append([tech, "Core component"])
        stack_tbl = Table(stack_rows, colWidths=[usable_w * 0.5, usable_w * 0.5])
        stack_tbl.setStyle(_header_table_style(2))
        story.append(stack_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 5 — FINANCIAL PLAN
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 5  —  Financial Plan", S))

    runway_months = burn_d.get("runway_months", "—")
    monthly_burn  = burn_d.get("monthly_burn", 0)
    break_even    = burn_d.get("break_even_estimate", "—")

    story.append(_metric_grid([
        ("Budget",       f"${budget:,.0f}"),
        ("Monthly Burn", f"${monthly_burn:,.0f}" if monthly_burn else "—"),
        ("Runway",       f"{runway_months} months"),
        ("Break-Even",   f"Month {break_even}"),
    ], S))
    story.append(Spacer(1, 5 * mm))

    # Allocation table
    story.append(Paragraph("<b>Investment Allocation (Estimated)</b>", S["h2"]))
    categories = [
        ("Engineering & Product",   40, "Core build team, contractors"),
        ("Marketing & GTM",         20, "Paid acquisition, content, SEO"),
        ("Operations & Infra",      15, "Cloud, SaaS tools, office"),
        ("Legal & Compliance",      10, "Entity setup, IP, contracts"),
        ("Buffer / Contingency",    15, "Unexpected costs, runway extension"),
    ]
    alloc_rows = [["Category", "Allocation %", "Amount (USD)", "Rationale"]]
    for cat, pct, rationale in categories:
        amt = budget * pct / 100
        alloc_rows.append([cat, f"{pct}%", f"${amt:,.0f}", rationale])
    alloc_tbl = Table(alloc_rows,
                      colWidths=[usable_w * 0.32, usable_w * 0.14, usable_w * 0.20, usable_w * 0.34])
    alloc_tbl.setStyle(_header_table_style(4))
    story.append(alloc_tbl)
    story.append(Spacer(1, 4 * mm))

    # 12-month cash flow projection
    story.append(Paragraph("<b>12-Month Cash Flow Projection</b>", S["h2"]))
    cf_rows = [["Month", "Cash In ($)", "Cash Out ($)", "Net ($)", "Balance ($)"]]
    balance = budget
    for m in range(1, 13):
        cash_in = 0 if m < 5 else (monthly_burn * 0.3 * (m - 4))
        cash_out = monthly_burn if monthly_burn else (budget / 12)
        net = cash_in - cash_out
        balance = balance + net
        cf_rows.append([
            f"Month {m}",
            f"{cash_in:,.0f}",
            f"{cash_out:,.0f}",
            f"{net:+,.0f}",
            f"{max(balance, 0):,.0f}",
        ])
    cf_extra = []
    for ri in range(1, 13):
        net_val = float(cf_rows[ri][3].replace(",", "").replace("+", ""))
        if net_val < 0:
            cf_extra.append(("TEXTCOLOR", (3, ri), (3, ri), HexColor("#DC2626")))
        else:
            cf_extra.append(("TEXTCOLOR", (3, ri), (3, ri), HexColor("#16A34A")))
    cf_tbl = Table(cf_rows,
                   colWidths=[usable_w * 0.14, usable_w * 0.20, usable_w * 0.22, usable_w * 0.20, usable_w * 0.24])
    cf_tbl.setStyle(_header_table_style(5, extra=cf_extra))
    story.append(cf_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 6 — TEAM & HIRING PLAN
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 6  —  Team & Hiring Plan", S))

    team_d  = results.get("Team Recommender", {}).get("data", {})
    core_roles   = team_d.get("core_roles", [])
    first_hire   = team_d.get("first_hire", "—")

    story.append(Paragraph(f"<b>Priority First Hire:</b> {first_hire}", S["body"]))
    story.append(Spacer(1, 4 * mm))

    if core_roles:
        story.append(Paragraph("<b>Core Roles Required</b>", S["h2"]))
        team_rows = [["#", "Role", "Priority", "Department"]]
        for i, role in enumerate(core_roles, 1):
            priority = "Critical" if i <= 2 else "Important"
            dept = "Engineering" if any(kw in role.lower() for kw in ["engineer", "dev", "tech", "cto"]) else \
                   "Product" if "product" in role.lower() else \
                   "Marketing" if any(kw in role.lower() for kw in ["market", "growth", "sales"]) else "Operations"
            team_rows.append([str(i), role, priority, dept])
        team_tbl = Table(team_rows,
                         colWidths=[usable_w * 0.07, usable_w * 0.50, usable_w * 0.20, usable_w * 0.23])
        critical_extra = [
            ("TEXTCOLOR", (2, i), (2, i), HexColor("#DC2626") if team_rows[i][2] == "Critical" else GRAY_MID)
            for i in range(1, len(team_rows))
        ]
        team_tbl.setStyle(_header_table_style(4, extra=critical_extra))
        story.append(team_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 7 — 90-DAY MVP ROADMAP
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 7  —  90-Day MVP Roadmap", S))

    mvp_d = results.get("MVP Planner", {}).get("data", {})
    month1 = mvp_d.get("month1_focus", "Foundation & core infrastructure")
    month2 = mvp_d.get("month2_focus", "Feature development & integrations")
    month3 = mvp_d.get("month3_focus", "Testing, polish & launch prep")
    top_tasks = mvp_d.get("top_tasks", [])

    roadmap_rows = [["Month", "Theme / Focus", "Expected Outcome"]]
    roadmap_rows.append(["Month 1", month1, "Architecture & environment set up"])
    roadmap_rows.append(["Month 2", month2, "Working MVP feature set complete"])
    roadmap_rows.append(["Month 3", month3, "Beta-ready product, ready to ship"])
    roadmap_tbl = Table(roadmap_rows, colWidths=[usable_w * 0.15, usable_w * 0.45, usable_w * 0.40])
    roadmap_extra = [
        ("BACKGROUND", (0, 1), (-1, 1), HexColor("#F0FDF4")),
        ("BACKGROUND", (0, 2), (-1, 2), white),
        ("BACKGROUND", (0, 3), (-1, 3), HexColor("#F0FDF4")),
    ]
    roadmap_tbl.setStyle(_header_table_style(3, extra=roadmap_extra))
    story.append(roadmap_tbl)
    story.append(Spacer(1, 5 * mm))

    if top_tasks:
        story.append(Paragraph("<b>Top Priority Tasks</b>", S["h2"]))
        task_rows = [["#", "Task", "Priority"]]
        for i, task in enumerate(top_tasks, 1):
            priority = "High" if i <= len(top_tasks) // 3 + 1 else ("Medium" if i <= 2 * len(top_tasks) // 3 + 1 else "Low")
            task_rows.append([str(i), task, priority])
        task_tbl = Table(task_rows, colWidths=[usable_w * 0.07, usable_w * 0.73, usable_w * 0.20])
        priority_extra = []
        for ri in range(1, len(task_rows)):
            p = task_rows[ri][2]
            clr = HexColor("#DC2626") if p == "High" else (HexColor("#D97706") if p == "Medium" else HexColor("#16A34A"))
            priority_extra.append(("TEXTCOLOR", (2, ri), (2, ri), clr))
            priority_extra.append(("FONTNAME", (2, ri), (2, ri), "Helvetica-Bold"))
        task_tbl.setStyle(_header_table_style(3, extra=priority_extra))
        story.append(task_tbl)
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════════
    # SECTION 8 — PITCH DECK OUTLINE
    # ══════════════════════════════════════════════════════════════════
    story.extend(_section_header("Section 8  —  Investor Pitch Outline", S))

    pitch_d = results.get("Pitch Coach", {}).get("data", {})
    elevator = pitch_d.get("elevator_pitch", "")
    pitch_score = pitch_d.get("pitch_score", "—")
    strengths = pitch_d.get("top_strengths", [])
    weaknesses = pitch_d.get("top_weaknesses", [])

    if elevator:
        story.append(Paragraph("<b>Elevator Pitch</b>", S["h2"]))
        story.append(Paragraph(f'"{elevator}"', ParagraphStyle(
            "ep", fontSize=10, textColor=GREEN_DARK, fontName="Helvetica-Oblique",
            leading=14, leftIndent=8, rightIndent=8, borderPadding=6,
            borderColor=GREEN, borderWidth=1
        )))
        story.append(Spacer(1, 4 * mm))

    story.append(Paragraph(f"<b>Pitch Strength Score: {pitch_score}/100</b>", S["body"]))
    story.append(Spacer(1, 3 * mm))

    # Strengths / Weaknesses side-by-side
    if strengths or weaknesses:
        s_items = "\n".join(f"✓  {s}" for s in strengths)
        w_items = "\n".join(f"✗  {w}" for w in weaknesses)
        sw_tbl = Table([
            [Paragraph("<b>Strengths</b>", S["h2"]), Paragraph("<b>Weaknesses</b>", S["h2"])],
            [Paragraph(s_items, S["body"]), Paragraph(w_items, S["body"])],
        ], colWidths=[usable_w * 0.50, usable_w * 0.50])
        sw_tbl.setStyle(TableStyle([
            ("BACKGROUND",  (0, 0), (0, -1), HexColor("#F0FDF4")),
            ("BACKGROUND",  (1, 0), (1, -1), HexColor("#FFF7ED")),
            ("VALIGN",      (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING",  (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("GRID",        (0, 0), (-1, -1), 0.5, HexColor("#E5E7EB")),
        ]))
        story.append(sw_tbl)

    # Build the PDF
    doc.build(story)
    return buffer.getvalue()
