import { Router } from 'express'
import { listProblems, getProblem, createProblem } from '../controllers/problemController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.get('/', listProblems)
router.get('/:slug', getProblem)
router.post('/', requireAuth, createProblem)

export default router
