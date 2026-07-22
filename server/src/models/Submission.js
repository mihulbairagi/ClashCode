import mongoose from 'mongoose'

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    code: { type: String, required: true },
    language: { type: String, required: true }, // e.g. 'cpp', 'python', 'javascript'
    status: {
      type: String,
      enum: ['Queued', 'Judging', 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'],
      default: 'Queued',
    },
    runtimeMs: { type: Number },
    memoryKb: { type: Number },
    failedTestCaseIndex: { type: Number }, // which test case it failed on, if any
  },
  { timestamps: true }
)

export default mongoose.model('Submission', submissionSchema)
