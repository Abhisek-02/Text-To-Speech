import os
from flask import Blueprint, request, jsonify, send_from_directory
from db import get_db
from services.tts_service import (
    AUDIO_DIR,
    VOICES,
    LANGUAGES,
    create_speech_file
)

tts_bp = Blueprint("tts", __name__)


@tts_bp.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


@tts_bp.route("/api/voices", methods=["GET"])
def get_voices():
    return jsonify({"voices": VOICES, "languages": LANGUAGES}), 200


@tts_bp.route("/api/tts", methods=["POST"])
def generate_tts():
    data = request.get_json() or {}
    text = data.get("text", "").strip()
    language = data.get("language", "en-IN")
    voice = data.get("voice", "anushka")
    user_id = data.get("user_id")

    if not text:
        return jsonify({"error": "Text cannot be empty."}), 400
    if len(text) > 500:
        return jsonify({"error": "Text exceeds 500 characters limit."}), 400

    valid_voices = [v["id"] for v in VOICES]
    valid_langs = [l["code"] for l in LANGUAGES]
    if voice not in valid_voices or language not in valid_langs:
        return jsonify({"error": "Invalid language or voice."}), 400

    try:
        filename = create_speech_file(text, language, voice)

        if user_id:
            conn = get_db()
            conn.execute(
                "INSERT INTO history (user_id, text, language, voice, filename) VALUES (?, ?, ?, ?, ?)",
                (user_id, text, language, voice, filename)
            )
            conn.commit()
            conn.close()

        return jsonify({
            "success": True,
            "audio_url": f"http://127.0.0.1:5000/audio/{filename}",
            "filename": filename
        }), 200

    except Exception as e:
        return jsonify({"error": f"Speech generation failed: {str(e)}"}), 500


@tts_bp.route("/audio/<filename>", methods=["GET"])
def serve_audio(filename):
    return send_from_directory(AUDIO_DIR, filename)


@tts_bp.route("/api/history/<int:user_id>", methods=["GET"])
def get_history(user_id):
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM history WHERE user_id = ? ORDER BY created_at DESC",
        (user_id,)
    ).fetchall()
    conn.close()

    items = []
    for row in rows:
        items.append({
            "id": row["id"],
            "text": row["text"],
            "language": row["language"],
            "voice": row["voice"],
            "audio_url": f"http://127.0.0.1:5000/audio/{row['filename']}",
            "filename": row["filename"],
            "is_favorite": bool(row["is_favorite"]),
            "created_at": row["created_at"]
        })
    return jsonify({"history": items}), 200


@tts_bp.route("/api/history/<int:item_id>/favorite", methods=["PATCH"])
def toggle_favorite(item_id):
    conn = get_db()
    row = conn.execute(
        "SELECT is_favorite FROM history WHERE id = ?", (item_id,)
    ).fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Record not found."}), 404

    new_val = 0 if row["is_favorite"] else 1
    conn.execute(
        "UPDATE history SET is_favorite = ? WHERE id = ?", (new_val, item_id)
    )
    conn.commit()
    conn.close()
    return jsonify({"id": item_id, "is_favorite": bool(new_val)}), 200


@tts_bp.route("/api/history/<int:item_id>", methods=["DELETE"])
def delete_history(item_id):
    conn = get_db()
    row = conn.execute(
        "SELECT filename FROM history WHERE id = ?", (item_id,)
    ).fetchone()

    if row:
        filepath = os.path.join(AUDIO_DIR, row["filename"])
        if os.path.exists(filepath):
            os.remove(filepath)
        conn.execute("DELETE FROM history WHERE id = ?", (item_id,))
        conn.commit()

    conn.close()
    return jsonify({"deleted": True}), 200
