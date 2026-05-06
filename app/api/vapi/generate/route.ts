import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { connectDB } from "@/lib/mongodb/db";
import Interview from "@/lib/models/Interview";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const { type, role, level, techstack, amount, userid } =
      await request.json();

    // 🔥 Generate questions từ AI
    const { text: questions } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${amount}.
        
        Return ONLY an array:
        ["Question 1", "Question 2"]
    `,
    });

    // 🔥 Parse questions
    let parsedQuestions: string[] = [];
    try {
      parsedQuestions = JSON.parse(questions);
    } catch {
      console.log("Parse error, fallback questions");
      parsedQuestions = [questions];
    }

    // 🔥 Connect Mongo
    await connectDB();

    // 🔥 Save interview
    const interview = await Interview.create({
      role,
      type,
      level,
      techstack: techstack.split(","),
      questions: parsedQuestions,
      userId: userid,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    });

    return Response.json({
      success: true,
      interviewId: interview._id,
    });
  } catch (error) {
    console.error("❌ GENERATE ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to generate interview",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({
    success: true,
    message: "VAPI route working",
  });
}