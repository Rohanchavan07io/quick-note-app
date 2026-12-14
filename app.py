import os
import sqlite3
from flask import Flask, jsonify, render_template, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.environ.get("NOTES_DB_PATH", os.path.join(BASE_DIR, "notes.db"))
MAX_NOTE_LENGTH = 5000

app = Flask(__name__)


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DATABASE_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_db_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        conn.commit()


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")


@app.route("/notes", methods=["GET"])
def get_notes():
    try:
        with get_db_connection() as conn:
            rows = conn.execute(
                "SELECT id, text, created_at FROM notes ORDER BY created_at DESC, id DESC"
            ).fetchall()
        notes = [dict(row) for row in rows]
        return jsonify(notes), 200
    except sqlite3.Error:
        return jsonify({"error": "Failed to retrieve notes"}), 500


@app.route("/notes", methods=["POST"])
def create_note():
    if not request.is_json:
        return jsonify({"error": "Request must be valid JSON"}), 400

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400

    raw_text = payload.get("text")
    if raw_text is None:
        return jsonify({"error": "Note cannot be empty"}), 400

    if not isinstance(raw_text, str):
        return jsonify({"error": "Note text must be a string"}), 400

    cleaned_text = raw_text.strip()
    if not cleaned_text:
        return jsonify({"error": "Note cannot be empty"}), 400

    if len(cleaned_text) > MAX_NOTE_LENGTH:
        return (
            jsonify({"error": f"Note cannot exceed {MAX_NOTE_LENGTH} characters"}),
            400,
        )

    try:
        with get_db_connection() as conn:
            cursor = conn.execute(
                "INSERT INTO notes (text) VALUES (?)",
                (cleaned_text,),
            )
            note_id = cursor.lastrowid
            row = conn.execute(
                "SELECT id, text, created_at FROM notes WHERE id = ?",
                (note_id,),
            ).fetchone()
            conn.commit()

        return (
            jsonify(
                {
                    "message": "Note saved successfully",
                    "note": dict(row),
                }
            ),
            201,
        )
    except sqlite3.Error:
        return jsonify({"error": "Failed to save note"}), 500


init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=False, host="0.0.0.0", port=port)
