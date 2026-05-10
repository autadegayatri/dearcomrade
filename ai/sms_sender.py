import logging
import os
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException

# Centralized Twilio Configuration via environment variables
ACCOUNT_SID = os.environ.get("TWILIO_ACCOUNT_SID", "")
AUTH_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.environ.get("TWILIO_PHONE_NUMBER", "")

# Initialize Client once
try:
    if ACCOUNT_SID and AUTH_TOKEN:
        client = Client(ACCOUNT_SID, AUTH_TOKEN)
    else:
        client = None
        logging.warning("Twilio credentials are not configured in environment variables.")
except Exception as e:
    logging.error(f"Failed to initialize Twilio client: {e}")
    client = None


def send_sms_alert(phone: str, message_text: str):
    """
    Sends an SMS alert using the Twilio client.
    Handles exceptions so it does not crash the calling application.
    """
    if not client:
        logging.error("Twilio client not initialized. Cannot send SMS.")
        return False

    if not phone:
        logging.error("Cannot send SMS: No phone number provided.")
        return False

    # Basic international formatting validation (e.g., must start with '+' for Twilio usually)
    # If the user stored '9152987821', we attempt to normalize it to '+91...' if it's an Indian number
    formatted_phone = phone.strip()
    if not formatted_phone.startswith('+'):
        # Assuming Indian (+91) if it's 10 digits as a basic fallback for safety
        if len(formatted_phone) == 10:
            formatted_phone = f"+91{formatted_phone}"
        else:
            # Otherwise just prepend a plus and hope the user entered the country code
            formatted_phone = f"+{formatted_phone}"

    try:
        message = client.messages.create(
            body=message_text,
            from_=TWILIO_PHONE_NUMBER,
            to=formatted_phone
        )
        logging.info(f"Red Alert SMS sent successfully to {formatted_phone}: SID {message.sid}")
        return True
    except TwilioRestException as e:
        logging.error(f"Twilio API Error sending SMS to {formatted_phone}: {e}")
        return False
    except Exception as e:
        logging.error(f"Unexpected error sending SMS to {formatted_phone}: {e}")
        return False
