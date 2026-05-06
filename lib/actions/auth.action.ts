"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/mongodb/db";
import User from "@/lib/models/User";

// 🔥 GET CURRENT USER
export async function getCurrentUser(): Promise<User | null> {
  try {
    const token = cookies().get("token")?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
    };

    await connectDB();

    const user = await User.findById(decoded.id).lean();

    if (!user) return null;

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
  } catch (error) {
    return null;
  }
}

// 🔥 CHECK AUTH
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return !!user;
}

// 🔥 LOGOUT
export async function signOut() {
  cookies().delete("token");
}