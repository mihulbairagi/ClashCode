import 'dotenv/config'
import { connectDB } from './config/db.js'
import Problem from './models/Problem.js'
import mongoose from 'mongoose'

const problems = [
  {
    slug: 'sum-of-two-numbers',
    title: 'Sum of Two Numbers',
    description: 'Read two space-separated integers A and B from stdin and print their sum.\n\nInput: "3 5"\nOutput: "8"',
    difficulty: 'Easy',
    tags: ['math', 'basics'],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    ratingPoints: 50,
    testCases: [
      { input: '3 5', expectedOutput: '8', isSample: true },
      { input: '10 20', expectedOutput: '30', isSample: true },
      { input: '-4 9', expectedOutput: '5', isSample: false },
      { input: '0 0', expectedOutput: '0', isSample: false },
    ],
  },
  {
    slug: 'reverse-a-string',
    title: 'Reverse a String',
    description: 'Read a single line string from stdin and print it reversed.\n\nInput: "hello"\nOutput: "olleh"',
    difficulty: 'Easy',
    tags: ['strings', 'basics'],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    ratingPoints: 50,
    testCases: [
      { input: 'hello', expectedOutput: 'olleh', isSample: true },
      { input: 'ClashCode', expectedOutput: 'edoCshalC', isSample: true },
      { input: 'a', expectedOutput: 'a', isSample: false },
    ],
  },
]

async function seed() {
  await connectDB()

  for (const p of problems) {
    await Problem.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true })
    console.log(`[seed] Upserted problem: ${p.slug}`)
  }

  console.log('[seed] Done.')
  await mongoose.disconnect()
  process.exit(0)
}

seed().catch((err) => {
  console.error('[seed] Failed:', err.message)
  process.exit(1)
})
