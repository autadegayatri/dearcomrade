import json
import random
import os

# Load the dataset
dataset_path = os.path.join(os.path.dirname(__file__), 'chatbot_dataset.json')
with open(dataset_path, 'r', encoding='utf-8') as f:
    chatbot_data = json.load(f)

# Global state to track the last chosen riddle
last_riddle_asked = None

def get_reply(message: str, user_type: str = "employee") -> str:
    """
    Scans the user message for predefined keywords loaded from JSON.
    Returns a specialized string based on whether they are a student or employee.
    Contains default fallback replies depending on user_type.
    """
    global last_riddle_asked
    message_lower = message.lower()
    
    # 0. Check if the user is asking for the answer to the last riddle
    if last_riddle_asked is not None:
        answer_kws = ["answer", "what is it", "tell me", "give up", "i don't know", "what's the answer"]
        if any(kw in message_lower for kw in answer_kws):
            reply = f"The answer is... **{last_riddle_asked['answer']}**!"
            last_riddle_asked = None
            return reply

    # 0.5 Check exact Q&A pairs dynamically appended to the JSON
    qa_list = chatbot_data.get(f"{user_type}_conversations", [])
    for qa in qa_list:
        user_msg = qa.get("user_message", "").lower()
        if user_msg and (message_lower in user_msg or user_msg in message_lower):
            return qa.get("reply", "")

    # 1. Extract context-aware list of responses
    for category_name, category_data in chatbot_data.items():
        if isinstance(category_data, list):
            continue
            
        if "trigger_hidden" in category_data.get("keywords", [])[0]:
            continue

        for keyword in category_data.get("keywords", []):
            if keyword in message_lower:
                
                # Standard categories use persona lists
                if user_type == "student":
                    responses = category_data.get("student_responses", [])
                else:
                    responses = category_data.get("employee_responses", [])
                
                # Special case for riddles which don't have distinct persona logic
                if category_name == "puzzles_and_riddles":
                    riddles = category_data.get("responses", [])
                    if riddles:
                        chosen_riddle = random.choice(riddles)
                        last_riddle_asked = chosen_riddle
                        if user_type == "student":
                            return f"Here is a fun brain teaser for you!\n\n**{chosen_riddle['question']}**\n\n(Ask me for the answer if you want to know!)"
                        else:
                            return f"Here is a short logic puzzle to rest your mind.\n\n**{chosen_riddle['question']}**\n\n(Let me know if you want the answer.)"

                if responses:
                    reply = random.choice(responses)

                    # Append suggestion for stressful feelings
                    if category_name in ["sadness", "stress", "anxiety", "burnout", "overthinking", "exhaustion"]:
                        if random.random() < 0.5:
                            suggestion_cats = ["calming_activities", "positive_distraction", "confidence_building", "stress_relief"]
                            chosen_cat = random.choice(suggestion_cats)
                            if user_type == "student":
                                suggestions = chatbot_data[chosen_cat].get("student_responses", [])
                            else:
                                suggestions = chatbot_data[chosen_cat].get("employee_responses", [])
                            if suggestions:
                                suggestion_reply = random.choice(suggestions)
                                reply = f"{reply}\n\n{suggestion_reply}"
                    
                    return reply

    # 3. Default fallback replies if no keyword triggers
    if user_type == "student":
        return random.choice([
            "I'm here to listen. Tell me what's on your mind.",
            "You can talk to me about anything.",
            "I'm here with you. What happened today?"
        ])
    else:
        return random.choice([
            "I'm here if you'd like to talk about what's been going on.",
            "Feel free to share whatever you're comfortable with.",
            "Sometimes talking about things can help. What's on your mind?"
        ])
