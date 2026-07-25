# ClashCode — Backend + Frontend (Phase 2)

Backend (auth, problems, submissions, Wandbox judging, Socket.io live
updates) plus a React + Monaco editor frontend.

## Deploy in Codespaces

### 1. Add these files to your repo
Drop `client/` folder, plus the updated `server/` files (socket.js is
new, judgeQueue.js and server.js changed) into your Codespaces
workspace, same way as before (upload/drag-drop into VS Code
Explorer).

### 2. Start the backend (Terminal 1)
```bash
cd /workspaces/ClashCode
chmod +x start.sh
./start.sh
```
This starts MongoDB, installs deps, seeds problems, and runs the API
on port 5000. Make sure port 5000 is set to **Public** in the PORTS tab.

### 3. Start the frontend (Terminal 2 — new tab)
```bash
cd /workspaces/ClashCode/client
cp .env.example .env
```
Edit `client/.env` and set `VITE_API_URL` to your port-5000 Codespaces
URL (the same one you've been using for `$URL`), e.g.:
```
VITE_API_URL=https://laughing-invention-9794746rq446h76v5-5000.app.github.dev
```
Then:
```bash
npm install
npm run dev
```
Vite will print a local URL (usually port 5173) — make **that** port
Public too in the PORTS tab, then open it (Codespaces will give you a
forwarded browser URL).

### 4. Commit and push
```bash
cd /workspaces/ClashCode
git add -A
git commit -m "Phase 2: React + Monaco frontend, Socket.io live submission updates"
git push origin main
```

## What's new in the backend
- `server/src/services/socket.js` — shared Socket.io instance
- `server/src/services/judgeQueue.js` — now emits a `submissionUpdate`
  event (via the submission's own room) every time status changes
- `server/src/server.js` — wires the io instance in, adds a
  `joinSubmission` event so each client only gets updates for its own
  submission

## What's in the frontend
- Register / Login (JWT stored in localStorage)
- Problems list
- Problem detail: description + sample test cases on the left, Monaco
  editor + language picker + submit button on the right
- Live verdict: after submitting, the page joins a Socket.io room for
  that submission and the status pill updates in real time
  (Queued → Judging → Accepted/Wrong Answer/etc.) — no polling needed
