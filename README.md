# ApplyTrack – Job Application Tracker (MERN)

A small full-stack app to track job applications: add them, move them through a pipeline
(Wishlist → Applied → Interview → Offer / Rejected), search, filter and see counts per stage.

**Problem it solves:** job seekers juggle dozens of applications across emails and spreadsheets and lose track of
where each one stands. ApplyTrack keeps them in one place with a status pipeline and quick search.

## Features
- Create, view, edit, delete applications (company, role, status, location, job URL, applied date, notes)
- Change status inline from the list
- Filter by status (chips show live counts) and search by company/role (debounced)
- Server-side validation (required fields, enum status, URL format, length limits) with clear messages in the UI
- Consistent JSON error handling (400 validation / bad id / malformed JSON, 404, 500)
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · Jest/Supertest

## Architecture
```
client/ (React + Vite)           server/ (Express)
  src/App.jsx  state + data flow    src/app.js           middleware + routes
  src/api.js   fetch wrapper        src/routes/          URL → controller
  src/components/ UI pieces         src/controllers/     business logic (async wrapper → error middleware)
        │  /api (Vite proxy)        src/models/          Mongoose schema + validation
        └──────────────────────►    src/middleware/      validateId, notFound, errorHandler
                                    tests/               API tests
```
Flow: React → `/api/applications` → route → controller → Mongoose → MongoDB. Any thrown error is converted to a
JSON response by `errorHandler`.

### API
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | health check |
| GET | `/api/applications?status=&q=` | list (filter + search) |
| GET | `/api/applications/stats` | counts by status |
| POST | `/api/applications` | create |
| GET/PUT/DELETE | `/api/applications/:id` | read / update / delete |

## Setup
Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
git clone <your-repo-url> && cd applytrack
npm run install:all
cp server/.env.example server/.env     # edit MONGO_URI if needed
```

## Run
```bash
npm run dev:server    # terminal 1 → http://localhost:5000
npm run dev:client    # terminal 2 → http://localhost:5173
```

## Tests
```bash
npm test      # first run downloads a MongoDB binary for mongodb-memory-server (needs internet)
```

## Screenshots
<!-- Add 2-3 screenshots in docs/ and link them here -->
<img width="1906" height="980" alt="image" src="https://github.com/user-attachments/assets/6494fdf0-0e86-4d53-8b53-4e4691264d2e" />


## Known limitations
- No authentication; all data is shared (single-user demo)
- No pagination (list returns all matching documents)
- No frontend tests; only the API is automated-tested
- Dates are displayed in the browser's local time zone

## AI development experience – Code0
<!-- FILL THIS IN HONESTLY after using Code0 yourself. Keep each entry in this format: -->

**Tasks where I used Code0** (3–5):

1. **<task, e.g. "Add search/filter to list endpoint">** – Prompt/what I asked: … How it helped: … What I verified myself: … Outcome: …
2. **<task>** – …
3. **<task>** – …

**Overall reflection:** what Code0 was good at, where I had to correct it, what I would do differently.
