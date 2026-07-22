import Submission from '../models/Submission.js'
import Problem from '../models/Problem.js'
import { enqueueSubmission } from '../services/judgeQueue.js'

export async function createSubmission(req, res) {
  try {
    const { problemSlug, code, language } = req.body
    if (!problemSlug || !code || !language) {
      return res.status(400).json({ error: 'problemSlug, code, and language are required' })
    }

    const problem = await Problem.findOne({ slug: problemSlug })
    if (!problem) return res.status(404).json({ error: 'Problem not found' })

    const submission = await Submission.create({
      user: req.userId,
      problem: problem._id,
      code,
      language,
      status: 'Queued',
    })

    enqueueSubmission(submission._id)

    // respond immediately — client listens on the socket for status updates
    res.status(202).json({ submissionId: submission._id, status: 'Queued' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export async function getSubmission(req, res) {
  const submission = await Submission.findById(req.params.id)
  if (!submission) return res.status(404).json({ error: 'Submission not found' })
  if (submission.user.toString() !== req.userId) {
    return res.status(403).json({ error: 'Not your submission' })
  }
  res.json(submission)
}

export async function listMySubmissions(req, res) {
  const submissions = await Submission.find({ user: req.userId })
    .populate('problem', 'title slug')
    .sort({ createdAt: -1 })
    .limit(50)
  res.json(submissions)
}
