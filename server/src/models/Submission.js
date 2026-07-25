import mongoose from 'mongoose'

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    status: {
      type: String,
      enum: [
        'Queued',
        'Judging',
        'Accepted',
        'Wrong Answer',
        'Time Limit Exceeded',
        'Runtime Error',
        'Compilation Error',
      ],
      default: 'Queued',
    },
    runtimeMs: { type: Number, default: 0 },
    memoryKb: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('Submission', submissionSchema)
