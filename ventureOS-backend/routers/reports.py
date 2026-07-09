"""
routers/reports.py
Endpoints to generate and download PDF/PPTX/CSV reports from completed sessions.
"""

import csv
import io
from datetime import date
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from services.redis_service import redis_service
from services.mongo_service import mongo_service
from services.pdf_generator import generate_venture_report
from services.pptx_generator import generate_pitch_deck
from agents.team_recommender import TeamRecommenderAgent

router = APIRouter()


class ReportRequest(BaseModel):
    session_id: str


async def _load_session(session_id: str) -> dict:
    """Load session from Redis first, fall back to MongoDB."""
    session = await redis_service.get_session(session_id)
    if session:
        return session

    # MongoDB fallback
    try:
        doc = await mongo_service.get_analysis(session_id)
        if doc:
            return {
                "idea": doc.get("idea", ""),
                "context": {
                    "startup_type": doc.get("startup_type", "SaaS"),
                    "budget": doc.get("budget", 0),
                },
                "results": doc.get("results", {}),
            }
    except Exception:
        pass

    raise HTTPException(status_code=404, detail="Session not found or expired.")


@router.post("/pdf")
async def generate_pdf(request: ReportRequest):
    """Generate and download a PDF Venture Report for a completed analysis session."""
    session = await _load_session(request.session_id)

    idea         = session.get("idea", "Unknown Idea")
    context      = session.get("context", {})
    results      = session.get("results", {})
    startup_type = context.get("startup_type", "SaaS")
    budget       = float(context.get("budget", 0))

    pdf_bytes = generate_venture_report(
        session_id=request.session_id,
        idea=idea,
        startup_type=startup_type,
        budget=budget,
        results=results,
    )

    date_str = date.today().strftime("%Y-%m-%d")
    filename = f"VentureOS_Report_{date_str}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/pptx")
async def generate_pptx(request: ReportRequest):
    """Generate and download a PPTX Pitch Deck for a completed analysis session."""
    session = await _load_session(request.session_id)

    idea         = session.get("idea", "Unknown Idea")
    context      = session.get("context", {})
    results      = session.get("results", {})
    startup_type = context.get("startup_type", "SaaS")

    # Merge pitch coach + extra context into pitch_data
    pitch_data = results.get("Pitch Coach", {}).get("data", {})
    pitch_data["market_data"] = results.get("Market Analysis Agent", {}).get("data", {})

    pptx_bytes = generate_pitch_deck(
        idea=idea,
        startup_type=startup_type,
        pitch_data=pitch_data,
    )

    date_str = date.today().strftime("%Y-%m-%d")
    filename = f"VentureOS_PitchDeck_{date_str}.pptx"

    return Response(
        content=pptx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/hiring-csv")
async def generate_hiring_csv(request: ReportRequest):
    """Generate and download a Hiring Roadmap CSV for a completed analysis session."""
    session = await _load_session(request.session_id)

    results = session.get("results", {})
    idea    = session.get("idea", "Unknown Idea")
    context = session.get("context", {})

    # Use cached Team Recommender result; fall back to running agent on-demand
    team_data = results.get("Team Recommender", {}).get("data", {})
    if not team_data:
        agent = TeamRecommenderAgent()
        research_summary = results.get("Research Agent", {}).get("data", {})
        ctx = dict(context)
        ctx["research_summary"] = research_summary
        result = await agent.run(idea, ctx)
        team_data = result.data or {}

    roles = team_data.get("roles", [])

    # Build CSV in-memory
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Role", "Department", "Salary Range", "Timeframe", "Description"])
    for role in roles:
        writer.writerow([
            role.get("title", "—"),
            role.get("department", "—"),
            role.get("salary_range", "—"),
            role.get("timeframe", "—"),
            role.get("description", "—"),
        ])

    csv_bytes = output.getvalue().encode("utf-8")
    date_str  = date.today().strftime("%Y-%m-%d")
    filename  = f"VentureOS_HiringRoadmap_{date_str}.csv"

    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
