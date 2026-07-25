import Submission from '../models/Submission.js'
import Problem from '../models/Problem.js'
import { runOnJudge0, mapJudge0Status, LANGUAGE_IDS } from '../config/judge0.js'

const queue = []
let processing = false

export function enqueueSubmission(submissionId) {
  queue.push(submissionId)
  processNext()
}

async function processNext() {
  if (processing) return
  if (queue.length === 0) return

  processing = true
  const submissionId = queue.shift()

  try {
    await judgeSubmission(submissionId)
  } catch (err) {
    console.error(`[queue] Failed to judge submission ${submissionId}`, err.message)
    await Submission.findByIdAndUpdate(submissionId, { status: 'Runtime Error' })
  } finally {
    processing = false
    processNext()
  }
}

async function judgeSubmission(submissionId) {
  const submission = await Submission.findById(submissionId)
  if (!submission) return

  submission.status = 'Judging'
  await submission.save()

  const problem = await Problem.findById(submission.problem)
  if (!problem) {
    submission.status = 'Runtime Error'
    await submission.save()
    return
  }

  const languageId = LANGUAGE_IDS[submission.language]
  if (!languageId) {
    submission.status = 'Runtime Error'
    await submission.save()
    return
  }

  let worstStatus = 'Accepted'
  let maxRuntime = 0
  let maxMemory = 0

  const testCases = problem.testCases.length > 0 ? problem.testCases : []

  for (const testCase of testCases) {
    const result = await runOnJudge0({
      code: submission.code,
      languageId,
      stdin: testCase.input,
      expectedOutput: testCase.expectedOutput,
      timeLimitMs: problem.timeLimitMs,
    })

    const status = mapJudge0Status(result.status?.description)
    maxRuntime = Math.max(maxRuntime, result.time || 0)
    maxMemory = Math.max(maxMemory, result.memory || 0)

    if (status !== 'Accepted') {
      worstStatus = status
      break
    }
  }

  submission.status = worstStatus
  submission.runtimeMs = maxRuntime
  submission.memoryKb = maxMemory
  await submission.save()
}
