import mongoose from "mongoose";

const InterviewSchema = new mongoose.Schema({
  role: String,
  type: String,
  level: String,
  techstack: [String],
  questions: [String],
  userId: String,
  finalized: Boolean,
  createdAt: String,
});

export default mongoose.models.Interview ||
  mongoose.model("Interview", InterviewSchema);