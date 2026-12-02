import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const students = await sql`
      SELECT student_id, name, email, password_hash, role
      FROM students
      WHERE email = ${email}
      LIMIT 1
    `;

    if (students.length === 0) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const student = students[0];

    const passwordIsValid = await verifyPassword(
      password,
      student.password_hash
    );

    if (!passwordIsValid) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (student.role !== "student" && student.role !== "admin") {
      return NextResponse.json(
        { message: "Invalid account role." },
        { status: 403 }
      );
    }

    await createSession({
      studentId: student.student_id,
      role: student.role,
    });

    return NextResponse.json({
      message: "Login successful.",
      user: {
        id: student.student_id,
        name: student.name,
        email: student.email,
        role: student.role,
      },
      redirectTo: student.role === "admin" ? "/admin" : "/dashboard",
    });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { message: "Unable to log in. Please try again." },
      { status: 500 }
    );
  }
}