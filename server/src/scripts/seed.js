import 'dotenv/config'
import { connectDB } from '../config/db.js'
import Problem from '../models/Problem.js'
import mongoose from 'mongoose'

const problems = [
  {
    title: 'Sum of Two Numbers',
    slug: 'sum-of-two-numbers',
    description:
      'Read two space-separated integers A and B from stdin and print their sum.\n\nInput: "3 5"\nOutput: "8"',
    difficulty: 'Easy',
    tags: ['math', 'basics'],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    ratingPoints: 50,
    testCases: [
      { input: '3 5', expectedOutput: '8', isSample: true },
      { input: '10 20', expectedOutput: '30', isSample: true },
      { input: '-4 4', expectedOutput: '0', isSample: false },
      { input: '1000000 2000000', expectedOutput: '3000000', isSample: false },
    ],
  },
  {
    title: 'Reverse a String',
    slug: 'reverse-a-string',
    description: 'Read a string from stdin and print it reversed.\n\nInput: "hello"\nOutput: "olleh"',
    difficulty: 'Easy',
    tags: ['strings', 'basics'],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    ratingPoints: 50,
    testCases: [
      { input: 'hello', expectedOutput: 'olleh', isSample: true },
      { input: 'racecar', expectedOutput: 'racecar', isSample: true },
      { input: 'a', expectedOutput: 'a', isSample: false },
    ],
  },
]

async function seed() {
  await connectDB()
  for (const p of problems) {
    await Problem.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true })
    console.log(`[seed] upserted: ${p.slug}`)
  }
  await mongoose.disconnect()
  console.log('[seed] done')
}

seed()
