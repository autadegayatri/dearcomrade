import json
import os

dataset_path = 'ai/chatbot_dataset.json'
with open(dataset_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

data['games_suggestion'] = {
    'keywords': ['suggest games', 'games to play', 'fun activity', 'something fun', 'game to relax', 'play a game', 'game'],
    'student_responses': [
        'Sometimes playing a small game can refresh your mind. You could try Sudoku, word puzzles, or a memory game.',
        'How about a small challenge? Try solving a quick puzzle or a fun brain teaser!',
        "Let's try a small brain game! You could play Sudoku, memory card games, or a quick puzzle challenge.",
        'Sometimes a short game can refresh your mind. Try a word puzzle or a simple riddle!',
        'How about a fun challenge? Try solving a quick logic puzzle or a pattern game.'
    ],
    'employee_responses': [
        'A short mental game can help reset your focus. You might enjoy Sudoku, chess puzzles, or logic challenges.',
        'Sometimes strategy games or puzzles can give your mind a refreshing break.',
        'You could try a quick brain teaser or a puzzle game to relax your mind.'
    ],
    'game_examples': ['Sudoku', 'Chess puzzles', 'Word search', 'Memory card games', 'Crossword puzzles', 'Logic grid puzzles']
}

data['breathing_exercises'] = {
    'keywords': ['breathing', 'calm down', 'relax', 'breathing exercise', 'reduce stress'],
    'student_responses': [
        "Let's try a quick breathing exercise together: breathe in for 4 seconds, hold for 4 seconds, and breathe out slowly for 6 seconds.",
        'Take a slow breath in... hold it... and slowly breathe out. Doing this a few times can help your mind relax.',
        'When you feel overwhelmed, try inhaling for 4 seconds, holding for 4, and exhaling for 6. It really helps!',
        'Breathe with me: Inhale 1... 2... 3... 4... Hold it... Now exhale slowly for 6 seconds.',
        'Close your eyes and try the 4-4-6 breathing method. Inhale (4s), hold (4s), release (6s). You are safe.'
    ],
    'employee_responses': [
        'You might find this breathing technique helpful: inhale slowly for 4 seconds, hold for 4 seconds, then exhale for 6 seconds.',
        'A brief breathing exercise can calm the nervous system. Try slow breathing for a few cycles.',
        'Consider pausing for a moment. Inhale for 4 seconds, hold for 4 seconds, and release for 6 seconds.',
        'Taking a 4-4-6 breathing break (inhale, hold, exhale) can serve as an excellent reset for your physical stress.',
        'To alleviate tension, consciously breathe in for 4 seconds, pause for 4 seconds, and exhale steadily for 6 seconds.'
    ]
}

data['motivation_content'] = {
    'keywords': ['motivation', 'inspiration', 'uplifting content', 'positive content', 'motivate me'],
    'student_responses': [
        'Sometimes watching uplifting videos or listening to motivational talks can improve mood.',
        'You could watch short motivational videos or positive stories online to refresh your mindset.',
        'Try putting on a high-energy, positive playlist! Upbeat music can really turn a day around.',
        'Watching a fun or inspiring TED Talk could be exactly what you need to feel energized again.',
        'If you use social media, maybe try looking at positive mindset pages for a few minutes of good vibes.'
    ],
    'employee_responses': [
        'Listening to motivational talks or productivity podcasts can sometimes provide a helpful perspective.',
        'Short inspirational talks or positive content can sometimes shift our mindset during stressful moments.',
        'You might benefit from turning on a focus or ambient playlist to center your thoughts and restore energy.',
        'Consider stepping away to watch a brief, uplifting video or TED Talk. It can completely break a negative cycle.',
        'Subscribing to positive or encouraging podcasts for your commute can be a very grounding daily practice.'
    ],
    'platforms': ['YouTube motivational talks', 'Spotify focus playlists', 'TED Talks', 'Positive mindset Instagram pages', 'Meditation apps']
}

data['relaxation_activities'] = {
    'keywords': ['how to relax', 'feel better', 'reduce stress', 'calming activities', 'i want to relax'],
    'student_responses': [
        'You could try drawing, listening to music, or playing a small puzzle game.',
        'Sometimes a short walk, deep breathing, or listening to calm music can help.',
        'Have you tried journaling? Writing down your thoughts can be a wonderful, low-pressure way to relax.',
        'If you have a pet, taking five minutes just to pet them is scientifically proven to reduce stress!',
        'Getting away from your screen to stretch your arms or drink some cold water can feel incredibly relaxing.'
    ],
    'employee_responses': [
        'Taking a short walk, stretching, or stepping away from work for a few minutes can help restore focus.',
        'You might try a short meditation, breathing exercise, or a quick puzzle.',
        'Consider performing a simple physical tasks like tidying your desk; it can provide a surprising sense of calm.',
        'Listening to instrumental or ambient music while looking away from your monitor offers excellent strain relief.',
        'Taking five minutes to write down your immediate stressors on a piece of paper can effectively unburden your mind.'
    ]
}

data['puzzles_and_riddles'] = {
    'keywords': ['riddle', 'puzzle', 'brain teaser', 'challenge my brain', 'give me a riddle'],
    'responses': [
        {'question': 'What has keys but can\'t open locks?', 'answer': 'A piano'},
        {'question': 'What has hands but cannot clap?', 'answer': 'A clock'},
        {'question': 'The more you take, the more you leave behind. What am I?', 'answer': 'Footsteps'},
        {'question': 'What gets wetter the more it dries?', 'answer': 'A towel'},
        {'question': 'I have branches, but no fruit, trunk, or leaves. What am I?', 'answer': 'A bank'},
        {'question': 'What is full of holes but still holds water?', 'answer': 'A sponge'},
        {'question': 'What can travel all around the world without leaving its corner?', 'answer': 'A stamp'},
        {'question': 'I shave every day, but my beard stays the same. What am I?', 'answer': 'A barber'},
        {'question': 'What breaks yet never falls, and what falls yet never breaks?', 'answer': 'Day and night'},
        {'question': 'The more of this there is, the less you see. What is it?', 'answer': 'Darkness'},
        {'question': 'What runs all around a backyard, yet never moves?', 'answer': 'A fence'},
        {'question': 'I am an odd number. Take away a letter and I become even. What number am I?', 'answer': 'Seven'},
        {'question': 'Where does today come before yesterday?', 'answer': 'The dictionary'},
        {'question': 'What has many teeth, but cannot bite?', 'answer': 'A comb'},
        {'question': 'What has words, but never speaks?', 'answer': 'A book'},
        {'question': 'I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?', 'answer': 'A map'},
        {'question': 'What can you catch, but not throw?', 'answer': 'A cold'},
        {'question': 'First I am dried, then I am wet. The longer I swim, the more taste you get. What am I?', 'answer': 'Tea'},
        {'question': 'What has a head and a tail but no body?', 'answer': 'A coin'},
        {'question': 'If you drop me I\'m sure to crack, but give me a smile and I\'ll always smile back. What am I?', 'answer': 'A mirror'}
    ]
}

with open(dataset_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=4)
