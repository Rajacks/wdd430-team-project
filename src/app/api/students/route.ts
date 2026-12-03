
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "student") {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Confirm the account is still an active student.
    const currentStudent = await sql`
      SELECT student_id
      FROM students
      WHERE student_id = ${session.studentId}
        AND role = 'student'
      LIMIT 1
    `;

    if (currentStudent.length === 0) {
      return NextResponse.json(
        { message: "Student account not found." },
        { status: 403 }
      );
    }

    // Retrieve other registered students and their courses.
    const students = await sql`
      SELECT
        s.student_id,
        s.name,
        s.email,
        s.program,
        s.bio,
        COALESCE(
          STRING_AGG(DISTINCT c.course_code, ', '),
          ''
        ) AS courses
      FROM students s
      LEFT JOIN enrollments e
        ON e.student_id = s.student_id
      LEFT JOIN courses c
        ON c.course_id = e.course_id
      WHERE s.role = 'student'
        AND s.student_id <> ${session.studentId}
      GROUP BY
        s.student_id,
        s.name,
        s.email,
        s.program,
        s.bio
      ORDER BY s.name ASC
    `;

    return NextResponse.json({ students });
  } catch (error) {
    console.error("Students GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve students." },
      { status: 500 }
    );
  }
}
