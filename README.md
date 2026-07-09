<div align="center">

![VentureOS Hero](https://raw.githubusercontent.com/Rikshiyash/VentureOS/main/public/readme_hero.png)

# 🚀 VentureOS
### *AI-Powered Startup Intelligence OS*

**Turn your startup idea into a fundable venture — in minutes.**
VentureOS deploys **10+ specialized AI agents** that run in parallel to validate your idea,
build your pitch deck, estimate burn rates, assess risks, and plan your 90-day MVP.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.x-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3_70B-F55036?style=for-the-badge)](https://groq.com/)
[![Gemini](https://img.shields.io/badge/Google-Gemini_2.0_Flash-4285F4?style=for-the-badge&logo=google)](https://deepmind.google/technologies/gemini/)
[![Redis](https://img.shields.io/badge/Redis-Session_Store-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://mongodb.com/)

</div>

---

## 🧠 The Multi-Agent System

![Multi-Agent System](https://raw.githubusercontent.com/Rikshiyash/VentureOS/main/public/readme_agents.png)

VentureOS orchestrates a **DAG (Directed Acyclic Graph)** of AI agents that run in structured batches — sharing context and building on each other's findings — like a real VC analyst team working in parallel.

```
IDEA INPUT
    │
    ▼
┌─────────────────────────────────────────────────────────┐
│                    BATCH 1 — Research                   │
│  🔍 Research Agent  ── Web search → Market + Competitor  │
│                         context injected downstream      │
└───────────────────────────┬─────────────────────────────┘
                            │
    ┌───────────────────────┤
    ▼                       ▼
┌──────────────┐   ┌──────────────────┐   ← BATCH 2 (parallel)
│ 📊 Market    │   │ ⚙️  Feasibility   │
│  Analysis    │   │   Analyst         │
└──────┬───────┘   └────────┬─────────┘
       │                    │
       └──────────┬─────────┘
                  ▼
         ┌────────────────┐                ← BATCH 3
         │  ⚠️  Risk Agent │
         └────────┬───────┘
                  │
                  ▼
         ┌────────────────┐                ← BATCH 4
         │  🧬 Synthesizer │
         └────────────────┘
                  │
                  ▼
          FINAL VENTURE REPORT
```

### On-Demand Agents (triggered per dashboard section)

| Agent | Trigger | Output |
|-------|---------|--------|
| 🎤 Pitch Coach | Pitch Tab | Pitch score, elevator pitch, strengths/weaknesses |
| 💰 Investment Planner | Budget Tab | Funding stage, target valuation, investor types |
| 👥 Team Recommender | Budget Tab | Roles, seniority levels, hiring roadmap |
| 🔥 Burn Rate Agent | Budget Tab | Runway, monthly burn, allocation breakdown |
| 🗺️ MVP Planner | Dashboard | 3-month feature roadmap, top tasks |
| 📅 90-Day Roadmap | Dashboard | Week-by-week execution plan across 4 phases |

---

## 📐 Metrics & What They Mean

![Metrics Dashboard](https://raw.githubusercontent.com/Rikshiyash/VentureOS/main/public/readme_metrics.png)

### 🌍 Market Size — TAM / SAM / SOM
The Market Analysis Agent calculates three nested market tiers **specific to your target countries** (not global totals):

| Metric | Full Name | Description |
|--------|-----------|-------------|
| **TAM** | Total Addressable Market | The total revenue opportunity if you captured 100% of the market |
| **SAM** | Serviceable Addressable Market | The portion of TAM you can realistically reach with your business model |
| **SOM** | Serviceable Obtainable Market | What you can actually capture in Year 1 given your resources |

> **Example:** If your TAM is $150B but you're targeting India with a $50K budget, SOM might be $500K — which is the *real* target.

The agent also returns:
- 📈 **Growth Rate %** — market CAGR
- 🏗️ **Market Maturity** — `emerging | growing | mature | declining`
- 🌐 **Country Breakdown** — per-country TAM with opportunity notes
- 🥊 **Competitor Intelligence** — real companies, funding stage, revenue estimate, key weakness, and threat level

---

### ⚠️ Risk Score — 10-Factor Weighted Assessment

The Risk Agent evaluates your idea across **10 weighted risk factors** (each scored 1–10, where 10 = lowest risk):

| # | Factor | Weight | Category |
|---|--------|--------|----------|
| 1 | Problem Validity | 10 | Market |
| 2 | Market Size / TAM-SAM-SOM | 10 | Market |
| 3 | Competitive Differentiation | 10 | Competition |
| 4 | Regulatory & Legal Risk | 8 | Legal |
| 5 | Technical Feasibility | 8 | Technical |
| 6 | Team Capability | 8 | Team |
| 7 | Financial Runway Viability | 8 | Financial |
| 8 | Go-To-Market Strategy | 6 | Market |
| 9 | Scalability Potential | 6 | Technical |
| 10 | Revenue Model Strength | 6 | Financial |

**Overall Risk Score** = Weighted average (0–100). Score interpretation:

```
🟢 70–100  →  Low Risk      ← Fundable, move fast
🟡 40–69   →  Medium Risk   ← Validate further
🔴 0–39    →  High Risk     ← Pivot required
```

---

### 💸 Burn Rate & Financial Model

The Burn Rate Agent generates a **fully geo-calibrated** financial model:

| Output | Description |
|--------|-------------|
| `monthly_burn` | Monthly cash outflow (adjusted for target market's salary rates) |
| `runway_months` | How long your budget lasts at current burn |
| `break_even_estimate` | Estimated months to profitability |
| `allocations` | Budget breakdown by category (Engineering, Marketing, Ops, Legal, Buffer) |
| `rationale` | 1-2 sentence explanation of allocation logic |

> 💡 **Geo-aware:** An engineer in India costs $800–$2,500/month; in the USA $6,000–$15,000/month. The agent automatically adjusts burn rates based on your selected target markets.

---

### ⚙️ Feasibility Analysis

The Feasibility Agent outputs:

| Metric | Description |
|--------|-------------|
| `feasibility_score` | 0–100 score on technical buildability |
| `recommended_stack` | Suggested tech stack (e.g., `["Node.js", "React Native"]`) |
| `development_timeline_months` | Estimated months to MVP |
| `estimated_cost_usd` | Estimated total build cost in USD |

---

### 🎤 Pitch Coach Score

The Pitch Coach Agent generates a full investor pitch calibrated to your stage:

| Stage | Pitch Target |
|-------|-------------|
| 🎓 Student / First-time | Hackathons, university grants, accelerators (YC, Antler) — Ask: $10K–$100K |
| 🚀 Early Startup (pre-seed) | Pre-seed angels, micro-VCs — Ask: $50K–$500K |

**Outputs:**
- `pitch_score` — 0–100 overall pitch quality
- `elevator_pitch` — 2-sentence fundable pitch
- `top_strengths` — What investors will love
- `top_weaknesses` — What will get challenged in Q&A

---

### 🗓️ 90-Day Roadmap

The 90-Day Roadmap Agent generates a week-by-week execution plan across **4 phases**:

```
Weeks 1–3   → Phase 1: Foundation  (Validate, research, define)
Weeks 4–7   → Phase 2: Build       (Engineering, design, infrastructure)
Weeks 8–10  → Phase 3: Validate    (Beta users, feedback loops, iterate)
Weeks 11–13 → Phase 4: Launch      (GTM, PR, first paying customer)
```

Each week contains specific tasks, success metrics, and an owner role.

---

## 🧩 Agent Roster (Full List)

| # | Agent | Type | LLM Provider | Description |
|---|-------|------|-------------|-------------|
| 1 | 🔍 Research Agent | Core | Groq + Web Search | Searches real web for market, competitor & regulatory data |
| 2 | 📊 Market Analysis Agent | Core | Groq | TAM/SAM/SOM, competitors, country breakdown |
| 3 | ⚙️ Feasibility Analyst | Core | Groq | Tech stack, timeline, build cost estimation |
| 4 | ⚠️ Risk Agent | Core | Groq + Web Search | 10-factor weighted risk scoring |
| 5 | 🧬 Synthesizer Agent | Core | Gemini Flash | Combines all core outputs into an overall venture score |
| 6 | 🎤 Pitch Coach | On-Demand | Groq | Investor pitch, score, strengths/weaknesses |
| 7 | 💰 Investment Planner | On-Demand | Groq | Funding stage, valuation, investor type |
| 8 | 👥 Team Recommender | On-Demand | Groq | Roles, seniority, hiring roadmap |
| 9 | 🔥 Burn Rate Agent | On-Demand | Groq | Runway, monthly burn, budget allocation |
| 10 | 🚀 MVP Planner | On-Demand | Groq | 3-month feature roadmap |
| 11 | 📅 90-Day Roadmap | On-Demand | Groq | Week-by-week execution plan |
| 12 | 💬 Followup Agent | On-Demand | Groq | Contextual Q&A about your venture analysis |

---

## 🏗️ Architecture

![Tech Stack](https://raw.githubusercontent.com/Rikshiyash/VentureOS/main/public/readme_techstack.png)

```
┌──────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                     │
│         Next.js 16 · TypeScript · Zustand Store          │
│    SSE Streaming UI  ·  Framer Motion  ·  Recharts       │
└────────────────────────┬─────────────────────────────────┘
                         │  /api/* (reverse proxy)
                         ▼
┌──────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI)                      │
│               Python 3.11+  ·  Uvicorn                  │
│                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  /analyze   │  │  /reports    │  │  /followup     │  │
│  │  /stream    │  │  /upload     │  │  /session      │  │
│  └──────┬──────┘  └──────────────┘  └────────────────┘  │
│         │                                                │
│  ┌──────▼──────────────────────────────────────────┐    │
│  │              Agent Orchestrator (DAG)            │    │
│  │   Research → [Market + Feasibility] → Risk →    │    │
│  │   Synthesizer  +  On-Demand Agents              │    │
│  └──────┬──────────────────────────────────────────┘    │
│         │                                                │
│  ┌──────▼──────┐  ┌────────────┐   ┌────────────────┐   │
│  │  Groq API   │  │ Gemini API │   │  Serper Web    │   │
│  │ LLaMA 3.3   │  │  Flash 2.0 │   │  Search API    │   │
│  └─────────────┘  └────────────┘   └────────────────┘   │
└────────────────────────┬─────────────────────────────────┘
                         │
        ┌────────────────┴──────────────────┐
        ▼                                   ▼
┌───────────────┐                  ┌──────────────────┐
│  Redis        │                  │  MongoDB Atlas   │
│  (Sessions)   │                  │  (Analysis &     │
│  TTL: 1 hour  │                  │   Risk History)  │
└───────────────┘                  └──────────────────┘
```

### Key Design Decisions

- **SSE Streaming** — Results stream to the client as each agent completes, no polling needed
- **DAG Execution** — Agents run in dependency-ordered batches to maximize parallelism and context sharing
- **Dual LLM** — Groq (ultra-fast, free tier) as primary; Gemini Flash as fallback for quality/synthesis
- **Geo-aware Analysis** — All market, financial, and regulatory outputs are calibrated to selected target countries
- **Stage-aware Guardrails** — Outputs are dramatically different for a student vs. a funded startup

---

## 🚀 Getting Started

### Prerequisites

```
Node.js 18+
Python 3.11+
Redis (included in redis_win/ for Windows)
```

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/VentureOS.git
cd VentureOS
```

### 2. Set Up the Backend

```bash
cd ventureOS-backend
python -m venv .venv

# Windows
.\.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in `ventureOS-backend/`:

```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
SERPER_API_KEY=your_serper_api_key
REDIS_URL=redis://localhost:6379
MONGODB_URL=mongodb+srv://your-connection-string
```

### 3. Start Redis (Windows)

```bash
cd redis_win
.\redis-server.exe
```

### 4. Start the Backend

```bash
cd ventureOS-backend
uvicorn main:app --reload --port 8000
```

### 5. Start the Frontend

```bash
npm install
npm run dev
```

### 6. Open the App

```
http://localhost:3000
```

---

## 🧪 API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analyze/stream` | POST | Run core agent pipeline (SSE stream) |
| `/api/analyze/on-demand` | POST | Run a single agent on demand |
| `/api/analyze/{session_id}` | GET | Retrieve a past analysis session |
| `/api/analyze/risk/history` | GET | Risk score history for an idea |
| `/api/analyze/risk/benchmarks` | GET | Cross-idea risk benchmarks |
| `/api/reports/pitch-deck` | POST | Generate PPTX pitch deck |
| `/api/followup` | POST | Contextual Q&A chat about your venture |
| `/api/upload` | POST | Upload a PDF/PPTX for AI analysis |
| `/health` | GET | Server health check |

---

## 📦 Project Structure

```
VentureOS/
├── app/                        # Next.js 16 App Router
│   ├── dashboard/              # Main dashboard pages
│   │   ├── page.tsx            # Overview + analysis form
│   │   ├── market/             # Market analysis deep-dive
│   │   ├── risk/               # Risk scoring dashboard
│   │   ├── budget/             # Burn rate & team planning
│   │   ├── pitch/              # Pitch Coach + deck export
│   │   └── reports/            # Full venture report
│   └── layout.tsx
├── components/
│   ├── dashboard/              # Dashboard UI components
│   └── landing/                # Landing page sections
├── store/ventureStore.ts       # Zustand global state
├── hooks/useAgentStream.ts     # SSE streaming hook
├── ventureOS-backend/
│   ├── agents/                 # All 12 AI agents
│   ├── routers/                # FastAPI route handlers
│   ├── services/               # Gemini, Redis, MongoDB, Serper
│   ├── schemas/                # Pydantic request/response models
│   └── main.py                 # FastAPI application entry
└── redis_win/                  # Portable Redis for Windows
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ | Groq API key (LLaMA 3.3 70B) |
| `GEMINI_API_KEY` | ⚡ | Google Gemini API key (fallback + Synthesizer) |
| `SERPER_API_KEY` | ✅ | Serper.dev API key for real-time web search |
| `REDIS_URL` | ✅ | Redis connection URL |
| `MONGODB_URL` | ✅ | MongoDB Atlas connection string |
| `MAX_CONCURRENT_AGENTS` | ❌ | Max parallel agents (default: 10) |
| `SESSION_TTL_SECONDS` | ❌ | Session expiry (default: 3600) |

---

## 👨‍💼 Built For

| 🎓 Students | 🚀 Early Founders | 💼 Accelerators |
|-------------|-------------------|-----------------|
| First-time builders validating their idea before building | Pre-seed founders preparing for investor conversations | Programs that need structured analysis for cohort companies |

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

<div align="center">

**Built with ❤️ by the VentureOS Team**

*From idea to fundable venture — in minutes.*

</div>
