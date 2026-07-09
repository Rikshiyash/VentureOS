import asyncio
import json
import uuid
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from schemas.request import AnalysisRequest, OnDemandRequest
from schemas.response import StreamEvent, AgentResult, OnDemandResponse

from services.redis_service import redis_service
from services.vector_store import vector_store
from services.mongo_service import mongo_service
from agents.orchestrator import AgentOrchestrator

router = APIRouter()

@router.post("/stream")
async def analyze_stream(request: AnalysisRequest):
    """
    SSE endpoint: runs core agents in a DAG batch and streams results.
    """
    session_id = request.session_id or str(uuid.uuid4())
    idea = request.idea
    context = {
        "startup_type": request.startup_type,
        "founder_stage": request.founder_stage,
        "budget": request.budget,
        "team_size": getattr(request, "team_size", None),
        "team_experience": getattr(request, "team_experience", None),
        "uploaded_doc_content": request.uploaded_doc_content,
        "target_countries": request.target_countries or ["Global"],
    }

    # Save initial session context to Redis
    try:
        await redis_service.save_session(session_id, {
            "idea": idea,
            "context": context,
        })
    except Exception:
        pass

    orchestrator = AgentOrchestrator()
    total = orchestrator.total_core_agents

    async def event_generator():
        queue = asyncio.Queue()
        all_results_dict = {}

        # Yield job_id immediately as requested
        await queue.put(json.dumps({'event': 'job_started', 'job_id': session_id, 'status': 'running'}))

        async def progress_callback(agent_name: str, result: AgentResult, progress: float):
            all_results_dict[agent_name] = result.model_dump()
            event = StreamEvent(
                event="agent_done",
                agent=agent_name,
                result=result,
                progress=progress,
            )
            await queue.put(event.model_dump_json())

        async def _run_bg():
            request.session_id = session_id
            await orchestrator.run_all(request, progress_callback)

            # Update session context in Redis with full core results so on-demand agents can use it
            try:
                await redis_service.save_session(session_id, {
                    "idea": idea,
                    "context": context,
                    "results": all_results_dict
                })
            except Exception:
                pass

            try:
                await mongo_service.save_analysis(
                    session_id=session_id,
                    idea=idea,
                    startup_type=request.startup_type,
                    budget=request.budget,
                    results=all_results_dict,
                    team_size=request.team_size,
                    team_experience=request.team_experience,
                )
            except Exception:
                pass

            # Save risk run to history collection if Risk Agent was run
            if "Risk Agent" in all_results_dict:
                risk_data = all_results_dict["Risk Agent"].get("data", {})
                if risk_data:
                    risk_score = risk_data.get("overall_risk_score", 0)
                    try:
                        await mongo_service.save_risk_run(idea, session_id, risk_score, risk_data)
                    except Exception as e:
                        print(f"[WARN] Failed to save risk run: {e}")

            await queue.put(json.dumps({'event': 'analysis_complete', 'session_id': session_id, 'cached': False}))
            await queue.put(None)  # Sentinel

        asyncio.create_task(_run_bg())

        while True:
            item = await queue.get()
            if item is None:
                break
            yield f"data: {item}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )

@router.post("/on-demand", response_model=OnDemandResponse)
async def analyze_on_demand(request: OnDemandRequest):
    """Execute a single agent on-demand using saved session context."""
    session = None

    # Try Redis first, but don't crash if it's unavailable
    try:
        session = await redis_service.get_session(request.session_id)
    except Exception:
        pass  # Redis unavailable — fall back to request body

    if not session:
        # Try MongoDB as secondary fallback
        try:
            doc = await mongo_service.get_analysis(request.session_id)
            if doc:
                session = {
                    "idea": doc.get("idea"),
                    "context": {
                        "startup_type": doc.get("startup_type"),
                        "budget": doc.get("budget"),
                    },
                    "results": doc.get("results", {})
                }
        except Exception:
            pass

    if not session:
        # Final fallback: use idea/budget directly from the request body
        if not request.idea:
            raise HTTPException(
                status_code=404,
                detail="Session not found (Redis/MongoDB unavailable) and no 'idea' provided in request body."
            )
        session = {
            "idea": request.idea,
            "context": {
                "startup_type": request.startup_type,
                "budget": request.budget,
                "founder_stage": request.founder_stage,
                "target_countries": request.target_countries or ["Global"],
            },
            "results": {}
        }

    # Extract ResearchAgent summary to pass as context
    research_summary = session.get("results", {}).get("Research Agent", {}).get("data", {})
    context = session.get("context", {})
    context["research_summary"] = research_summary

    orchestrator = AgentOrchestrator()
    result = await orchestrator.execute_on_demand(request.agent_name, session.get("idea", ""), context)
    
    if result.status == "error" and result.summary == "Agent not found":
        raise HTTPException(status_code=400, detail=f"Agent '{request.agent_name}' not found or not on-demand")

    return OnDemandResponse(
        session_id=request.session_id,
        agent_name=request.agent_name,
        result=result
    )

@router.get("/{session_id}")
async def get_session_results(session_id: str):
    """Retrieve a previously completed analysis session."""
    session = await redis_service.get_session(session_id)
    if not session:
        return {"error": "Session not found or expired."}
    return session

@router.get("/risk/history")
async def get_risk_history(idea: str):
    """Retrieve historical risk runs for an idea."""
    if not idea:
        raise HTTPException(status_code=400, detail="Missing idea parameter")
    try:
        history = await mongo_service.get_risk_history(idea)
        return {"history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/risk/benchmarks")
async def get_risk_benchmarks():
    """Retrieve risk benchmarks across all analyzed ideas."""
    try:
        benchmarks = await mongo_service.get_risk_benchmarks()
        return benchmarks
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

