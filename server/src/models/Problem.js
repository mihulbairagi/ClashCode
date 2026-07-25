import mongoose from 'mongoose'

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isSample: { type: Boolean, default: false },
  },
  { _id: false }
)

const problemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    tags: { type: [String], default: [] },
    timeLimitMs: { type: Number, default: 1000 },
    memoryLimitKb: { type: Number, default: 65536 },
    ratingPoints: { type: Number, default: 50 },
    testCases: { type: [testCaseSchema], default: [] },
  },
  { timestamps: true }
)

export default mongoose.model('Problem', problemSchema)
