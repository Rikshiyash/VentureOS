import motor.motor_asyncio
from config import settings
from typing import Optional, List, Dict

class MongoService:
    def __init__(self):
        self.client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=2000)
        self.db = self.client.ventureos
        self.sessions = self.db.sessions
        self.analyses = self.db.analyses
        self.history = self.db.history
        self.risk_runs = self.db.risk_runs

    async def save_session(self, session_id: str, data: dict, ttl: int = settings.SESSION_TTL_SECONDS) -> None:
        # Store the session document; TTL can be managed via MongoDB index (needs setup separately)
        await self.sessions.update_one({"_id": session_id}, {"$set": data}, upsert=True)

    async def get_session(self, session_id: str) -> Optional[dict]:
        return await self.sessions.find_one({"_id": session_id})

    async def append_message(self, session_id: str, role: str, content: str) -> None:
        await self.history.update_one(
            {"_id": session_id},
            {"$push": {"messages": {"role": role, "content": content}}},
            upsert=True,
        )

    async def get_history(self, session_id: str) -> List[Dict]:
        doc = await self.history.find_one({"_id": session_id})
        return doc.get("messages", []) if doc else []

    async def save_analysis(self, session_id: str, idea: str, startup_type: str, budget: float, results: dict, team_size: Optional[int] = None, team_experience: Optional[float] = None) -> None:
        await self.analyses.update_one(
            {"_id": session_id},
            {"$set": {"idea": idea, "startup_type": startup_type, "budget": budget, "team_size": team_size, "team_experience": team_experience, "results": results}},
            upsert=True,
        )

    async def get_analysis(self, session_id: str) -> Optional[dict]:
        return await self.analyses.find_one({"_id": session_id})

    async def save_risk_run(self, idea: str, session_id: str, score: float, data: dict) -> None:
        import datetime
        doc = {
            "idea": idea,
            "session_id": session_id,
            "score": score,
            "data": data,
            "timestamp": datetime.datetime.utcnow()
        }
        await self.risk_runs.insert_one(doc)

    async def get_risk_history(self, idea: str) -> List[Dict]:
        cursor = self.risk_runs.find({"idea": idea}).sort("timestamp", 1)
        runs = await cursor.to_list(length=100)
        # Convert ObjectId to string for JSON serialization
        for run in runs:
            run["_id"] = str(run["_id"])
            run["timestamp"] = run["timestamp"].isoformat()
        return runs

    async def get_risk_benchmarks(self) -> Dict:
        # Example lightweight aggregation: average score across all runs
        pipeline = [
            {"$group": {"_id": None, "avg_score": {"$avg": "$score"}, "count": {"$sum": 1}}}
        ]
        result = await self.risk_runs.aggregate(pipeline).to_list(length=1)
        if result:
            return {"avg_score": result[0]["avg_score"], "total_analyzed": result[0]["count"]}
        return {"avg_score": 50, "total_analyzed": 0}

    async def close(self):
        self.client.close()

mongo_service = MongoService()
