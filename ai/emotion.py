from __future__ import annotations

from functools import lru_cache

from transformers import pipeline


MODEL_NAME = "j-hartmann/emotion-english-distilroberta-base"


@lru_cache(maxsize=1)
def _pipeline():
  # This model is a multi-class text-classification model.
  return pipeline(
    "text-classification",
    model=MODEL_NAME,
    top_k=1,
  )


def detect_emotion(text: str) -> str:
  """
  Returns a lowercase emotion label, e.g.:
  "anger" | "disgust" | "fear" | "joy" | "neutral" | "sadness" | "surprise"
  """
  out = _pipeline()(text, truncation=True)
  # transformers may return list[list[dict]] depending on version
  best = out[0][0] if out and isinstance(out[0], list) else (out[0] if out else {})
  label = (best.get("label") or "neutral").strip().lower()
  return label or "neutral"

