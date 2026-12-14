# Quick Notes – Simple Note Management Application

A lightweight, single-page full-stack web application built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **JavaScript**. Users can write personal text notes, save them permanently to SQLite, and view all saved notes immediately without reloading the browser.

## Features

- Create and save personal text notes asynchronously using the Fetch API.
- Persistent storage in SQLite (`notes.db`) with automatic `notes` table creation.
- Server-side input validation in Flask rejecting empty, whitespace-only, or invalid JSON requests with HTTP `400`.
- Newest-first note ordering (`ORDER BY created_at DESC, id DESC`) loaded automatically on page open.
- XSS-safe text rendering (`textContent`) and parameterized SQL queries (`?`).
- Responsive layout for desktop and mobile browsers with clear empty, loading, success, and error states.

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | HTML5 | Page structure (`templates/index.html`) |
| Styling | CSS3 | Responsive UI design (`static/style.css`) |
| Frontend Logic | JavaScript + Fetch API | Asynchronous API calls (`static/script.js`) |
| Backend | Python Flask | REST API & server (`app.py`) |
| Database | SQLite | Persistent note storage (`notes.db`) |

## Project Folder Structure

```text
quick-note-app/
│
├── app.py
├── requirements.txt
├── notes.db
├── README.md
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

## Installation & Virtual Environment Setup

1. Clone the repository and enter the project directory:

   ```bash
   git clone <your-repo-url>
   cd quick-note-app
   ```

2. Create and activate a Python virtual environment:

   - **macOS / Linux:**

     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

   - **Windows (PowerShell):**

     ```powershell
     python -m venv venv
     venv\Scripts\Activate.ps1
     ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

## Running the Flask Server

Start the Flask application:

```bash
python app.py
```

Open `http://127.0.0.1:5000` in your browser. Saved notes persist in `notes.db` across browser refreshes and Flask server restarts.

## API Documentation

### `POST /notes`

Validates and saves a new note in `notes.db`.

- **Request Body:**

  ```json
  {
    "text": "Complete Python assignment"
  }
  ```

- **Success Response (`201 Created`):**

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

- **Invalid Input Response (`400 Bad Request`):**

  ```json
  {
    "error": "Note cannot be empty"
  }
  ```

### `GET /notes`

Retrieves all saved notes in descending creation order (newest first).

- **Success Response (`200 OK`):**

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
