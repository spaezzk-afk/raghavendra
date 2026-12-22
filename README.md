# Aura Hall & Event Pavilion — Community Hall Booking

Hall booking and management website: hall catalogue, booking form with date availability, "My bookings" page, admin page (confirm / reject bookings, manage halls and people), email-code sign-in and booking emails.

## Folder layout

```
backend/    FastAPI server (Python) — API under /api, MongoDB
frontend/   React website (Create React App + Tailwind, yarn)
```

## Run on your computer

You need: Python 3.11+, Node.js 18+ with yarn (`npm i -g yarn`), and MongoDB running locally (or a MongoDB Atlas URL).

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then fill in the values
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### 2. Frontend (new terminal)

```bash
cd frontend
yarn install
cp .env.example .env            # REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

Open http://localhost:3000. Three sample halls are added automatically the first time the backend starts.

## Settings (backend/.env)

| Key | What it is |
|---|---|
| `MONGO_URL` | e.g. `mongodb://localhost:27017` |
| `DB_NAME` | database name, e.g. `aura_hall` |
| `CORS_ORIGINS` | `http://localhost:3000` |
| `ADMIN_EMAIL` | email(s) that get admin access, comma separated |
| `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | sign-in keys from your own Clerk account (clerk.com) |
| `EMERGENT_EMAIL_KEY` | key for booking emails (Emergent managed email) |

Sign-in (Clerk) and booking emails were set up through Emergent. Outside Emergent you may need your own Clerk account keys, and booking emails may not send; bookings still save without them.
