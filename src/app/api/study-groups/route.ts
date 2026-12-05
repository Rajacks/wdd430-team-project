import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    // 1. Authenticate the student.
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "student") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const studentId = session.user.id;

    // 2. Confirm the student exists in the database.
    const students = await sql`
      SELECT student_id
      FROM students
      WHERE student_id = ${studentId}
        AND role = 'student'
      LIMIT 1
    `;

    if (students.length === 0) {
      return NextResponse.json(
        { error: "Student account not found" },
        { status: 401 }
      );
    }

    // 3. Validate the submitted data.
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const courseId =
      typeof body.courseId === "string" && body.courseId.trim()
        ? body.courseId.trim()
        : null;

    if (!name) {
      return NextResponse.json(
        { error: "Group name is required" },
        { status: 400 }
      );
    }

    if (
      courseId &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        courseId
      )
    ) {
      return NextResponse.json(
        { error: "Invalid course ID" },
        { status: 400 }
      );
    }

    // 4. Confirm the selected course exists.
    if (courseId) {
      const courses = await sql`
        SELECT course_id
        FROM courses
        WHERE course_id = ${courseId}
        LIMIT 1
      `;

      if (courses.length === 0) {
        return NextResponse.json(
          { error: "Selected course was not found" },
          { status: 404 }
        );
      }
    }

    // 5. Create the group and add its creator as the first member.
    // Both inserts execute as one atomic SQL statement.
    const result = await sql`
      WITH new_group AS (
        INSERT INTO study_groups (
          group_name,
          description,
          course_id,
          created_by
        )
        VALUES (
          ${name},
          ${description || null},
          ${courseId},
          ${studentId}
        )
        RETURNING group_id
      ),
      new_membership AS (
        INSERT INTO group_memberships (
          student_id,
          group_id
        )
        SELECT
          ${studentId},
          group_id
        FROM new_group
        RETURNING group_id
      )
      SELECT
        ng.group_id::text AS id
      FROM new_group ng
      INNER JOIN new_membership nm
        ON nm.group_id = ng.group_id
    `;

    return NextResponse.json(
      {
        message: "Study group created successfully",
        group: {
          id: result[0].id,
          name,
          description,
          courseId,
          joined: true,
          member_count: 1,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create study group:", error);

    return NextResponse.json(
      { error: "Failed to create study group" },
      { status: 500 }
    );
  }
}