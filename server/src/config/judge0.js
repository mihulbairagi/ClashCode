import axios from 'axios'

// Using Piston (https://github.com/engineer-man/piston) — a free, public,
// no-signup, no-API-key code execution engine. Swapped in to replace a
// self-hosted Judge0 instance because Judge0's isolate sandbox needs
// privileged/cgroup access that nested containers (like GitHub Codespaces)
// don't reliably expose. Piston runs on Piston's own infra, so nothing needs
// to be sandboxed locally.
const PISTON_URL = process.env.PISTON_URL || 'https://emkc.org/api/v2/piston/execute'

// language key -> { language, version } as expected by Piston's /execute API
const PISTON_RUNTIMES = {
  cpp: { language: 'cpp', version: '10.2.0' },
  python: { language: 'python', version: '3.10.0' },
  javascript: { language: 'javascript', version: '18.15.0' },
  java: { language: 'java', version: '15.0.2' },
}

// Kept as LANGUAGE_IDS for compatibility with judgeQueue.js — values are now
// Piston language keys instead of Judge0's numeric IDs.
export const LANGUAGE_IDS = {
  cpp: 'cpp',
  python: 'python',
  javascript: 'javascript',
  java: 'java',
}

const FILENAME_BY_LANGUAGE = {
  cpp: 'main.cpp',
  python: 'main.py',
  javascript: 'main.js',
  java: 'Main.java',
}

/**
 * Runs code against a single test case using Piston, and returns a
 * Judge0-shaped result object so judgeQueue.js doesn't need to change:
 *   { status: { description }, time, memory, stdout, stderr, compile_output }
 */
export async function runOnJudge0({ code, languageId, stdin, expectedOutput, timeLimitMs }) {
  const runtime = PISTON_RUNTIMES[languageId]
  if (!runtime) {
    return { status: { description: 'Runtime Error' }, stderr: `Unsupported language: ${languageId}` }
  }

  const { data } = await axios.post(
    PISTON_URL,
    {
      language: runtime.language,
      version: runtime.version,
      files: [{ name: FILENAME_BY_LANGUAGE[languageId] || 'main', content: code }],
      stdin: stdin || '',
      run_timeout: timeLimitMs || 5000,
    },
    { headers: { 'Content-Type': 'application/json' } }
  )

  // Compilation error (cpp/java)
  if (data.compile && data.compile.code !== 0) {
    return {
      status: { description: 'Compilation Error' },
      compile_output: data.compile.stderr || data.compile.output,
      time: 0,
      memory: 0,
    }
  }

  const run = data.run || {}
  const actualOutput = (run.stdout || '').trim()
  const expected = (expectedOutput || '').trim()

  let description = 'Accepted'
  if (run.signal) {
    description = 'Time Limit Exceeded'
  } else if (run.code !== 0) {
    description = 'Runtime Error'
  } else if (actualOutput !== expected) {
    description = 'Wrong Answer'
  }

  return {
    status: { description },
    stdout: run.stdout,
    stderr: run.stderr,
    time: 0,
    memory: 0,
  }
}

/** Maps our own status.description (see above) to the internal Submission status enum. */
export function mapJudge0Status(statusDescription) {
  if (statusDescription === 'Accepted') return 'Accepted'
  if (statusDescription === 'Wrong Answer') return 'Wrong Answer'
  if (statusDescription === 'Time Limit Exceeded') return 'Time Limit Exceeded'
  if (statusDescription === 'Runtime Error') return 'Runtime Error'
  if (statusDescription === 'Compilation Error') return 'Compilation Error'
  return 'Runtime Error'
}
