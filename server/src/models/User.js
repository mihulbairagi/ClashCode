import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    rating: { type: Number, default: 1200 },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
