from __future__ import annotations

from functools import lru_cache

from transformers import pipeline


MODEL_NAME = "distilbert-base-uncased-finetuned-sst-2-english"


@lru_cache(maxsize=1)
def _pipeline():
  return pipeline("sentiment-analysis", model=MODEL_NAME)


def analyze_sentiment(text: str) -> str:
  """
  Returns: "positive" | "negative"
  """
  result = _pipeline()(text, truncation=True)[0]
  label = (result.get("label") or "").upper()
  return "negative" if label == "NEGATIVE" else "positive"

