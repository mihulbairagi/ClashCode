import { Router } from 'express'
import { listProblems, getProblem } from '../controllers/problemController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listProblems)
router.get('/:slug', requireAuth, getProblem)

export default router
