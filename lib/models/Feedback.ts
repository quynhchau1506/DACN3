import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema({
  interviewId: String,
  userId: String,
  totalScore: Number,
  categoryScores: Array,
  strengths: [String],
  areasForImprovement: [String],
  finalAssessment: String,
  createdAt: String,
});

export default mongoose.models.Feedback ||
  mongoose.model("Feedback", FeedbackSchema);