from __future__ import annotations

import re
from dataclasses import dataclass


BURNOUT_PATTERNS = [
  "exhausted",
  "burnt out",
  "burned out",
  "overworked",
  "can't focus",
  "cant focus",
  "tired of work",
  "hopeless",
  "overwhelmed",
]


def preprocess(text: str) -> str:
  text = (text or "").strip().lower()
  text = re.sub(r"\s+", " ", text)
  return text


@dataclass(frozen=True)
class BurnoutSignals:
  matched_keywords: list[str]
  burnout_detected: bool


def detect_burnout(text: str) -> BurnoutSignals:
  lower = preprocess(text)
  matched = [k for k in BURNOUT_PATTERNS if k in lower]
  return BurnoutSignals(matched_keywords=matched, burnout_detected=bool(matched))

