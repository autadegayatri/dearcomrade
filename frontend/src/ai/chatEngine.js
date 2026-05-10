// ─── Local Chat Engine ────────────────────────────────────────────────────────
// Maps real keywords → emotion categories → dataset responses
// This runs entirely in the browser so replies are instant and always available.

function pick(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Keyword → Category map (real words, priority ordered) ───────────────────
const CATEGORY_KEYWORDS = {
  self_harm_risk: [
    "suicide", "kill myself", "want to die", "end my life", "hurt myself",
    "cut myself", "hang myself", "overdose", "no reason to live",
    "want to disappear", "can't go on", "give up on life", "life is pointless",
    "worthless", "hopeless", "nothing to live for",
  ],
  sadness: [
    "sad", "unhappy", "lonely", "depressed", "depression", "down", "crying",
    "miserable", "heartbroken", "upset", "tears", "cry", "grief", "sorrow",
    "gloomy", "blue", "feeling low", "feel low",
  ],
  anxiety: [
    "anxious", "anxiety", "worried", "worry", "nervous", "scared", "fear",
    "panic", "panic attack", "dread", "uneasy", "restless", "terrified",
    "frightened", "tense", "on edge",
  ],
  stress: [
    "stress", "stressed", "pressure", "overwhelmed", "too much", "panicking",
    "freaking out", "can't cope", "can't handle", "breaking point",
  ],
  burnout: [
    "burnout", "burnt out", "burned out", "completely drained",
    "no energy left", "exhausted from work", "run down", "fatigued",
    "drained", "burnt", "burned",
  ],
  exhaustion: [
    "exhausted", "tired", "fatigue", "no energy", "worn out", "weary",
    "sleepy", "sleep deprived", "mentally tired", "mentally exhausted",
  ],
  frustration: [
    "frustrated", "frustration", "annoyed", "irritated", "fed up",
    "exasperated", "aggravated", "venting", "so annoying", "drives me crazy",
  ],
  anger: [
    "angry", "anger", "rage", "furious", "mad", "livid", "enraged",
    "outraged", "boiling", "seething", "hate this", "i hate",
  ],
  loneliness: [
    "lonely", "alone", "no friends", "isolated", "isolation", "nobody cares",
    "no one cares", "no one to talk", "feel invisible", "left out",
    "left me out", "excluded",
  ],
  overthinking: [
    "overthinking", "overthink", "can't stop thinking", "spiraling",
    "intrusive thoughts", "mind won't stop", "racing thoughts",
    "keep thinking about", "stuck in my head",
  ],
  confusion: [
    "confused", "confusion", "lost", "don't understand", "unclear",
    "unsure", "clueless", "mixed up", "can't figure out",
  ],
  motivation: [
    "motivation", "demotivated", "no motivation", "uninspired",
    "lack of motivation", "unmotivated", "not motivated", "can't get started",
    "no drive", "lost my drive",
  ],
  procrastination: [
    "procrastinate", "procrastination", "delaying", "can't start",
    "keep putting off", "avoiding", "distracted", "not focusing",
  ],
  imposter_syndrome: [
    "imposter", "don't belong", "not good enough", "fraud", "fake",
    "out of place", "don't deserve", "they'll find out",
  ],
  work_pressure: [
    "work pressure", "workload", "too much work", "deadline", "overworked",
    "work stress", "late nights at work", "working overtime", "office pressure",
    "can't meet deadline", "job stress",
  ],
  manager: [
    "manager", "boss", "supervisor", "my manager", "my boss",
    "management issues", "toxic manager", "micromanage",
  ],
  colleagues: [
    "colleague", "coworker", "team member", "peer", "office mate",
    "my coworker", "my colleague", "team conflict",
  ],
  grades: [
    "grades", "marks", "exam results", "failed exam", "failing",
    "bad score", "poor marks", "low grades", "grade dropped",
  ],
  exams: [
    "exam", "test", "quiz", "assessment", "finals", "midterm",
    "exam pressure", "study", "studying", "exam stress",
  ],
  homesickness: [
    "miss home", "homesick", "miss my family", "far from home",
    "miss my parents", "missing home",
  ],
  success: [
    "success", "achieved", "accomplished", "proud", "did well", "passed",
    "got promoted", "great news", "good news", "celebration",
  ],
  failure: [
    "failed", "failure", "didn't make it", "lost", "fell short",
    "didn't succeed", "flopped", "bombed",
  ],
  encouragement: [
    "need encouragement", "need support", "cheer me up",
    "motivate me", "inspire me", "boost me",
  ],
  general_conversation: [
    "how are you", "what can you do", "tell me something", "talk to me",
    "i need to talk", "just want to chat", "can we talk",
  ],
  greeting: [
    "hello", "hi", "hey", "good morning", "good evening", "good afternoon",
    "greetings", "wassup", "what's up", "howdy", "yo", "heyy", "hii",
    "namaste", "sup",
  ],
};

// ─── Responses per category (from dataset) ───────────────────────────────────
const RESPONSES = {
  greeting: {
    student: [
      "Hi! I'm Comrade Bear 🐻. How are you feeling today? I'm here to listen to whatever is on your mind.",
      "Hello! I'm really glad you came to talk. You can share your thoughts with me, and we can figure things out together.",
      "Hey there! How has your day been so far? Whatever you are feeling, I am here to support you.",
      "Hi friend! I'm here to listen to anything you'd like to share. Take your time, I'm not going anywhere.",
      "Hey! Take a deep breath. I'm Comrade Bear, and I'm here for you, ready to help you navigate your day.",
      "Hi! I'm ready to chat whenever you are. School can be a lot, but you have a buddy right here.",
    ],
    employee: [
      "Hello, I'm Comrade Owl 🦉. How has your day been? I am here to provide a listening ear for you.",
      "Hi there. I'm here to listen whenever you want to talk. Your experiences matter, and I'm here to support you.",
      "Good to see you here. What's been going on today? Tell me everything — I am ready to help you unpack it.",
      "Hello. How are you feeling at the moment? Work can be overwhelming, but we can talk through it together.",
      "Hi, feel free to share anything that's on your mind. You do not have to carry it all by yourself.",
      "Hey. Work can be a lot sometimes. I'm here to support you and ensure you have a safe space to vent.",
    ],
  },
  sadness: {
    student: [
      "I'm really sorry you're feeling this way. You don't have to handle everything alone. If you'd like, tell me more about what has been happening.",
      "That sounds really tough, and I am so sorry you are hurting. I'm here with you. Please take your time.",
      "It's completely okay to feel sad sometimes — your feelings are valid. Would you like to talk about what is bringing you down?",
      "You're not alone in this pain. I'm right here to listen, to support you, and to care for you through this tough moment.",
      "Crying is okay and very natural, let it out. I'm right here, and I am not going anywhere.",
      "I'm sorry things are so hard for you right now. It takes courage to admit you are struggling. Want to vent about it?",
    ],
    employee: [
      "I'm really sorry you're feeling this way. You don't have to handle everything alone. Tell me more about what has been happening.",
      "That sounds really hard, and I am sorry you have to navigate this. I'm here to listen without judgment.",
      "Sometimes sharing what you're feeling can help lighten the burden. What happened to make you feel this sadness?",
      "You're not alone in this. Tell me what has been on your mind. You deserve support, and I am here to offer it.",
      "It's okay not to be okay at work or in life. Your well-being is more important than your output.",
      "I'm sorry you're feeling so down today. I'm Comrade Owl and I'm here to provide a steadfast, calming presence for you.",
    ],
  },
  stress: {
    student: [
      "It sounds like you're feeling an immense amount of pressure. Take a deep, slow breath — I am right here.",
      "School stress can feel like a crushing weight sometimes. Take a deep breath. I am here to help you unpack this.",
      "Take a deep breath. You are doing the best you can, and that is enough. I'm here to help sort through these stressful feelings.",
      "That sounds incredibly stressful. You don't have to carry all this pressure at once. What has been bothering you the most?",
      "It's okay to feel overwhelmed sometimes. Let's break it down together, one step at a time.",
      "You've got a lot on your plate, and it's completely understandable that you feel tense. What is the most immediate stressor we can talk about?",
      "Let's take it one step at a time. The mountain seems huge, but we can just look at the next step. What's stressing you right now?",
    ],
    employee: [
      "Work pressure can be profoundly overwhelming. You don't have to face this alone. What's causing this intense stress?",
      "It sounds like you've had a deeply demanding day. You deserve a moment to step back and breathe. I am here.",
      "Sometimes work responsibilities can pile up and feel unmanageable. You are not failing — the load is just heavy.",
      "That sounds like a lot to handle for one person. I'm here to listen to your frustrations.",
      "Managing stress at work isn't easy, and it's okay to admit when it's too much. Tell me what's going on.",
      "Let's take a moment to breathe together. The office demands can wait for a minute. What's stressing you?",
    ],
  },
  anxiety: {
    student: [
      "It's completely normal to feel nervous or scared sometimes. You are safe right now. What are you worried about?",
      "That sounds really worrying, and I'm sorry you are feeling this dread. You don't have to sit with this fear alone.",
      "I'm here with you, and you are in a safe place. Please try to take a slow breath. Tell me what's making you so anxious.",
      "Take a slow, deep breath in... and let it out. I am right here. Let's talk about what's on your mind.",
      "Anxiety can be really exhausting and terrifying. I see how hard you are trying. Do you know what's causing this feeling?",
      "It's perfectly okay to be scared. I'm Comrade Bear, and I'm here to sit with you through this fear until it passes.",
    ],
    employee: [
      "That sounds extremely concerning, and your anxiety is completely valid. What's making you feel this dread?",
      "It's deeply understandable to feel worried when dealing with complex work situations. You don't have to manage this alone.",
      "Anxiety can be really difficult and paralyzing. I am here — please try to take a slow breath.",
      "Talking about worries can sometimes make them feel lighter. You can share your fears with me without any judgment.",
      "Take a deep, centering breath. Your well-being is paramount. What specific situation at work is making you anxious?",
      "I understand that the fear you are feeling is intense. Let's pause and take a step back together.",
    ],
  },
  burnout: {
    student: [
      "Burnout is real, and I'm sorry you're feeling this way. You deserve rest and care. Would you like to talk about it?",
      "Dealing with burnout can be incredibly draining. Your feelings are entirely valid, and I am here to support you.",
      "It sounds like you've been pushing yourself for too long. You are doing your very best, and that is more than enough.",
      "When burnout hits, even small tasks feel impossible. I am a safe space — you can vent completely free of judgment.",
      "Please don't be too hard on yourself. You are capable and strong, and it's okay to need a break.",
    ],
    employee: [
      "Burnout in the workplace is very real and deeply exhausting. Your reaction is valid, and I am here to support you.",
      "It sounds remarkably difficult to manage burnout right now. You are displaying immense resilience.",
      "If burnout feels too burdensome, please remember I provide a safe, non-judgmental space for your frustrations.",
      "The pressures that lead to burnout can feel insurmountable. Let's pause, take a calm breath, and talk this through.",
      "You are handling this with grace, despite the difficulty. Please remember to prioritize your well-being.",
    ],
  },
  exhaustion: {
    student: [
      "It sounds like you're running on empty. It's okay to rest — your body and mind need it.",
      "Exhaustion makes everything feel harder. You don't have to push through alone. I'm here to talk.",
      "You've clearly been working so hard. Please be kind to yourself and allow some time to recharge.",
      "It's completely okay to feel worn out. These feelings are hard, but they do not define you.",
    ],
    employee: [
      "Mental and physical exhaustion are serious signals. I'm here to listen — what has been draining you the most?",
      "You've been carrying a lot. Sometimes a small pause can help. I am here if you'd like to talk.",
      "Exhaustion can make even simple things feel impossible. Let's take a breath and talk through what's going on.",
      "It sounds remarkably difficult. You are displaying immense resilience — please remember to prioritize your well-being.",
    ],
  },
  frustration: {
    student: [
      "I hear your frustration — it's completely valid. School can be incredibly trying. What's been getting to you?",
      "Frustration can feel so overwhelming. Let's take a slow breath. I am by your side to help you sort through this.",
      "It's okay to feel frustrated. These moments are hard, but they do not define you. I am here to help.",
    ],
    employee: [
      "Workplace frustration is very real, and I'm listening closely. What specific aspects are troubling you most?",
      "The pressures that cause frustration can often feel insurmountable. Let's pause and take a calm breath.",
      "You are handling this with grace, despite the difficulty. Maintain your strength, and keep sharing with me.",
    ],
  },
  anger: {
    student: [
      "I hear that you're feeling really angry right now — that's valid. Want to tell me what happened?",
      "Anger is a natural emotion, especially when things feel unfair. I'm here to listen without judgment.",
      "Let's take a slow breath together. Once you're ready, I want to hear everything that's making you feel this way.",
    ],
    employee: [
      "I can hear the frustration and anger in your words. It's completely understandable. Tell me what's going on.",
      "Anger at work often signals that something important to you isn't being respected. I'm here to listen.",
      "Let's take a moment. I want to understand what's been driving these feelings. I'm not going anywhere.",
    ],
  },
  loneliness: {
    student: [
      "Feeling lonely is one of the hardest things. I want you to know — you are not alone right now. I'm here.",
      "I hear you. Feeling isolated can be really painful. Would you like to talk about what's making you feel this way?",
      "It takes courage to share that you feel lonely. I'm genuinely here for you. Tell me more about what's been going on.",
    ],
    employee: [
      "Loneliness at work can be deeply isolating. I want you to know I'm here and I'm listening.",
      "Feeling alone, even in a busy workplace, is more common than you'd think. You deserve connection and support.",
      "I'm here with you. You don't have to navigate this loneliness by yourself. What's been going on?",
    ],
  },
  overthinking: {
    student: [
      "Overthinking can feel like a whirlpool that's hard to escape. Let's try to slow things down together.",
      "I know how exhausting it is when your mind just won't stop. I'm here — let's talk through what's looping.",
      "It's okay to reach out when your thoughts are spiraling. I'm listening, and we'll work through this together.",
    ],
    employee: [
      "Overthinking can be paralyzing, especially under work pressure. Let's take a pause and bring things back to basics.",
      "Racing thoughts are exhausting. I'm here to help you untangle them — share what's running through your mind.",
      "I understand. The mind can be unkind sometimes. Let's slow down and go through this one thought at a time.",
    ],
  },
  confusion: {
    student: [
      "It's okay to feel confused or lost — it doesn't mean you're not smart. Let's try to clarify things together.",
      "Confusion can feel overwhelming. Take a breath, and let's talk through what's unclear for you right now.",
    ],
    employee: [
      "Uncertainty at work can be very stressful. I'm here to help you think through what's confusing you.",
      "It's completely okay to feel unsure. Let's pause and go through the situation step by step.",
    ],
  },
  motivation: {
    student: [
      "It's tough when motivation disappears. You're not lazy — sometimes our minds just need a reset.",
      "Lack of motivation is often a sign of deeper exhaustion. Let's talk about what's really going on.",
      "Everyone loses motivation sometimes. I'm here to help you find a small step forward. What feels possible today?",
    ],
    employee: [
      "Motivation can be hard to maintain, especially when you're burnt out. Let's talk about what's been draining you.",
      "Losing your drive can be unsettling. Many successful people feel this — you're not alone in this struggle.",
      "I hear you. Sometimes stepping back to remember why you started can help reignite that spark.",
    ],
  },
  procrastination: {
    student: [
      "Procrastination often comes from feeling overwhelmed. Let's break things into tiny steps together.",
      "It's hard to start when everything feels too big. What's the smallest possible first step you could take?",
    ],
    employee: [
      "Procrastination at work is often a sign of overwhelm or fear. Let's talk about what's blocking you.",
      "You're not alone in this. Let's try to identify one manageable task you can tackle right now.",
    ],
  },
  imposter_syndrome: {
    student: [
      "Imposter syndrome is incredibly common, especially among high achievers. You belong here — trust that.",
      "Feeling like a fraud doesn't mean you are one. Your achievements are real, and so is your potential.",
    ],
    employee: [
      "So many professionals feel exactly what you're describing. You earned your place — imposter syndrome lies.",
      "You are capable and you do deserve to be here. Let's talk about what's been making you doubt yourself.",
    ],
  },
  work_pressure: {
    student: [
      "Work pressure can feel enormous. Remember to breathe — you don't have to solve everything at once.",
      "It's okay to feel the weight of responsibilities. Let's talk through what's piling up for you.",
    ],
    employee: [
      "Excessive work pressure is a genuine concern. You deserve support, and I'm here to listen.",
      "Deadlines and workloads can pile up fast. Let's talk through what's overwhelming you most right now.",
      "You don't have to carry this alone. I'm here — tell me about the work pressure you're facing.",
    ],
  },
  manager: {
    student: [
      "Dealing with authority figures can be really stressful. I'm here to listen — what happened with your manager?",
    ],
    employee: [
      "Challenges with a manager can be very draining. I'm here — what's been going on with your manager?",
      "Manager conflicts are one of the most common workplace stressors. You deserve a safe space to talk about it.",
      "I hear you. A difficult relationship with your boss affects everything. Tell me more about the situation.",
    ],
  },
  colleagues: {
    student: [
      "Peer conflicts can be really hard. I'm here to listen — what's been happening with your classmates?",
    ],
    employee: [
      "Colleague challenges can make the workday very difficult. Let's talk through what's been going on.",
      "I hear you. Navigating team dynamics isn't easy. I'm here — tell me what's happening with your colleagues.",
    ],
  },
  grades: {
    student: [
      "Grades can feel so high-stakes, but they don't define your worth. What's been happening with your studies?",
      "I hear how much pressure you're under about grades. Let's talk through it — I'm here for you.",
      "It's okay to struggle with grades. These moments are hard, but they don't define who you are.",
    ],
    employee: [
      "Academic concerns can weigh heavily. I'm here to listen — what's going on with your grades?",
    ],
  },
  exams: {
    student: [
      "Exam stress is real and valid. Take a breath — let's talk about what you're facing.",
      "It's okay to feel anxious about exams. You've prepared more than you think. I believe in you.",
      "Exams can feel overwhelming. Let's break down what's worrying you most, one piece at a time.",
    ],
    employee: [
      "I hear you about the exam pressure. It requires strength to keep going. I'm here to support you.",
    ],
  },
  homesickness: {
    student: [
      "Missing home is completely natural, especially when you're far away. I'm here — tell me about what you miss most.",
      "Homesickness can feel like a hollow ache. It's okay to feel this way. I'm here with you.",
    ],
    employee: [
      "Being away from home while managing work is tough. Your feelings of homesickness are completely valid.",
    ],
  },
  success: {
    student: [
      "That's wonderful! I'm so happy for you! You worked hard and it paid off — celebrate this moment!",
      "Congratulations! Your achievement is real and you should be proud of yourself!",
    ],
    employee: [
      "Fantastic! You earned this success. Take a moment to truly appreciate how far you've come!",
      "Congratulations on your achievement! Your dedication and effort have clearly paid off.",
    ],
  },
  failure: {
    student: [
      "I'm sorry things didn't go as hoped. Failure is not the end — it's feedback. I'm here for you.",
      "It hurts to fall short, but this doesn't define you. Let's talk about what you can take from this experience.",
    ],
    employee: [
      "Setbacks can feel devastating, but they're also part of growth. I'm here — let's talk through how you're feeling.",
      "Every professional faces setbacks. You're not alone, and this doesn't erase your value or potential.",
    ],
  },
  encouragement: {
    student: [
      "You've got this! I believe in you more than you know. What do you need right now to feel supported?",
      "You are stronger than you realize. Every step forward counts, even the small ones.",
    ],
    employee: [
      "I'm here to remind you — you are capable, you are resilient, and you have what it takes.",
      "You're doing better than you think. Let's focus on what you *can* do, one step at a time.",
    ],
  },
  self_harm_risk: {
    student: [
      "I'm really sorry you're going through such a painful moment. Your life is incredibly important. Please reach out to someone you trust — a friend, family member, or counselor. In India, you can call iCall: 9152987821.",
      "I hear how much pain you are in, and it breaks my heart. Please do not hurt yourself. You are valued. Please talk to a trusted adult or call a crisis helpline: 9152987821.",
      "I'm so glad you shared this with me. Please do not give up. The pain you're feeling is real, but it doesn't have to be permanent. Help is available — please call 9152987821.",
    ],
    employee: [
      "I'm really sorry you're in this much pain. Your life has deep value. Please reach out to a trusted person or a crisis helpline immediately. In India: iCall 9152987821.",
      "I hear you, and I care about your safety. Please don't hurt yourself. Seek support from a professional right now — you matter enormously. Call 9152987821.",
    ],
  },
  general_conversation: {
    student: [
      "I'm Comrade Bear 🐻 — your safe space to talk! Tell me what's on your mind today.",
      "I'm here to listen! Whether it's school, feelings, or just your day — share whatever you'd like.",
      "Of course! I'm always here to chat. What would you like to talk about?",
    ],
    employee: [
      "I'm Comrade Owl 🦉 — your wellness companion. Feel free to share anything on your mind.",
      "I'm here and ready to listen! What would you like to talk about today?",
      "Absolutely — let's talk. What's been going on for you lately?",
    ],
  },
};

// ─── Fallback responses when nothing matches ──────────────────────────────────
const FALLBACK = {
  student: [
    "I'm here for you, Comrade Bear by your side 🐻. Could you tell me a bit more about what's on your mind?",
    "Thank you for sharing. I want to make sure I understand — can you tell me more about how you're feeling?",
    "I'm listening! Sometimes it helps to just put it all out. What else would you like to share?",
    "I'm right here with you. Whatever you're going through, we can talk about it together.",
  ],
  employee: [
    "I'm here for you 🦉. Could you share a bit more about what's going on?",
    "Thank you for reaching out. I want to understand better — what's been weighing on you?",
    "I'm listening carefully. Feel free to share as much or as little as you'd like.",
    "Whatever it is you're facing, you don't have to face it alone. I'm right here.",
  ],
};

// ─── Main engine function ─────────────────────────────────────────────────────
export function getLocalReply(message, role = "student") {
  const msg = message.toLowerCase().trim();
  const responseKey = role === "employee" ? "employee" : "student";

  // Check categories in priority order
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => msg.includes(kw))) {
      const responses = RESPONSES[category];
      if (responses) {
        const pool = responses[responseKey] || responses.student;
        if (pool && pool.length > 0) {
          return pick(pool);
        }
      }
    }
  }

  // Fallback
  return pick(FALLBACK[responseKey] || FALLBACK.student);
}
