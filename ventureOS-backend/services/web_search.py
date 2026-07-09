import httpx
from config import settings

class WebSearchService:
    BASE_URL = "https://google.serper.dev/search"

    async def search(self, query: str, num_results: int = 5) -> list[dict]:
        if not settings.SERPER_API_KEY:
            # Return placeholder when no API key provided
            return [{"title": "No search results (SERPER_API_KEY not set)", "snippet": "", "link": ""}]

        headers = {
            "X-API-KEY": settings.SERPER_API_KEY,
            "Content-Type": "application/json",
        }
        payload = {"q": query, "num": num_results}
        
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.post(self.BASE_URL, json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()
                results = []
                for item in data.get("organic", []):
                    results.append({
                        "title": item.get("title", ""),
                        "snippet": item.get("snippet", ""),
                        "link": item.get("link", ""),
                    })
                return results
            except Exception as e:
                print(f"Web search error: {e}")
                return []

web_search_service = WebSearchService()
