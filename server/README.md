# Online Judge — Backend (Phase 1)

This is the backend for your mini online judge. It handles auth, problems, and
submissions, and delegates actual code execution to **Judge0** (a separate
open-source service you run alongside this).

## What's built so far (Phase 1)

- Express API: auth (register/login), problems (list/get/create), submissions
- MongoDB models: User, Problem, Submission
- An **in-memory submission queue** (`src/services/judgeQueue.js`) — this is
  the core system-design piece. Read the comment at the top of that file, it
  explains *why* a queue exists here, not just what it does.
- Socket.io — pushes live status updates ("Queued" → "Judging" → "Accepted")
  to the browser tab that submitted the code
- Judge0 integration (`src/config/judge0.js`)

## Setup

### 1. Install dependencies
```
cd server
npm install
```

### 2. Set up environment variables
```
cp .env.example .env
```
Edit `.env` — at minimum set `JWT_SECRET` to any random string, and
`MONGO_URI` if you're not using a local default MongoDB.

You'll need MongoDB running locally, or use a free MongoDB Atlas cluster and
paste its connection string into `MONGO_URI`.

### 3. Set up Judge0 (the code execution engine)

This is a separate service — you don't write it, you run it.

```
# Windows: run this inside WSL (Ubuntu), or use Docker Desktop directly on Mac/Linux
wget https://github.com/judge0/judge0/releases/download/v1.13.1/judge0-v1.13.1.zip
unzip judge0-v1.13.1.zip
cd judge0-v1.13.1
docker-compose up -d
```

Check it's running: open `http://localhost:2358/docs` in your browser — you
should see Judge0's API docs. That confirms it's ready.

Your backend's `.env` should have `JUDGE0_URL=http://localhost:2358`
(that's the default).

### 4. Seed sample problems
```
node src/scripts/seed.js
```
This adds two simple problems ("Sum of Two Numbers", "Reverse a String") so
you have something to test against immediately.

### 5. Run the server
```
npm run dev
```
You should see `[db] MongoDB connected` and `[server] Online Judge API
running on port 5000`.

## Testing it (with Postman or curl) — before building any frontend

**1. Register a user:**
```
POST http://localhost:5000/api/auth/register
Body: { "username": "mihul", "email": "you@example.com", "password": "test1234" }
```
Copy the `token` from the response — you'll need it for the next steps.

**2. List problems:**
```
GET http://localhost:5000/api/problems
```

**3. Submit a solution** (use the token from step 1 as a Bearer token in the
Authorization header):
```
POST http://localhost:5000/api/submissions
Headers: Authorization: Bearer <token>
Body:
{
  "problemSlug": "sum-of-two-numbers",
  "language": "python",
  "code": "a, b = map(int, input().split())\nprint(a + b)"
}
```
This responds immediately with `{ submissionId, status: "Queued" }` — the
actual judging happens in the background via the queue.

**4. Check the result:**
```
GET http://localhost:5000/api/submissions/<submissionId>
Headers: Authorization: Bearer <token>
```
Poll this a couple times — status should move from `Queued` → `Judging` →
`Accepted` (or a failure status). Once you connect a frontend, you won't need
to poll — the Socket.io event does this in real time.

## What's next (Phase 2+)

Once this is running and you've confirmed a submission comes back
"Accepted", the next pieces are:
- React frontend: problem list, a code editor (Monaco Editor), submit button
- Socket.io client hookup for live status
- Leaderboard + your own rating algorithm refinement

Don't move to the frontend until you've successfully gotten one submission to
return "Accepted" end-to-end through Postman — that confirms the hardest
part (Judge0 + queue + DB) is solid before you add UI on top.
