from __future__ import annotations

from enum import Enum
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .burnout_detector import detect_burnout, preprocess
from .llm_response import generate_llm_response
from .sms_sender import send_sms_alert

try:
  from .emotion import detect_emotion
  from .sentiment import analyze_sentiment
except Exception as e:
  print(f"Failed to load emotion/sentiment ML models ({e}). Mocking them for demo purposes.")
  def detect_emotion(text):
      return "neutral"
  def analyze_sentiment(text):
      return "neutral"



class DistressLevel(str, Enum):
  low = "low"
  medium = "medium"
  high = "high"


class ChatRequest(BaseModel):
  message: str = Field(..., min_length=1, max_length=4000)
  user_type: str = Field(default="employee")


class ChatResponse(BaseModel):
  sentiment: str
  emotion: str
  distress_level: DistressLevel
  bot_response: str
  alert: bool

class SMSAlertRequest(BaseModel):
  phone: str
  message: str


logger = logging.getLogger("dear_comrade_ai")
logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Dear Comrade AI", version="0.1.0")

# Hackathon-friendly CORS (lock down later)
app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)


def compute_distress(*, sentiment: str, emotion: str, burnout_detected: bool) -> tuple[DistressLevel, bool]:
  s = (sentiment or "").lower()
  e = (emotion or "").lower()

  high = s == "negative" and burnout_detected and e in ("sadness", "stress", "fear")
  if high:
    return (DistressLevel.high, True)

  medium = (s == "negative" and e in ("sadness", "stress", "fear", "anger")) or burnout_detected
  if medium:
    return (DistressLevel.medium, False)

  return (DistressLevel.low, False)


@app.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
  try:
    text = preprocess(payload.message)
    logger.info("User message: %s", text)

    sentiment = analyze_sentiment(text)
    emotion = detect_emotion(text)
    burnout = detect_burnout(text)

    logger.info("Sentiment: %s", sentiment)
    logger.info("Emotion: %s", emotion)
    logger.info("Burnout keywords: %s", burnout.matched_keywords)

    distress_level, alert = compute_distress(
      sentiment=sentiment,
      emotion=emotion,
      burnout_detected=burnout.burnout_detected,
    )

    try:
      reply = generate_llm_response(payload.message, payload.user_type)
    except Exception as e:
      logger.exception("LLM engine error:")
      reply = "I'm having a little trouble thinking of a reply right now."
    
    bot_response = reply

    logger.info("Distress level: %s", distress_level.value)
    logger.info("Alert flag: %s", alert)
    logger.info("Bot response: %s", bot_response)

    return ChatResponse(
      sentiment=sentiment,
      emotion=emotion,
      distress_level=distress_level,
      bot_response=bot_response,
      alert=alert,
    )
  except Exception:
    logger.exception("Error while handling /chat request")
    raise HTTPException(status_code=500, detail="Internal error in AI backend")

@app.post("/api/sms-alert")
def trigger_sms_alert(payload: SMSAlertRequest):
  """
  Triggers an emergency SMS alert via Twilio without blocking the chat loop.
  """
  success = send_sms_alert(payload.phone, payload.message)
  if success:
    return {"status": "success", "message": "SMS alert sent."}
  else:
    # We return 500 cleanly if the target endpoint triggers an internal issue
    # But mostly send_sms_alert swallows and logs exceptions smoothly
    raise HTTPException(status_code=500, detail="Failed to send SMS alert, check server logs.")

