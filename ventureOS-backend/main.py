from fastapi import FastAPI
from contextlib import asynccontextmanager
from middleware.cors import setup_cors
from routers import analyze, reports, session, followup, upload
from services.mongo_service import mongo_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ────────────────────────────────────────────────
    print("[INFO] VentureOS API starting up...")

    # MongoDB (optional — fails gracefully if not configured)
    try:
        # Simple ping to verify connection
        await mongo_service.db.command({"ping": 1})
        print("[INFO] MongoDB connected.")
    except Exception as e:
        print(f"[WARN] MongoDB not available: {e}")

    # Redis — lazy-init on first request; connection errors won't crash startup
    print("[INFO] Redis client initialized (lazy connection).")

    # FAISS vector store loads from disk on import
    print("[INFO] FAISS vector store loaded.")

    yield

    # ── Shutdown ───────────────────────────────────────────────
    print("[INFO] VentureOS API shutting down...")
    try:
        mongo_service.close()
    except Exception:
        pass


app = FastAPI(
    title="VentureOS API",
    version="1.0.0",
    description="AI-powered startup intelligence platform orchestrating multiple specialized AI agents.",
    lifespan=lifespan,
)

# CORS
setup_cors(app)

# Routers
app.include_router(analyze.router,   prefix="/api/analyze",  tags=["Analyze"])
app.include_router(reports.router,   prefix="/api/reports",  tags=["Reports"])
app.include_router(session.router,   prefix="/api/session",  tags=["Session"])
app.include_router(followup.router,  prefix="/api/followup", tags=["Followup"])
app.include_router(upload.router,    prefix="/api/upload",   tags=["Upload"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "agents": 10, "version": "1.0"}
