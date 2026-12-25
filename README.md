<div align="center">

<img src="docs/images/hero-banner.svg" alt="ApplyTrack — MERN Job Application Tracker" width="100%" />

<br/><br/>

![React](https://img.shields.io/badge/React%2018-0F172A?style=for-the-badge&logo=react&logoColor=38BDF8)
![Express](https://img.shields.io/badge/Express.js-0F172A?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-0F172A?style=for-the-badge&logo=mongodb&logoColor=4ADE80)
![Vite](https://img.shields.io/badge/Vite-0F172A?style=for-the-badge&logo=vite&logoColor=A855F7)
![Jest](https://img.shields.io/badge/18%20API%20Tests-0F172A?style=for-the-badge&logo=jest&logoColor=F87171)

</div>

---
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

<img src="docs/images/architecture.svg" alt="ApplyTrack MERN Architecture" width="100%" />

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
- No pagination (the list returns all matching documents)
- No frontend tests; only the API is covered by automated tests (18 tests)
- Dates are displayed in the browser's local time zone
- The "Applied on" date input overflows the Add application form card on some widths
- The priority is shown as plain text; the `priority-badge` class has no colours yet

## AI development experience – Code0

I used the Code0 VS Code extension (OpenRouter free model) on the indexed applytrack repository. First I asked it to explain existing code. Then I asked it to make changes from written plans that I read and approved before it touched any file. I checked every result myself by reading the code, running the tests and trying the app in the browser. Code0's plans, task notes and commits are in the `.code0` folder and the git history.

### Tasks where I used Code0

**1. Understanding the API controller**
- **Prompt:** "Explain how server/src/controllers/applicationController.js works"
- **How it helped:** It summarised the six handlers (list, stats, get, create, update, remove), the field whitelist, the regex-escaping helper for search, and the async wrapper.
- **What I verified:** I compared the answer with the file. One detail was wrong: it said `wrap` turns errors into an `ApiError`. In the code, `wrap` only forwards rejected promises to Express with `.catch(next)`, and the error middleware builds the response.
- **Outcome:** I understand the request flow: route, controller, then error middleware.

**2. Adding an optional `priority` field (Low / Medium / High)**
- **Prompt:** "Add an optional priority field (Low, Medium, High) to the Application model, the add/edit form, and the list."
- **How it helped:** It wrote a plan (model enum with default Medium, controller whitelist, form dropdown, list display) that I approved. Then it edited four files on its own branch and ran `npm test`.
- **What I verified:** All 11 existing tests passed. In the browser I added an application with priority High and it was saved and shown, then edited it to Low and it updated.
- **Problems I found:** Code0 first looked for a file at a wrong path and then recovered. It did not add a test for `priority` (fixed in task 3). The priority shows as plain text and the date input overflows the form (see Known limitations).
- **Outcome:** The feature works end to end.
<img width="1490" height="1075" alt="image" src="https://github.com/user-attachments/assets/32f6f36c-c366-4b2f-aea7-5b55cb810d92" />
<img width="1688" height="864" alt="image" src="https://github.com/user-attachments/assets/b2351fba-2619-4396-8f1e-419d5fae75f6" />
<img width="1887" height="926" alt="image" src="https://github.com/user-attachments/assets/ea0e969f-4a0f-4849-92a8-679015625df3" />
<img width="1866" height="952" alt="image" src="https://github.com/user-attachments/assets/158015c8-42ce-41a3-8bdf-cc52312edb40" />




**3. Writing automated tests for `priority`**
- **Prompt:** "Add automated tests for the new priority field in server/tests/applications.test.js: default Medium, accepts Low/Medium/High, rejects an invalid value with 400, and can be updated with PUT."
- **How it helped:** It added 7 tests (default, create with Low and High, invalid value on create, update via PUT, invalid value on update, partial update keeps the priority) and ran the suite.
- **What I verified:** Code0 first tried to write the file in a different repository (secure-login-system). I caught this in its permission pop-up and cancelled with a reason, so it re-planned for applytrack. I then ran `npm test` myself: 18 passed, 0 failed (11 original + 7 new).
- **Outcome:** The priority behaviour is covered by automated API tests.
- 

**4. UI fixes (attempted)**
- I asked Code0 to fix the date input overflow and style the priority as a coloured badge. It hit the free model's daily request limit before finishing, so I discarded its partial edits. These two items are listed under Known limitations.
