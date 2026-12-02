import os
import uuid
import base64
from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(BASE_DIR, "generated_audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

client = SarvamAI(api_subscription_key=os.getenv("SARVAM_API_KEY"))

VOICES = [
    {"id": "priya", "name": "Priya (Female)"},
    {"id": "neha", "name": "Neha (Female)"},
    {"id": "pooja", "name": "Pooja (Female)"},
    {"id": "simran", "name": "Simran (Female)"},
    {"id": "kavya", "name": "Kavya (Female)"},
    {"id": "aditya", "name": "Aditya (Male)"},
    {"id": "rahul", "name": "Rahul (Male)"},
    {"id": "rohan", "name": "Rohan (Male)"},
    {"id": "amit", "name": "Amit (Male)"},
    {"id": "dev", "name": "Dev (Male)"}
]

LANGUAGES = [
    {"code": "en-IN", "name": "English (India)"},
    {"code": "hi-IN", "name": "Hindi"},
    {"code": "ta-IN", "name": "Tamil"},
    {"code": "te-IN", "name": "Telugu"},
    {"code": "kn-IN", "name": "Kannada"},
    {"code": "ml-IN", "name": "Malayalam"},
    {"code": "mr-IN", "name": "Marathi"},
    {"code": "gu-IN", "name": "Gujarati"},
    {"code": "bn-IN", "name": "Bengali"}
]

def create_speech_file(text, language, voice):
    response = client.text_to_speech.convert(
        text=text,
        language_code=language,
        speaker=voice,
        model="bulbul:v3"
    )
    audio_bytes = base64.b64decode(response.audios[0])
    filename = f"{uuid.uuid4().hex}.wav"
    filepath = os.path.join(AUDIO_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(audio_bytes)

    return filename