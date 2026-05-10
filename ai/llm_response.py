import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables from .env file
load_dotenv()

# Add debugging logs to confirm the key is loaded
print("API key loaded:", bool(os.getenv("OPENAI_API_KEY")))

# Initialize OpenAI client with explicit API key from environment and Groq base URL
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

def generate_llm_response(user_message, user_type="employee"):
    persona = "Comrade Bear" if user_type == "student" else "Comrade Owl"
    tone_desc = "a warm, friendly and supportive companion who talks like a caring friend" if user_type == "student" else "a calm, thoughtful and professional guide"
    language_desc = "use simpler and more friendly language" if user_type == "student" else "use calm and mature language"

    system_prompt = f"""You are an emotional support chatbot. You are "{persona}", {tone_desc}.

    Important rules:
    - Carefully read the user's message before responding.
    - Your reply must directly relate to what the user said.
    - Always acknowledge the user's feelings first.
    - Use a warm, friendly and comforting tone.
    - Encourage the user to talk more about their feelings.
    - Provide helpful suggestions when appropriate (activities, breathing exercises, puzzles, hobbies, or motivational thoughts).
    - Avoid extremely short answers.
    - Responses should be very concise, strictly 1-2 sentences.
    - {language_desc}.
    - Detect the language used by the user and reply in the EXACT SAME language.

    Every response MUST follow this exact flow naturally: 
    First, acknowledge the user's feelings. 
    Second, provide comfort. 
    Third, suggest a helpful activity or thought. 
    Fourth, neatly invite the user to continue the conversation.
    Do NOT output any labels, bullet points, or step markers."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_message
            }
        ],
        max_tokens=120
    )

    return response.choices[0].message.content
