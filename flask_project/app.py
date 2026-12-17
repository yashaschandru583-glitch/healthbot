import os
import json
from flask import Flask, render_template, request, jsonify, Response, stream_with_context
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

app = Flask(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = "gemini-3.5-flash-lite"

# Reuse one Gemini client across requests for faster response times
_gemini_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

EMERGENCY_KEYWORDS = (
    "chest pain", "chest pressure", "heart attack", "difficulty breathing",
    "shortness of breath", "can't breathe", "stroke", "slurred speech",
    "unconscious", "severe bleeding", "suicide", "self-harm", "overdose"
)


def contains_emergency(text: str) -> bool:
    lower = text.lower()
    return any(keyword in lower for keyword in EMERGENCY_KEYWORDS)


def build_instruction(category: str, emergency_flag: bool) -> str:
    topic_note = f" Topic: {category}." if category != "All" else ""
    emergency_note = (
        " URGENT: Begin immediately by advising the user to call emergency services (911/112) or visit the nearest ER."
        if emergency_flag else ""
    )
    return (
        "You are HealthBot AI, a clear wellness education assistant."
        + topic_note
        + emergency_note
        + " Keep answers concise (100-150 words) with short bullet points unless more detail is requested."
        + " Never diagnose diseases or prescribe medications."
        + " For symptoms, note general factors, safe self-care, red-flag signs, and advise seeing a doctor."
    )


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    if not _gemini_client:
        return jsonify({"error": "GEMINI_API_KEY is missing in your .env file."}), 500

    data = request.get_json(silent=True) or {}
    user_message = (data.get("message") or "").strip()
    category = (data.get("category") or "All").strip()
    history = data.get("history") or []

    if not user_message:
        return jsonify({"error": "Please enter a health question."}), 400

    emergency_flag = contains_emergency(user_message)

    # Keep only the last 4 turns (~300 chars each) to minimize prompt size
    context_lines = []
    for turn in history[-4:]:
        role_label = "User" if turn.get("role") == "user" else "Bot"
        text = str(turn.get("text") or "")[:300]
        if text:
            context_lines.append(f"{role_label}: {text}")

    full_prompt = (
        "\n".join(context_lines) + f"\nQuestion: {user_message}"
        if context_lines else user_message
    )

    config = types.GenerateContentConfig(
        system_instruction=build_instruction(category, emergency_flag),
        thinking_config=types.ThinkingConfig(thinking_level="MINIMAL"),
    )

    def generate():
        try:
            yield f"data: {json.dumps({'type': 'meta', 'emergencyDetected': emergency_flag})}\n\n"
            stream = _gemini_client.models.generate_content_stream(
                model=MODEL_NAME,
                contents=full_prompt,
                config=config,
            )
            for chunk in stream:
                if chunk.text:
                    yield f"data: {json.dumps({'type': 'delta', 'text': chunk.text})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        except Exception as exc:
            yield f"data: {json.dumps({'type': 'error', 'error': str(exc)})}\n\n"

    return Response(stream_with_context(generate()), mimetype="text/event-stream")


if __name__ == "__main__":
    app.run(debug=True, port=5000, threaded=True)
