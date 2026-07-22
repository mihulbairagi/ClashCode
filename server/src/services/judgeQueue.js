import Submission from '../models/Submission.js'
import Problem from '../models/Problem.js'
import User from '../models/User.js'
import { runOnJudge0, mapJudge0Status, LANGUAGE_IDS } from '../config/judge0.js'

/**
 * Simple in-memory FIFO queue with a single worker.
 *
 * Why a queue at all: without it, every submit request would run judging
 * synchronously inside the HTTP request — if 50 users submit at once, the
 * server tries to fire 50 concurrent Judge0 calls and either the server or
 * Judge0 falls over. Queuing means submissions are accepted instantly
 * (status: "Queued") and processed one at a time (or with limited
 * concurrency), so the system stays responsive under load.
 *
 * This in-memory version is intentionally simple for learning/demo purposes.
 * In production you'd swap this for Redis + BullMQ (or similar) so the queue
 * survives server restarts and can be processed by multiple worker
 * processes/machines — the enqueue/process interface below is written so
 * that swap is a small change, not a rewrite.
 */

const queue = []
let isProcessing = false
let ioInstance = null

export function attachSocketServer(io) {
  ioInstance = io
}

export function enqueueSubmission(submissionId) {
  queue.push(submissionId)
  processQueue()
}

async function processQueue() {
  if (isProcessing) return
  isProcessing = true

  while (queue.length > 0) {
    const submissionId = queue.shift()
    try {
      await judgeSubmission(submissionId)
    } catch (err) {
      console.error('[queue] Failed to judge submission', submissionId, err.message)
    }
  }

  isProcessing = false
}

async function judgeSubmission(submissionId) {
  const submission = await Submission.findById(submissionId)
  if (!submission) return

  submission.status = 'Judging'
  await submission.save()
  emitStatus(submission)

  const problem = await Problem.findById(submission.problem)
  const languageId = LANGUAGE_IDS[submission.language]

  let worstStatus = 'Accepted'
  let maxRuntime = 0
  let maxMemory = 0

  for (let i = 0; i < problem.testCases.length; i++) {
    const tc = problem.testCases[i]
    const result = await runOnJudge0({
      code: submission.code,
      languageId,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      timeLimitMs: problem.timeLimitMs,
      memoryLimitKb: problem.memoryLimitKb,
    })

    const status = mapJudge0Status(result.status?.description)
    maxRuntime = Math.max(maxRuntime, parseFloat(result.time || 0) * 1000)
    maxMemory = Math.max(maxMemory, result.memory || 0)

    if (status !== 'Accepted') {
      worstStatus = status
      submission.failedTestCaseIndex = i
      break // stop at first failing test case, like real judges do
    }
  }

  submission.status = worstStatus
  submission.runtimeMs = maxRuntime
  submission.memoryKb = maxMemory
  await submission.save()
  emitStatus(submission)

  if (worstStatus === 'Accepted') {
    await updateUserOnAccept(submission.user, problem)
  }
}

async function updateUserOnAccept(userId, problem) {
  const user = await User.findById(userId)
  if (!user) return
  const alreadySolved = user.solvedProblems.some((p) => p.toString() === problem._id.toString())
  if (!alreadySolved) {
    user.solvedProblems.push(problem._id)
    // simple rating bump — a real Elo-style formula can replace this later
    user.rating += problem.ratingPoints
    await user.save()
  }
}

function emitStatus(submission) {
  if (!ioInstance) return
  ioInstance.to(`user:${submission.user}`).emit('submission:update', {
    submissionId: submission._id.toString(),
    status: submission.status,
    runtimeMs: submission.runtimeMs,
    memoryKb: submission.memoryKb,
  })
}
