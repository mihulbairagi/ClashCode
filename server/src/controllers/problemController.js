import Problem from '../models/Problem.js'

export async function listProblems(req, res) {
  const problems = await Problem.find().select('title slug difficulty tags ratingPoints')
  res.json(problems)
}

export async function getProblem(req, res) {
  const problem = await Problem.findOne({ slug: req.params.slug })
  if (!problem) return res.status(404).json({ error: 'Problem not found' })

  // only send sample test cases to the client — hidden ones stay server-side
  const sampleTestCases = problem.testCases.filter((tc) => tc.isSample)
  res.json({
    id: problem._id,
    title: problem.title,
    slug: problem.slug,
    description: problem.description,
    difficulty: problem.difficulty,
    tags: problem.tags,
    timeLimitMs: problem.timeLimitMs,
    memoryLimitKb: problem.memoryLimitKb,
    sampleTestCases,
  })
}

export async function createProblem(req, res) {
  try {
    const problem = await Problem.create(req.body)
    res.status(201).json(problem)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
}
