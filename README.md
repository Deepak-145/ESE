# AI-Based Smart Complaint Management System (MERN)

Full MERN stack app with JWT auth, MongoDB Atlas, and AI analysis via OpenRouter.

## Project Structure

```
/client   → React + Vite + Tailwind frontend
/server   → Node.js + Express + Mongoose backend
```

## Quick Start

### 1. Backend

```bash
cd server
cp .env.example .env       # then edit MONGO_URI, JWT_SECRET, OPENROUTER_API_KEY
npm install
npm run dev                # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd client
cp .env.example .env       # default VITE_API_URL is fine
npm install
npm run dev                # runs on http://localhost:5173
```

## Env Vars

**server/.env**
```
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/complaintDB
JWT_SECRET=your_secret_key
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
CLIENT_ORIGIN=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

## First Admin User

Sign up normally, then in MongoDB Atlas set that user's `role` field to `admin`.

## API

- `POST /api/auth/signup` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }` → returns `{ token, user }`
- `GET /api/complaints` — list (auth)
- `POST /api/complaints` — create (auth)
- `PUT /api/complaints/:id` — update status (auth; admin to change others)
- `DELETE /api/complaints/:id` — delete (admin)
- `GET /api/complaints/search?location=Ghaziabad&category=Water`
- `POST /api/ai/analyze` — `{ title, description }` → AI analysis

## Deployment (Render)

- Backend: Web Service, root `server`, build `npm install`, start `npm start`.
- Frontend: Static Site, root `client`, build `npm install && npm run build`, publish dir `dist`. Set `VITE_API_URL` to deployed backend URL.
