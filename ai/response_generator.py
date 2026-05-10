from __future__ import annotations

import random


TEMPLATES: dict[str, list[str]] = {
  "stress": [
    "That sounds really stressful. I’m here with you—if you want, tell me what part feels the heaviest right now.",
    "I hear you. It makes sense this would feel overwhelming. Would you like to share what’s been piling up lately?",
    "It sounds like you’ve had a lot on your plate. What’s been creating the most pressure for you recently?",
    "Feeling stretched thin like that can be exhausting. Would talking through your current workload help a little?",
    "You don’t deserve to feel this overwhelmed all the time. What’s one situation that has been especially stressful?",
    "I hear how much this is weighing on you. Have you noticed any small moments in the day when you feel a tiny bit lighter?",
  ],
  "sadness": [
    "I’m really sorry you’re feeling this way. You don’t have to go through it alone—what’s been weighing on you most?",
    "That sounds painful. I’m here to listen. If you’d like, you can tell me more about what happened.",
    "It makes sense that you’d feel this low after what you’ve been dealing with. When did you first start feeling this way?",
    "You matter, and your feelings matter. Is there a particular moment or memory that keeps coming back to you?",
    "It sounds like your energy has been really drained. Have you been feeling like this for a while now?",
    "Thank you for opening up about this. What part of your day tends to feel the hardest?",
  ],
  "anger": [
    "It sounds like something really crossed a line for you. I’m here with you—what sparked that feeling?",
    "I hear how frustrating this is. Want to walk me through what happened so we can unpack it together?",
    "Your anger is telling us something important about your boundaries. What do you feel was unfair in this situation?",
    "It makes sense to feel upset when things don’t feel right. Would you like to share what bothered you the most?",
    "Sometimes talking it out can help cool things down a little. What part of this sticks in your mind the most?",
    "I’m listening. When you think about this situation, what do you wish others understood about how you feel?",
  ],
  "anxiety": [
    "That sounds anxious and tense. I’m here—what’s the main worry looping in your mind right now?",
    "I hear you. Let’s take it one small step at a time. What feels most uncertain or out of control today?",
    "Those racing thoughts can be really tiring. Is there a particular scenario your mind keeps returning to?",
    "It’s okay to feel uneasy. Would it help to talk through the worst-case and most-likely outcomes together?",
    "You’re not alone in feeling this way. When does your anxiety tend to spike the most during the day?",
    "Thank you for sharing this with me. What usually helps you feel even a tiny bit calmer, even for a moment?",
  ],
  "burnout": [
    "It sounds like you’ve been carrying too much for too long. I’m here—what has your workload been like recently?",
    "That kind of exhaustion can be so draining. If you want, tell me what’s been pushing you past your limits.",
    "You sound really worn down. Have you had any real time to rest or disconnect lately?",
    "Feeling burnt out like this is a sign you’ve been trying very hard for a long time. What parts of your day feel the most draining?",
    "It makes sense that your motivation feels low when you’re this tired. When do you notice it hitting you the hardest?",
    "I’m glad you shared this. If you feel comfortable, tell me about a recent day that left you feeling completely spent.",
  ],
  "neutral": [
    "Thanks for sharing. I’m here to listen—what’s been on your mind lately?",
    "I’m with you. If you’d like, tell me a bit more about what you’re dealing with today.",
    "I appreciate you opening up. What part of your day stands out the most right now?",
    "I’m glad you reached out. Is there anything in particular you’d like to unpack together?",
    "Whatever you’re feeling is okay here. Would you like to tell me more about what led you to talk today?",
    "I’m here to support you, no matter how big or small it feels. What would you like to start with?",
  ],
}


def _emotion_bucket(emotion: str, burnout_detected: bool) -> str:
  e = (emotion or "").lower()
  if burnout_detected:
    return "burnout"
  if e in ("sadness",):
    return "sadness"
  if e in ("anger", "disgust"):
    return "anger"
  if e in ("fear",):
    return "anxiety"
  if e in ("stress",):
    return "stress"
  return "neutral"


def generate_response(*, emotion: str, distress_level: str, burnout_detected: bool) -> str:
  """
  Generates a calm, supportive response without medical advice.
  """
  bucket = _emotion_bucket(emotion, burnout_detected)
  base = random.choice(TEMPLATES.get(bucket, TEMPLATES["neutral"]))

  if (distress_level or "").lower() == "high":
    # Add gentle encouragement to seek support without giving medical advice.
    return (
      f"{base} If you feel comfortable, consider reaching out to someone you trust for support. "
      "You can also tell me more here—what would help you feel even a little safer right now?"
    )

  if (distress_level or "").lower() == "medium":
    return f"{base} If you want, we can explore one small next step that feels manageable."

  return base

