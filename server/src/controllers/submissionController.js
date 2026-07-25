import Submission from '../models/Submission.js'
import Problem from '../models/Problem.js'
import { LANGUAGE_IDS } from '../config/judge0.js'
import { enqueueSubmission } from '../services/judgeQueue.js'

export async function createSubmission(req, res) {
  try {
    const { problemSlug, code, language } = req.body
    if (!problemSlug || !code || !language) {
      return res.status(400).json({ error: 'problemSlug, code and language are required' })
    }

    if (!LANGUAGE_IDS[language]) {
      return res.status(400).json({ error: `Unsupported language: ${language}` })
    }

    const problem = await Problem.findOne({ slug: problemSlug })
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' })
    }

    const submission = await Submission.create({
      user: req.userId,
      problem: problem._id,
      code,
      language,
      status: 'Queued',
    })

    enqueueSubmission(submission._id)

    res.status(202).json({ submissionId: submission._id, status: submission.status })
  } catch (err) {
    res.status(500).json({ error: 'Failed to create submission', details: err.message })
  }
}

export async function getSubmission(req, res) {
  const submission = await Submission.findById(req.params.id)
  if (!submission) {
    return res.status(404).json({ error: 'Submission not found' })
  }
  if (String(submission.user) !== String(req.userId)) {
    return res.status(403).json({ error: 'Not your submission' })
  }
  res.json(submission)
}
