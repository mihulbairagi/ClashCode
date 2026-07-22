import axios from 'axios'

const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358'

// Judge0 language IDs (from Judge0's /languages endpoint) — add more as needed
export const LANGUAGE_IDS = {
  cpp: 54, // C++ (GCC 9.2.0)
  python: 71, // Python 3.8.1
  javascript: 63, // JavaScript (Node.js 12.14.0)
  java: 62, // Java (OpenJDK 13.0.1)
}

/**
 * Submits code + a single test case to Judge0 and waits (synchronously, via
 * Judge0's wait=true param) for the result.
 */
export async function runOnJudge0({ code, languageId, stdin, expectedOutput, timeLimitMs, memoryLimitKb }) {
  const { data } = await axios.post(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
    {
      source_code: code,
      language_id: languageId,
      stdin,
      expected_output: expectedOutput,
      cpu_time_limit: (timeLimitMs || 2000) / 1000,
      memory_limit: memoryLimitKb || 128000,
    },
    { headers: { 'Content-Type': 'application/json' } }
  )
  return data
  // data.status.description will be one of:
  // 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error (...)',
  // 'Compilation Error', etc. See Judge0 docs for the full status table.
}

/** Maps a Judge0 status description to our internal Submission status enum. */
export function mapJudge0Status(judge0StatusDescription) {
  if (judge0StatusDescription === 'Accepted') return 'Accepted'
  if (judge0StatusDescription === 'Wrong Answer') return 'Wrong Answer'
  if (judge0StatusDescription === 'Time Limit Exceeded') return 'Time Limit Exceeded'
  if (judge0StatusDescription?.startsWith('Runtime Error')) return 'Runtime Error'
  if (judge0StatusDescription === 'Compilation Error') return 'Compilation Error'
  return 'Runtime Error'
}
