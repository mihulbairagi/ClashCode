import axios from 'axios'

// Using Wandbox (https://wandbox.org) — a free, public, no-signup, no-API-key
// code compilation/execution service running since 2013. Swapped in after
// Piston's public API went whitelist-only (Feb 2026), and self-hosted Judge0
// needs privileged/cgroup access GitHub Codespaces doesn't reliably expose.
const WANDBOX_URL = 'https://wandbox.org/api/compile.json'

// language key -> Wandbox compiler name
const WANDBOX_COMPILERS = {
  python: 'cpython-3.14.0',
  cpp: 'gcc-13.2.0',
  javascript: 'nodejs-20.17.0',
  java: 'openjdk-jdk-22+36',
}

// Kept as LANGUAGE_IDS for compatibility with judgeQueue.js
export const LANGUAGE_IDS = {
  cpp: 'cpp',
  python: 'python',
  javascript: 'javascript',
  java: 'java',
}

/**
 * Runs code against a single test case using Wandbox, and returns a
 * Judge0-shaped result object so judgeQueue.js doesn't need to change:
 *   { status: { description }, time, memory, stdout, stderr, compile_output }
 */
export async function runOnJudge0({ code, languageId, stdin, expectedOutput, timeLimitMs }) {
  const compiler = WANDBOX_COMPILERS[languageId]
  if (!compiler) {
    return { status: { description: 'Runtime Error' }, stderr: `Unsupported language: ${languageId}` }
  }

  const { data } = await axios.post(
    WANDBOX_URL,
    {
      compiler,
      code,
      stdin: stdin || '',
      save: false,
    },
    { headers: { 'Content-Type': 'application/json' } }
  )

  // Compile error: compiler_error present but the program never produced output
  const neverRan = data.program_output === undefined && data.program_message === undefined
  if (data.compiler_error && neverRan) {
    return {
      status: { description: 'Compilation Error' },
      compile_output: data.compiler_error,
      time: 0,
      memory: 0,
    }
  }

  const actualOutput = (data.program_output || '').trim()
  const expected = (expectedOutput || '').trim()

  let description = 'Accepted'
  if (data.signal) {
    description = 'Time Limit Exceeded'
  } else if (data.status && data.status !== '0') {
    description = 'Runtime Error'
  } else if (actualOutput !== expected) {
    description = 'Wrong Answer'
  }

  return {
    status: { description },
    stdout: data.program_output,
    stderr: data.program_error,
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
