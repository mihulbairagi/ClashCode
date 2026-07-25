# ClashCode Backend — Clean Rebuild

Fully rewritten and verified backend (auth, problems, submissions, judging
via Wandbox). All files syntax-checked; server boot and DB-connection
error-handling verified locally before hand-off.

## Deploy in Codespaces (fresh)

1. In your Codespaces terminal, back up and clear the old server folder,
   then drop these files in (see upload instructions from Claude).
2. Run:
   ```bash
   chmod +x start.sh
   ./start.sh
   ```
   This starts MongoDB (Docker), installs deps, seeds two sample problems
   (`sum-of-two-numbers`, `reverse-a-string`), and starts the API on port 5000.
3. Make port 5000 **Public** in the PORTS tab.
4. Commit and push:
   ```bash
   git add -A
   git commit -m "Clean rebuild: auth, problems, submissions, Wandbox judging"
   git push origin main
   ```

## Test end-to-end

```bash
export URL="<your codespaces port-5000 URL>"

# Register
curl -s -X POST "$URL/api/auth/register" -H "Content-Type: application/json" \
  -d '{"username":"tester","email":"tester@test.com","password":"test1234"}'

# Login (grab the token)
export TOKEN=$(curl -s -X POST "$URL/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"tester@test.com","password":"test1234"}' | python3 -c "import json,sys;print(json.load(sys.stdin)['token'])")

# Submit a correct solution
export SUBID=$(curl -s -X POST "$URL/api/submissions" -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"problemSlug":"sum-of-two-numbers","language":"python","code":"a,b=map(int,input().split()); print(a+b)"}' \
  | python3 -c "import json,sys;print(json.load(sys.stdin)['submissionId'])")

# Check result (wait a couple seconds first)
sleep 3
curl -s "$URL/api/submissions/$SUBID" -H "Authorization: Bearer $TOKEN"
```

Expected: `"status":"Accepted"`.
