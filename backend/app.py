from flask import Flask, request, jsonify, session
from flask_cors import CORS
from transformers import pipeline
import requests, random, json, os, re

app = Flask(__name__)
app.secret_key = 'super-secret-key'

# ── CORS: allow React dev server (5173) to send cookies ──────────────────────
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

users = {}

SARVAM_API_KEY  = "sk_7gpnfksw_An7nDz5yXkw0fUZtunkVRxUI"
SARVAM_CHAT_URL = "https://api.sarvam.ai/v1/chat/completions"

LANGUAGE_MAP = {
    "hindi":"hi-IN","marathi":"mr-IN","tamil":"ta-IN","telugu":"te-IN",
    "bengali":"bn-IN","kannada":"kn-IN","gujarati":"gu-IN",
    "malayalam":"ml-IN","punjabi":"pa-IN","english":"en-IN",
}

try:
    with open('ai/chatbot_dataset.json', 'r', encoding='utf-8') as f:
        DATASET = json.load(f)
except FileNotFoundError:
    DATASET = {}

sentiment_analyzer = pipeline("sentiment-analysis")

HARASSMENT_KW = ["harass","bully","abuse","harassment","assault","threat","stalk"]
STRESS_KW     = ["stress","burnout","overwhelmed","tired","exhausted","anxious"]
WORKPLACE_KW  = ["manager","boss","work","job","office","project"]
SCHOOL_KW     = ["classmate","school","teacher","counselor","class","student"]
BREAKS        = ["Take a few deep breaths.","Stand up and stretch.","Grab a glass of water.",
                 "Watch a short motivational video.","Play a quick mind-refreshing game."]

# Real keyword → dataset category map (replaces broken placeholder kw_xxx_0 keys)
CATEGORY_KEYWORDS = {
    "greeting":          ["hello","hi","hey","good morning","good evening","greetings","wassup","what's up","howdy","yo","namaste"],
    "sadness":           ["sad","unhappy","lonely","depressed","depression","down","crying","miserable","heartbroken","upset","tears","cry","grief","sorrow"],
    "stress":            ["stress","stressed","pressure","overwhelmed","too much","tense","panicking","freaking out","can't cope","breaking point"],
    "anxiety":           ["anxious","anxiety","worried","worry","nervous","scared","fear","panic","dread","uneasy","restless","panic attack"],
    "self_harm_risk":    ["hurt myself","end my life","give up on life","no reason to live","want to disappear","can't go on","kill myself","worthless","hopeless","nothing to live for"],
    "burnout":           ["burnout","burnt out","burned out","completely drained","no energy left","exhausted from work","burnt"],
    "exhaustion":        ["exhausted","tired","fatigue","no energy","worn out","weary","mentally tired","mentally exhausted","drained"],
    "frustration":       ["frustrated","frustration","annoyed","irritated","fed up","exasperated","venting","so annoying"],
    "anger":             ["angry","anger","rage","furious","mad","livid","enraged","outraged","i hate"],
    "loneliness":        ["lonely","alone","no friends","isolated","isolation","nobody cares","no one cares","feel invisible","left out","excluded"],
    "overthinking":      ["overthinking","overthink","can't stop thinking","spiraling","intrusive thoughts","racing thoughts","stuck in my head"],
    "confusion":         ["confused","confusion","lost","don't understand","unclear","unsure","mixed up"],
    "motivation":        ["motivation","demotivated","no motivation","uninspired","unmotivated","not motivated","no drive","lost my drive"],
    "procrastination":   ["procrastinate","procrastination","delaying","can't start","keep putting off","avoiding","distracted"],
    "imposter_syndrome": ["imposter","don't belong","not good enough","fraud","fake","out of place","don't deserve"],
    "work_pressure":     ["work pressure","workload","too much work","deadline","overworked","working overtime","office pressure","job stress"],
    "manager":           ["manager","boss","supervisor","my manager","my boss","management issues","micromanage"],
    "colleagues":        ["colleague","coworker","team member","peer","office mate","my coworker","team conflict"],
    "grades":            ["grades","marks","exam results","failed exam","failing","bad score","poor marks","low grades"],
    "exams":             ["exam","test","quiz","assessment","finals","midterm","exam pressure","exam stress"],
    "homesickness":      ["miss home","homesick","miss my family","far from home","miss my parents"],
    "success":           ["success","achieved","accomplished","proud","did well","passed","got promoted","great news"],
    "failure":           ["failed","failure","didn't make it","fell short","didn't succeed","flopped"],
    "encouragement":     ["need encouragement","need support","cheer me up","motivate me","inspire me"],
    "general_conversation": ["how are you","what can you do","tell me something","just want to chat","can we talk"],
}



