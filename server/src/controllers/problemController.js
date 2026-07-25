import Problem from '../models/Problem.js'

export async function listProblems(req, res) {
  const problems = await Problem.find({}, 'slug title difficulty tags ratingPoints').sort({ createdAt: 1 })
  res.json(problems)
}

export async function getProblem(req, res) {
  const problem = await Problem.findOne({ slug: req.params.slug })
  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' })
  }

  // Only expose sample test cases publicly; hidden ones stay hidden
  const sampleTestCases = problem.testCases.filter((tc) => tc.isSample)

  res.json({
    id: problem._id,
    slug: problem.slug,
    title: problem.title,
    description: problem.description,
    difficulty: problem.difficulty,
    tags: problem.tags,
    timeLimitMs: problem.timeLimitMs,
    memoryLimitKb: problem.memoryLimitKb,
    sampleTestCases,
  })
}
