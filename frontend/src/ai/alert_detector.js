export function detectAlertLevel(message) {
  const msg = message.toLowerCase();

  // Red Alert Keywords (highest priority)
  const redKeywords = [
    "suicide", "kill myself", "want to die", "die", "end my life", 
    "self harm", "cut myself", "hang myself", "overdose", 
    "marna chahta hu", "jeena nahi hai", "i feel trapped", 
    "everything feels meaningless", "worthless", "hopeless", 
    "no hope", "i am completely stuck", "i am lost", 
    "i can't handle this anymore", "i give up", "life is pointless"
  ];

  // Yellow Alert Keywords
  const yellowKeywords = [
    "sad", "sadness", "unhappy", "upset", "down", "low", 
    "depressed", "depression", "lonely", "alone", "isolation", 
    "isolated", "no friends", "nobody cares", "no one cares", 
    "feeling empty", "feeling bad", "not okay", "not fine", 
    "mood off", "bad day", "bad week", "terrible day", "stressed", 
    "stress", "overwhelmed", "overthinking", "anxiety", "anxious", 
    "panic", "panic attack", "worried", "worry", "tension", 
    "tired", "exhausted", "mentally tired", "drained", "burnout", 
    "overworked", "pressure", "workload", "exam stress", "study pressure", 
    "job stress", "office stress", "bullied", "bullying", "teased", 
    "teasing", "mocked", "harassment", "insulted", "ignored", 
    "rejected", "left out", "unwanted", "hurt", "heartbroken", 
    "crying", "cry", "tears"
  ];

  // Green Alert Keywords
  const greenKeywords = [
    "hi", "hello", "hey", "heyy", "hii", "good morning", 
    "good afternoon", "good evening", "good night", "namaste", 
    "namaskar", "whats up", "what's up", "sup", "yo", 
    "how are you", "how are you doing", "kaise ho", "kya haal hai", 
    "kasa ahes", "kay chalu aahe", "start", "begin", "hi bot", 
    "hello chatbot", "hey buddy", "yo dude", "happy", 
    "feeling good", "good mood", "excited", "amazing", "awesome", 
    "great", "fantastic", "wonderful", "joyful", "proud", 
    "blessed", "motivated", "positive", "peaceful", "life is good", 
    "today was great", "today was awesome", "good news", "success", 
    "achieved", "achievement", "celebrate", "celebration", "winning", 
    "best day", "super happy", "very happy", "enjoying", "having fun"
  ];

  // Check Red first (highest priority)
  if (redKeywords.some(kw => msg.includes(kw))) {
    return "red";
  }

  // Check Yellow second
  if (yellowKeywords.some(kw => msg.includes(kw))) {
    return "yellow";
  }

  // Check Green last
  if (greenKeywords.some(kw => msg.includes(kw))) {
    return "green";
  }

  // Fallback to green if no match (standard default behavior)
  return "green";
}
