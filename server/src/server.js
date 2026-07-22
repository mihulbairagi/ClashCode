import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

import { connectDB } from './config/db.js'
import { attachSocketServer } from './services/judgeQueue.js'

import authRoutes from './routes/authRoutes.js'
import problemRoutes from './routes/problemRoutes.js'
import submissionRoutes from './routes/submissionRoutes.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || '*' }))
app.use(express.json())

app.get('/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/problems', problemRoutes)
app.use('/api/submissions', submissionRoutes)

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL || '*' },
})

// each connected client joins a room named after their userId, so we can
// push submission updates to exactly the right browser tab
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    socket.userId = payload.userId
    next()
  } catch {
    next(new Error('Unauthorized socket connection'))
  }
})

io.on('connection', (socket) => {
  socket.join(`user:${socket.userId}`)
  socket.on('disconnect', () => {})
})

attachSocketServer(io)

const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()
  httpServer.listen(PORT, () => {
    console.log(`[server] Online Judge API running on port ${PORT}`)
  })
}

start()
