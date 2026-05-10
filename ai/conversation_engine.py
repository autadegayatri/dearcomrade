import random
from .conversation_data import conversation_patterns

def generate_hardcoded_response(message: str) -> str:
    """
    Checks if any recognized keyword exists in the user's message
    and returns an appropriate supportive response.
    Returns a default fallback response if no keywords map to a category.
    """
    lowered_message = message.lower()
    
    # Check for keyword matches in the predefined categories
    for category, pattern_data in conversation_patterns.items():
        for keyword in pattern_data["keywords"]:
            # Basic substring check, could be improved with regex word boundaries
            # if we wanted strict matching, but substring is fine for demo
            if keyword in lowered_message:
                return random.choice(pattern_data["responses"])
                
    # Fallback option if no keyword matches
    return "I'm here to listen. Could you tell me a bit more about what's been on your mind?"
