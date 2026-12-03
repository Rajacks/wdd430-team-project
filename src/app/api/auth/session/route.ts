
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ authenticated: false });
    }

    const users = await sql`
      SELECT name, role
      FROM students
      WHERE student_id = ${session.studentId}
      LIMIT 1
    `;

    if (users.length === 0) {
      return NextResponse.json({ authenticated: false });
    }

    const user = users[0];

    if (user.role !== "admin" && user.role !== "student") {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Session check error:", error);

    return NextResponse.json(
      { message: "Unable to check session." },
      { status: 500 }
    );
  }
}
