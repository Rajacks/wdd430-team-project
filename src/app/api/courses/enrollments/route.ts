
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/auth";

async function currentStudent() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "student") {
    return null;
  }

  const studentId = session.user.id;

  const rows = await sql`
    SELECT student_id
    FROM students
    WHERE student_id = ${studentId}
    AND role = 'student'
    LIMIT 1
  `;

  return rows.length ? studentId : null;
}

export async function POST(request: Request) {
  try {
    const studentId = await currentStudent();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const courseCode =
      typeof body.courseCode === "string"
        ? body.courseCode.trim().toUpperCase()
        : "";

    if (!/^[A-Z0-9]{2,12}$/.test(courseCode)) {
      return NextResponse.json(
        { message: "Enter a valid course code." },
        { status: 400 }
      );
    }

    const courses = await sql`
      SELECT course_id, course_code
      FROM courses
      WHERE UPPER(course_code) = ${courseCode}
      LIMIT 1
    `;

    if (!courses.length) {
      return NextResponse.json(
        { message: "Course not found." },
        { status: 404 }
      );
    }

    const existing = await sql`
      SELECT student_id
      FROM enrollments
      WHERE student_id = ${studentId}
      AND course_id = ${courses[0].course_id}
      LIMIT 1
    `;

    if (existing.length) {
      return NextResponse.json({
        message: "You are already enrolled in this course.",
      });
    }

    await sql`
      INSERT INTO enrollments (student_id, course_id)
      VALUES (${studentId}, ${courses[0].course_id})
    `;

    return NextResponse.json(
      { message: "Course added to your profile." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enrollment POST error:", error);

    return NextResponse.json(
      {
        message:
          "Unable to add course. Confirm the enrollment unique constraint exists.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const studentId = await currentStudent();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const courseCode =
      typeof body.courseCode === "string"
        ? body.courseCode.trim().toUpperCase()
        : "";

    if (!courseCode) {
      return NextResponse.json(
        { message: "Course code is required." },
        { status: 400 }
      );
    }

    const deleted = await sql`
      DELETE FROM enrollments e
      USING courses c
      WHERE e.course_id = c.course_id
      AND e.student_id = ${studentId}
      AND UPPER(c.course_code) = ${courseCode}
      RETURNING c.course_code
    `;

    if (!deleted.length) {
      return NextResponse.json(
        { message: "Enrollment not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Course removed from your profile.",
      courseCode,
    });
  } catch (error) {
    console.error("Enrollment DELETE error:", error);

    return NextResponse.json(
      { message: "Unable to remove course." },
      { status: 500 }
    );
  }
}
