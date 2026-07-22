import { Router } from 'express'
import { createSubmission, getSubmission, listMySubmissions } from '../controllers/submissionController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.post('/', requireAuth, createSubmission)
router.get('/mine', requireAuth, listMySubmissions)
router.get('/:id', requireAuth, getSubmission)

export default router
