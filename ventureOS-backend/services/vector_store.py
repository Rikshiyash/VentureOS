import asyncio
import json
import os
import pickle
from typing import Optional

# ── Optional heavy dependencies ───────────────────────────────────────────────
# faiss and sentence_transformers have deep dependency chains that can conflict
# with the system Python environment. We make them optional so the server still
# starts and handles requests even if they are unavailable.

try:
    import faiss
    import numpy as np
    from sentence_transformers import SentenceTransformer
    _VECTOR_AVAILABLE = True
except Exception as _import_err:  # noqa: BLE001
    _VECTOR_AVAILABLE = False
    print(
        f"[WARN] VectorStore disabled — optional dependency unavailable: {_import_err}\n"
        "       Cache lookups will be skipped; all other features work normally."
    )

from config import settings


class VectorStore:
    def __init__(self):
        self._available = _VECTOR_AVAILABLE
        if not self._available:
            return

        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        self.dimension = 384  # all-MiniLM-L6-v2 output dim
        self.index = faiss.IndexFlatIP(self.dimension)  # Inner Product (cosine on normalised)
        self.metadata: list[dict] = []
        self._load()

    def _load(self):
        """Load existing index and metadata from disk if present."""
        if not self._available:
            return
        if os.path.exists(settings.FAISS_INDEX_PATH):
            try:
                self.index = faiss.read_index(settings.FAISS_INDEX_PATH)
                meta_path = settings.FAISS_INDEX_PATH.replace(".index", ".meta.pkl")
                if os.path.exists(meta_path):
                    with open(meta_path, "rb") as f:
                        self.metadata = pickle.load(f)
                print(f"Loaded FAISS index with {self.index.ntotal} vectors.")
            except Exception as e:
                print(f"Could not load FAISS index: {e}")

    def _save(self):
        """Persist index and metadata to disk."""
        if not self._available:
            return
        try:
            os.makedirs(os.path.dirname(settings.FAISS_INDEX_PATH), exist_ok=True)
            faiss.write_index(self.index, settings.FAISS_INDEX_PATH)
            meta_path = settings.FAISS_INDEX_PATH.replace(".index", ".meta.pkl")
            with open(meta_path, "wb") as f:
                pickle.dump(self.metadata, f)
        except Exception as e:
            print(f"Could not save FAISS index: {e}")

    def _embed(self, text: str):
        vec = self.model.encode([text], normalize_embeddings=True)
        return vec.astype(np.float32)

    async def add_idea(self, session_id: str, idea: str, result: dict) -> None:
        if not self._available:
            return
        loop = asyncio.get_event_loop()
        vec = await loop.run_in_executor(None, self._embed, idea)
        self.index.add(vec)
        self.metadata.append({"session_id": session_id, "idea": idea, "result": result})
        self._save()

    async def find_similar(self, idea: str, threshold: float = 0.85) -> Optional[dict]:
        if not self._available or self.index.ntotal == 0:
            return None
        loop = asyncio.get_event_loop()
        vec = await loop.run_in_executor(None, self._embed, idea)
        scores, indices = self.index.search(vec, k=1)
        if scores[0][0] >= threshold:
            return self.metadata[indices[0][0]]["result"]
        return None


vector_store = VectorStore()
