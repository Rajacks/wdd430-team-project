import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "student") {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Confirm that the signed-in account is still an active student.
    const currentStudents = await sql`
      SELECT student_id
      FROM students
      WHERE student_id = ${session.user.id}
        AND role = 'student'
      LIMIT 1
    `;

    if (currentStudents.length === 0) {
      return NextResponse.json(
        { message: "Student account not found." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseCode = (searchParams.get("courseCode") ?? "")
      .trim()
      .toUpperCase();
    const filterCourse = (searchParams.get("filterCourse") ?? "")
      .trim()
      .toUpperCase();

    if (courseCode.length > 40 || filterCourse.length > 40) {
      return NextResponse.json(
        { message: "Course search values are too long." },
        { status: 400 }
      );
    }

    // Only show course filters that the current student is enrolled in.
    const enrolledCourseRows = await sql`
      SELECT DISTINCT c.course_code
      FROM enrollments e
      INNER JOIN courses c
        ON c.course_id = e.course_id
      WHERE e.student_id = ${session.user.id}
      ORDER BY c.course_code ASC
    `;

    const availableCourses = enrolledCourseRows.map(
      (course) => course.course_code as string
    );

    // Return students who share at least one course with the current student.
    // Course searches and dropdown filters are applied on the server.
    const students = await sql`
      SELECT
        s.student_id::text AS student_id,
        s.name,
        s.program,
        s.bio,
        COALESCE(
          ARRAY_AGG(DISTINCT c.course_code)
            FILTER (WHERE c.course_code IS NOT NULL),
          ARRAY[]::text[]
        ) AS courses,
        COALESCE(
          ARRAY_AGG(DISTINCT c.course_code)
            FILTER (
              WHERE mine.course_id IS NOT NULL
                AND c.course_code IS NOT NULL
            ),
          ARRAY[]::text[]
        ) AS shared_courses,
        COUNT(DISTINCT mine.course_id)::int AS shared_course_count
      FROM students s
      LEFT JOIN enrollments e
        ON e.student_id = s.student_id
      LEFT JOIN courses c
        ON c.course_id = e.course_id
      LEFT JOIN enrollments mine
        ON mine.course_id = c.course_id
        AND mine.student_id = ${session.user.id}
      WHERE s.role = 'student'
        AND s.student_id <> ${session.user.id}
      GROUP BY
        s.student_id,
        s.name,
        s.program,
        s.bio
      HAVING COUNT(DISTINCT mine.course_id) > 0
        AND (
          ${courseCode} = ''
          OR COALESCE(
            BOOL_OR(
              mine.course_id IS NOT NULL
              AND UPPER(c.course_code) LIKE ${`%${courseCode}%`}
            ),
            FALSE
          )
        )
        AND (
          ${filterCourse} = ''
          OR COALESCE(
            BOOL_OR(
              mine.course_id IS NOT NULL
              AND UPPER(c.course_code) = ${filterCourse}
            ),
            FALSE
          )
        )
      ORDER BY shared_course_count DESC, s.name ASC
    `;

    return NextResponse.json({ students, availableCourses });
  } catch (error) {
    console.error("Students GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve classmates." },
      { status: 500 }
    );
  }
}
