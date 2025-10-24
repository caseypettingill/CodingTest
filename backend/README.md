# Backend (FastAPI + SQLite)

## Setup
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

## Run
```bash
uvicorn main:app --reload --port 8000
```

Then visit `http://localhost:8000/health` to verify the server is running.

A `contracts.db` SQLite file will be created in this directory for persistence.