def clean_response(text):
    """Remove <think> tags from any response."""
    if not text:
        return text
    # Remove fully closed <think>...</think> blocks
    cleaned = re.sub(r'<think>.*?</think>\s*', '', text, flags=re.DOTALL)
    # For unclosed <think> tags — just remove the tag, keep the text after it
    cleaned = re.sub(r'<think>\s*', '', cleaned)
    return cleaned.strip()

def get_lang(username):
    return LANGUAGE_MAP.get(users.get(username, {}).get("language", "english"), "en-IN")


def find_faq(message, role):
    """Find a response from the dataset by: (1) exact message match, (2) keyword→category match."""
    low = message.lower().strip()
    conv_key = "student_conversations" if role == "student" else "employee_conversations"
    resp_key = f"{role}_responses"

    # 1. Exact / partial match against conversation pairs
    for item in DATASET.get(conv_key, []):
        um = item.get("user_message", "").lower()
        if um and (um in low or low in um):
            return item.get("reply")

    # 2. Keyword → category → response pool
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in low for kw in keywords):
            cat_data = DATASET.get(category, {})
            pool = cat_data.get(resp_key) or cat_data.get("student_responses", [])
            if pool:
                return random.choice(pool)

    # 3. Special sections: breathing, games, motivation, relaxation
    for section, field in [("breathing_exercises","keywords"),("games_suggestion","keywords"),
                            ("motivation_content","keywords"),("relaxation_activities","keywords")]:
        for kw in DATASET.get(section, {}).get(field, []):
            if kw in low:
                r = DATASET[section].get(resp_key, [])
                if r: return random.choice(r)

    # 4. Puzzles
    for kw in DATASET.get("puzzles_and_riddles", {}).get("keywords", []):
        if kw in low:
            p = random.choice(DATASET["puzzles_and_riddles"]["responses"])
            return f"Here's a riddle: {p['question']} (Answer: {p['answer']})"

    return None


def translate(text, src, tgt):
    if src == tgt or tgt == "en-IN": return text
    try:
        r = requests.post("https://api.sarvam.ai/translate",
            headers={"api-subscription-key": SARVAM_API_KEY, "Content-Type":"application/json"},
            json={"input":text,"source_language_code":src,"target_language_code":tgt}, timeout=10)
        r.raise_for_status()
        return r.json().get("translated_text", text)
    except: return text


def sarvam_chat(message, lang_code, role):
    lang_name = {v:k.capitalize() for k,v in LANGUAGE_MAP.items()}.get(lang_code, "English")
    r = requests.post(SARVAM_CHAT_URL,
        headers={"api-subscription-key": SARVAM_API_KEY, "Content-Type":"application/json"},
        json={"model":"sarvam-m","max_tokens":300,"messages":[
            {"role":"system","content":f"You are Comrade Bear, a warm mental wellness chatbot. User is a {role}. ALWAYS reply ONLY in {lang_name} ({lang_code}). Be supportive and concise."},
            {"role":"user","content":message}]}, timeout=15)
    r.raise_for_status()
    raw = r.json()["choices"][0]["message"]["content"].strip()
    # Remove <think>...</think> tags
    clean = re.sub(r'<think>.*?</think>', '', raw, flags=re.DOTALL).strip()
    return clean


def get_reply(message, username):
    role      = users.get(username, {}).get("role", "student")
    lang_code = get_lang(username)
    eng_msg   = translate(message, lang_code, "en-IN") if lang_code != "en-IN" else message
    faq       = find_faq(eng_msg, role)
    if faq:
        return clean_response(translate(faq, "en-IN", lang_code))
    return clean_response(sarvam_chat(message, lang_code, role))


