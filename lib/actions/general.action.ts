"use server";

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { connectDB } from "@/lib/mongodb/db";
import Interview from "@/lib/models/Interview";
import Feedback from "@/lib/models/Feedback";
import { feedbackSchema } from "@/constants";


// =============================
// 🔥 CREATE FEEDBACK
// =============================
export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId } = params;

  try {
    await connectDB();

    const formattedTranscript = transcript
      .map(
        (sentence) => `- ${sentence.role}: ${sentence.content}\n`
      )
      .join("");

    const { object } = await generateObject({
      model: google("gemini-2.0-flash-001", {
        structuredOutputs: false,
      }),
      schema: feedbackSchema,
      prompt: `
        You are an AI interviewer analyzing a mock interview.

        Transcript:
        ${formattedTranscript}

        Score from 0–100:
        - Communication Skills
        - Technical Knowledge
        - Problem-Solving
        - Cultural Fit
        - Confidence
      `,
    });

    let feedback;

    if (feedbackId) {
      feedback = await Feedback.findByIdAndUpdate(
        feedbackId,
        {
          interviewId,
          userId,
          totalScore: object.totalScore,
          categoryScores: object.categoryScores,
          strengths: object.strengths,
          areasForImprovement: object.areasForImprovement,
          finalAssessment: object.finalAssessment,
          createdAt: new Date().toISOString(),
        },
        { new: true }
      );
    } else {
      feedback = await Feedback.create({
        interviewId,
        userId,
        totalScore: object.totalScore,
        categoryScores: object.categoryScores,
        strengths: object.strengths,
        areasForImprovement: object.areasForImprovement,
        finalAssessment: object.finalAssessment,
        createdAt: new Date().toISOString(),
      });
    }

    return {
      success: true,
      feedbackId: feedback._id.toString(),
    };
  } catch (error) {
    console.error("❌ FEEDBACK ERROR:", error);
    return { success: false };
  }
}


// =============================
// 🔥 GET INTERVIEW BY ID
// =============================
export async function getInterviewById(id: string): Promise<Interview | null> {
  await connectDB();

  const interview = await Interview.findById(id).lean();

  if (!interview) return null;

  return {
    id: interview._id.toString(),
    ...interview,
  } as Interview;
}


// =============================
// 🔥 GET FEEDBACK
// =============================
export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  await connectDB();

  const feedback = await Feedback.findOne({
    interviewId,
    userId,
  }).lean();

  if (!feedback) return null;

  return {
    id: feedback._id.toString(),
    ...feedback,
  } as Feedback;
}


// =============================
// 🔥 GET ALL INTERVIEWS (OTHER USERS)
// =============================
export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[]> {
  const { userId, limit = 20 } = params;

  await connectDB();

  const interviews = await Interview.find({
    finalized: true,
    userId: { $ne: userId },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return interviews.map((item) => ({
    id: item._id.toString(),
    ...item,
  })) as Interview[];
}


// =============================
// 🔥 GET USER INTERVIEWS
// =============================
export async function getInterviewsByUserId(
  userId: string
): Promise<Interview[]> {
  await connectDB();

  const interviews = await Interview.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  return interviews.map((item) => ({
    id: item._id.toString(),
    ...item,
  })) as Interview[];
}