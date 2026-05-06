import { connectDB } from "@/lib/mongodb/db";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // 1. Connect DB
    await connectDB();

    // 2. Check user
    const user = await User.findOne({ email });
    if (!user) {
      return Response.json({
        success: false,
        message: "User not found",
      });
    }

    // 3. Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return Response.json({
        success: false,
        message: "Wrong password",
      });
    }

    // 4. Create JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    // 🔥 5. SET COOKIE ĐÚNG CÁCH (QUAN TRỌNG NHẤT)
    return new Response(
      JSON.stringify({
        success: true,
        message: "Login success",
      }),
      {
        status: 200,
        headers: {
          "Set-Cookie": `token=${token}; Path=/; HttpOnly; Max-Age=${
            60 * 60 * 24 * 7
          }; SameSite=Lax`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return Response.json({
      success: false,
      message: "Login error",
    });
  }
}