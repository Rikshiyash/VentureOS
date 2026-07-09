import redis.asyncio as redis
import json
from typing import Optional, List, Dict
from config import settings

class RedisService:
    def __init__(self):
        self.client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=2.0, socket_connect_timeout=2.0)

    async def save_session(self, session_id: str, data: dict, ttl: int = settings.SESSION_TTL_SECONDS) -> None:
        await self.client.set(f"session:{session_id}", json.dumps(data), ex=ttl)

    async def get_session(self, session_id: str) -> Optional[dict]:
        data = await self.client.get(f"session:{session_id}")
        if data:
            return json.loads(data)
        return None

    async def append_message(self, session_id: str, role: str, content: str) -> None:
        message = {"role": role, "content": content}
        await self.client.rpush(f"history:{session_id}", json.dumps(message))
        await self.client.expire(f"history:{session_id}", settings.SESSION_TTL_SECONDS)

    async def get_history(self, session_id: str) -> List[Dict]:
        messages = await self.client.lrange(f"history:{session_id}", 0, -1)
        return [json.loads(m) for m in messages]

    async def close(self):
        await self.client.aclose()

redis_service = RedisService()