@app.route('/register', methods=['POST'])
def register():
    d = request.get_json()
    if not d or 'username' not in d or 'password' not in d:
        return jsonify({"error":"Username and password required"}), 400
    u = d['username']
    if u in users: return jsonify({"error":"User already exists"}), 400
    lang = d.get('language','english').lower()
    role = d.get('role','student').lower()
    if lang not in LANGUAGE_MAP:
        return jsonify({"error":f"Unsupported language. Choose from: {list(LANGUAGE_MAP.keys())}"}), 400
    if role not in ('student','employee'):
        return jsonify({"error":"Role must be student or employee"}), 400
    users[u] = {"password":d['password'],"language":lang,"role":role}
    return jsonify({"message":f"Registered! Chatbot will speak {lang.capitalize()}.","language":lang,"role":role})


@app.route('/login', methods=['POST'])
def login():
    d = request.get_json()
    if not d or 'username' not in d or 'password' not in d:
        return jsonify({"error":"Username and password required"}), 400
    u, pwd = d['username'], d['password']

    # Auto-register if user not in memory (handles Flask restarts)
    if u not in users:
        lang = d.get('language', 'english').lower()
        role = d.get('role', 'student').lower()
        if lang not in LANGUAGE_MAP: lang = 'english'
        if role not in ('student', 'employee'): role = 'student'
        users[u] = {"password": pwd, "language": lang, "role": role}

    if users[u]['password'] != pwd:
        return jsonify({"error":"Invalid credentials"}), 401

    session['user'] = u
    return jsonify({"message":"Login successful","language":users[u]['language'],"role":users[u]['role']})


@app.route('/logout', methods=['POST'])
def logout():
    session.pop('user', None)
    return jsonify({"message":"Logged out"})


@app.route('/chat', methods=['POST'])
def chat():
    d = request.get_json()
    if not d or 'message' not in d: return jsonify({"error":"No message"}), 400
    msg = d['message'].strip()
    if not msg: return jsonify({"error":"Empty message"}), 400

    # Accept username from session OR request body (handles session loss on restart)
    u = session.get('user') or d.get('username', '')

    # Auto-create user in memory if not found (handles Flask restarts wiping users dict)
    if u and u not in users:
        lang = d.get('language', 'english').lower()
        role = d.get('role', 'student').lower()
        if lang not in LANGUAGE_MAP: lang = 'english'
        if role not in ('student', 'employee'): role = 'student'
        users[u] = {"password": "", "language": lang, "role": role}

    if not u or u not in users:
        return jsonify({"error": "No user identified"}), 401

    return jsonify({"reply": get_reply(msg, u), "language": users[u]['language'], "role": users[u]['role']})


@app.route('/analyze', methods=['POST'])
def analyze():
    if 'user' not in session: return jsonify({"error":"Unauthorized"}), 401
    d = request.get_json()
    if not d or 'message' not in d: return jsonify({"error":"No message"}), 400
    msg = d['message']
    res = sentiment_analyzer(msg)[0]
    low = msg.lower()
    harassment = any(k in low for k in HARASSMENT_KW)
    stress     = any(k in low for k in STRESS_KW)
    risk       = "Red" if harassment else ("Yellow" if res['label']=="NEGATIVE" or stress else "Green")
    burnout    = "High" if res['label']=="NEGATIVE" and any(w in low for w in ["burnout","exhausted"]) else "Low"
    alert      = ""
    if any(w in low for w in WORKPLACE_KW): alert = "Consider talking to HR or your manager."
    elif any(w in low for w in SCHOOL_KW): alert = "Consider talking to a teacher or school counselor."
    return jsonify({"sentiment":res['label'],"score":res['score'],"risk_level":risk,
                    "burnout_risk":burnout,"recommendation":random.choice(BREAKS),"alert_message":alert})


@app.route('/languages', methods=['GET'])
def languages():
    return jsonify({"supported_languages": list(LANGUAGE_MAP.keys())})


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)