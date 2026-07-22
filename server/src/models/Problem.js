import mongoose from 'mongoose'

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isSample: { type: Boolean, default: false }, // sample cases are shown to the user
  },
  { _id: false }
)

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    tags: [{ type: String }],
    timeLimitMs: { type: Number, default: 2000 },
    memoryLimitKb: { type: Number, default: 128000 },
    testCases: [testCaseSchema],
    ratingPoints: { type: Number, default: 100 }, // how much rating this problem is worth
  },
  { timestamps: true }
)

export default mongoose.model('Problem', problemSchema)
