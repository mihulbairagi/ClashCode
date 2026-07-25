import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { connectDB } from './config/db.js'
import { setIO } from './services/socket.js'
import authRoutes from './routes/authRoutes.js'
import problemRoutes from './routes/problemRoutes.js'
import submissionRoutes from './routes/submissionRoutes.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || '*' }))
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'ClashCode Online Judge API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/problems', problemRoutes)
app.use('/api/submissions', submissionRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

const server = http.createServer(app)
const io = new SocketIOServer(server, {
  cors: { origin: process.env.CLIENT_URL || '*' },
})

setIO(io)

io.on('connection', (socket) => {
  console.log(`[socket] client connected: ${socket.id}`)

  // Client joins a room named after the submission it cares about,
  // so we can push status updates to just that client.
  socket.on('joinSubmission', (submissionId) => {
    socket.join(`submission:${submissionId}`)
  })

  socket.on('disconnect', () => {
    console.log(`[socket] client disconnected: ${socket.id}`)
  })
})

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`[server] ClashCode API running on port ${PORT}`)
    })
  })
  .catch((err) => {
    console.error('[db] Failed to connect to MongoDB:', err.message)
    process.exit(1)
  })
