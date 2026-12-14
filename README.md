# Quick Notes – Simple Note Management Application

A lightweight, single-page full-stack web application built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **JavaScript**. Users can write personal text notes, save them persistently to SQLite, and view saved notes immediately without reloading the browser.

## Features

- Create and save personal text notes asynchronously using the Fetch API.
- Persistent SQLite storage with automatic database and `notes` table creation.
- Server-side validation rejecting empty, whitespace-only, and invalid JSON requests with HTTP `400`.
- Newest-first note ordering using `ORDER BY created_at DESC, id DESC`.
- XSS-safe text rendering using `textContent` and parameterized SQL queries.
- Responsive desktop and mobile layout.
- Clear loading, empty, success, and error states.

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | HTML5 | Page structure |
| Styling | CSS3 | Responsive UI |
| Frontend Logic | JavaScript + Fetch API | Asynchronous API calls |
| Backend | Python Flask | REST API and server |
| Database | SQLite | Persistent note storage |

## Project Folder Structure

```text
quick-note-app/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── docs/
│   └── screenshot.png
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

**Note:** The `notes.db` database file and `notes` table are automatically created when the Flask application starts. The database file is excluded from Git using `.gitignore`.

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Rohanchavan07io/quick-note-app.git
cd quick-note-app
```

### 2. Create and activate a virtual environment

**macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

**Windows (PowerShell):**

```powershell
python -m venv venv
venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

## Running the Flask Server

Start the application:

```bash
python app.py
```

Open the following URL in your browser:

`http://127.0.0.1:5000`

Notes are stored in SQLite and persist across browser refreshes and Flask server restarts, as long as the local database file is retained.

## API Documentation

### POST /notes

Validates and saves a new note.

**Request Body:**

```json
{
  "text": "Complete Python assignment"
}
```

**Success Response – 201 Created:**

```json
{
  "message": "Note saved successfully",
  "note": {
    "id": 1,
    "text": "Complete Python assignment",
    "created_at": "2026-12-14 14:30:00"
  }
}
```

**Invalid Input Response – 400 Bad Request:**

```json
{
  "error": "Note cannot be empty"
}
```

### GET /notes

Retrieves all saved notes in descending creation order (newest first).

**Success Response – 200 OK:**

```json
[
  {
    "id": 2,
    "text": "Study Flask",
    "created_at": "2026-12-14 15:00:00"
  },
  {
    "id": 1,
    "text": "Complete Python assignment",
    "created_at": "2026-12-14 14:30:00"
  }
]
```

## Application Screenshot

![Quick Notes Application Screenshot](docs/screenshot.png)
