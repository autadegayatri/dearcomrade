# Dear Comrade – AI Emotional Support System

A simple prototype for a workplace/school emotional support assistant. Users can chat about stress, burnout, harassment, or bullying. The system analyzes the message using NLP and returns sentiment, risk level, burnout risk, and recommendations.

## Project Structure
```
Dear-Comrade-AI
│
├── backend
│   └── app.py
│
├── frontend
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── requirements.txt
└── README.md
```

## Installation
1. Open a terminal and navigate to the project root (`Dear-Comrade-AI`).
2. Create a virtual environment:
   ```powershell
   python -m venv venv
   ```
3. Activate the environment:
   ```powershell
   .\venv\Scripts\Activate
   ```
4. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```

## Running the Backend
1. Ensure the virtual environment is active.
2. From the project root, start the Flask server:
   ```powershell
   python backend\app.py
   ```
3. The API will listen on `http://127.0.0.1:5000`.

## Opening the Frontend
1. Open `frontend\\register.html` in a browser first to create a user.
2. After registering, you will be redirected to the login page (`frontend\\login.html`).
3. Log in with your credentials; you will then be taken to the chat page (`frontend\\index.html`).
4. Type a message and click **Send**.
5. The results (sentiment, risk, burnout, recommendation, alerts) will appear below the chat box.

## Demo Examples
- **Employee:** "My manager keeps giving me work late at night."
- **Student:** "My classmates keep making fun of me."
- **Normal:** "I am just feeling a little tired today."

## How to Use
1. Start the Flask server as described above.
2. Load the frontend in your web browser.
3. Enter text and view analysis results in real time.

> This setup is beginner-friendly and made for a hackathon demo; it does not store any data.
