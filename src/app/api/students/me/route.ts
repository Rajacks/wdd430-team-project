
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

async function getCurrentStudent() {
  const session = await getSession();

  if (!session || session.role !== "student") {
    return null;
  }

  const students = await sql`
    SELECT student_id
    FROM students
    WHERE student_id = ${session.studentId}
      AND role = 'student'
    LIMIT 1
  `;

  return students.length > 0 ? session.studentId : null;
}

export async function GET() {
  try {
    const studentId = await getCurrentStudent();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const students = await sql`
      SELECT
        s.student_id,
        s.name,
        s.email,
        s.program,
        s.bio,
        COALESCE(
          ARRAY_AGG(DISTINCT c.course_code)
            FILTER (WHERE c.course_code IS NOT NULL),
          ARRAY[]::text[]
        ) AS courses
      FROM students s
      LEFT JOIN enrollments e
        ON e.student_id = s.student_id
      LEFT JOIN courses c
        ON c.course_id = e.course_id
      WHERE s.student_id = ${studentId}
      GROUP BY s.student_id
      LIMIT 1
    `;

    if (students.length === 0) {
      return NextResponse.json(
        { message: "Student not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ student: students[0] });
  } catch (error) {
    console.error("Get own profile error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve your profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const studentId = await getCurrentStudent();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const program = body.program;
    const bio = body.bio;

    if (
      !name ||
      name.length > 120 ||
      !(typeof program === "string" || program === null) ||
      (typeof program === "string" && program.length > 100) ||
      !(typeof bio === "string" || bio === null)
    ) {
      return NextResponse.json(
        { message: "Please provide valid name, program, and bio values." },
        { status: 400 }
      );
    }

    const updatedStudents = await sql`
      UPDATE students
      SET
        name = ${name},
        program = ${program},
        bio = ${bio},
        updated_at = NOW()
      WHERE student_id = ${studentId}
        AND role = 'student'
      RETURNING student_id, name, email, program, bio
    `;

    if (updatedStudents.length === 0) {
      return NextResponse.json(
        { message: "Student not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
      student: updatedStudents[0],
    });
  } catch (error) {
    console.error("Update own profile error:", error);

    return NextResponse.json(
      { message: "Unable to update your profile." },
      { status: 500 }
    );
  }
}
