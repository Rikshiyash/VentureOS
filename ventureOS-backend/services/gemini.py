from groq import Groq
from google import genai as genai_new
from google.genai import types as genai_types
import asyncio
import json
import re
import random
from config import settings


class GeminiService:
    """
    Drop-in replacement for the Gemini service — now powered by both Groq and Gemini.
    Model: llama-3.3-70b-versatile and gemini-1.5-flash.
    Requests are randomly distributed between available APIs to reduce token loss / rate limits.
    """

    def __init__(self):
        self.groq_client = Groq(api_key=settings.GROQ_API_KEY)
        self.groq_model = "llama-3.3-70b-versatile"
        
        self.gemini_available = bool(settings.GEMINI_API_KEY)
        if self.gemini_available:
            self.gemini_client = genai_new.Client(api_key=settings.GEMINI_API_KEY)
            self.gemini_model_name = "gemini-2.0-flash"

    async def generate_json(self, prompt: str, temperature: float = 0.3) -> dict:
        # Groq-first: always try Groq first, fall back to Gemini only if Groq fails
        if settings.GROQ_API_KEY:
            try:
                return await self._generate_with_groq(prompt, temperature)
            except Exception as e:
                print(f"[WARN] Groq failed: {e}. Trying Gemini...")
                if self.gemini_available:
                    return await self._generate_with_gemini(prompt, temperature)
                raise
        elif self.gemini_available:
            return await self._generate_with_gemini(prompt, temperature)
        else:
            raise RuntimeError("No LLM provider available (Groq and Gemini both unconfigured)")

    async def _generate_with_groq(self, prompt: str, temperature: float) -> dict:
        loop = asyncio.get_event_loop()
        max_retries = 2
        for attempt in range(max_retries):
            try:
                response = await asyncio.wait_for(
                    loop.run_in_executor(
                        None,
                        lambda: self.groq_client.chat.completions.create(
                            model=self.groq_model,
                            messages=[
                                {
                                    "role": "system",
                                    "content": (
                                        "You are a precise JSON generator. "
                                        "Always respond with valid JSON only — no markdown, no explanation, "
                                        "no code fences. Output must be parseable by json.loads()."
                                    ),
                                },
                                {"role": "user", "content": prompt},
                            ],
                            temperature=temperature,
                            max_tokens=4096,
                        ),
                    ),
                    timeout=60.0,
                )
                text = response.choices[0].message.content.strip()
                return self._parse_json(text, "Groq")
            except Exception as e:
                error_msg = str(e).lower()
                if "429" in error_msg or "rate limit" in error_msg:
                    if attempt < max_retries - 1:
                        wait_time = (attempt + 1) * 5  # wait 5s, then 10s
                        print(f"[WARN] Groq rate limit hit (429). Retrying in {wait_time}s... (Attempt {attempt+1}/{max_retries})")
                        await asyncio.sleep(wait_time)
                        continue
                raise
        
    async def _generate_with_gemini(self, prompt: str, temperature: float) -> dict:
        loop = asyncio.get_event_loop()
        
        system_prompt = (
            "You are a precise JSON generator. "
            "Always respond with valid JSON only — no markdown, no explanation, "
            "no code fences. Output must be parseable by json.loads().\n\n"
        )
        full_prompt = system_prompt + prompt
        
        try:
            response = await asyncio.wait_for(
                loop.run_in_executor(
                    None,
                    lambda: self.gemini_client.models.generate_content(
                        model=self.gemini_model_name,
                        contents=full_prompt,
                        config=genai_types.GenerateContentConfig(
                            temperature=temperature,
                            max_output_tokens=4096,
                        ),
                    )
                ),
                timeout=60.0,
            )
            text = response.text.strip()
            return self._parse_json(text, "Gemini")
        except Exception as e:
            print(f"[WARN] Failed to generate with Gemini: {e}")
            raise

    def _parse_json(self, text: str, provider: str) -> dict:
        # Strip markdown fences if model adds them anyway
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\n?", "", text).strip()
            text = re.sub(r"\n?```$", "", text).strip()

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            print(f"[WARN] Failed to decode JSON from {provider}. Raw: {text[:300]}")
            return {}

    async def generate_text(self, prompt: str, temperature: float = 0.7) -> str:
        # Groq-first: always try Groq first, fall back to Gemini only if Groq fails
        if settings.GROQ_API_KEY:
            try:
                return await self._generate_text_with_groq(prompt, temperature)
            except Exception as e:
                print(f"[WARN] Groq failed: {e}. Trying Gemini...")
                if self.gemini_available:
                    return await self._generate_text_with_gemini(prompt, temperature)
                raise
        elif self.gemini_available:
            return await self._generate_text_with_gemini(prompt, temperature)
        else:
            raise RuntimeError("No LLM provider available (Groq and Gemini both unconfigured)")
            
    async def _generate_text_with_groq(self, prompt: str, temperature: float) -> str:
        loop = asyncio.get_event_loop()
        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = await loop.run_in_executor(
                    None,
                    lambda: self.groq_client.chat.completions.create(
                        model=self.groq_model,
                        messages=[
                            {"role": "user", "content": prompt},
                        ],
                        temperature=temperature,
                        max_tokens=2048,
                    ),
                )
                return response.choices[0].message.content.strip()
            except Exception as e:
                error_msg = str(e).lower()
                if "429" in error_msg or "rate limit" in error_msg:
                    if attempt < max_retries - 1:
                        wait_time = (attempt + 1) * 5
                        print(f"[WARN] Groq rate limit hit (429). Retrying in {wait_time}s... (Attempt {attempt+1}/{max_retries})")
                        await asyncio.sleep(wait_time)
                        continue
                raise

    async def _generate_text_with_gemini(self, prompt: str, temperature: float) -> str:
        loop = asyncio.get_event_loop()
        
        try:
            response = await loop.run_in_executor(
                None,
                lambda: self.gemini_client.models.generate_content(
                    model=self.gemini_model_name,
                    contents=prompt,
                    config=genai_types.GenerateContentConfig(
                        temperature=temperature,
                        max_output_tokens=4096,
                    ),
                )
            )
            return response.text.strip()
        except Exception as e:
            print(f"[WARN] Failed to generate text with Gemini: {e}")
            raise


gemini_service = GeminiService()
