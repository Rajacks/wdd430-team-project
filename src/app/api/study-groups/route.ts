
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

// GET: Fetch all study groups for the authenticated student.
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "student") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const studentId = session.user.id;

    // Confirm that the student exists in the database.
    const students = await sql`
      SELECT role
      FROM students
      WHERE student_id = ${studentId}
      LIMIT 1
    `;

    if (!students.length || students[0].role !== "student") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Fetch groups, their course codes, membership status and member counts.
    const groups = await sql`
      SELECT
        sg.group_id::text AS id,
        sg.group_name AS name,
        COALESCE(c.course_code, 'General') AS course,
        EXISTS (
          SELECT 1
          FROM group_memberships mine
          WHERE mine.group_id = sg.group_id
            AND mine.student_id = ${studentId}
        ) AS joined,
        COUNT(DISTINCT gm.student_id)::int AS member_count
      FROM study_groups sg
      LEFT JOIN courses c
        ON c.course_id = sg.course_id
      LEFT JOIN group_memberships gm
        ON gm.group_id = sg.group_id
      GROUP BY
        sg.group_id,
        sg.group_name,
        c.course_code,
        sg.created_at
      ORDER BY sg.created_at DESC
    `;

    return NextResponse.json(groups);
  } catch (error) {
    console.error("Failed to fetch study groups:", error);

    return NextResponse.json(
      { error: "Failed to fetch study groups" },
      { status: 500 }
    );
  }
}

// POST: Create a study group and automatically add its creator as a member.
export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "student") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const studentId = session.user.id;

    // Confirm that the student exists in the database.
    const students = await sql`
      SELECT student_id
      FROM students
      WHERE student_id = ${studentId}
        AND role = 'student'
      LIMIT 1
    `;

    if (!students.length) {
      return NextResponse.json(
        { error: "Student account not found" },
        { status: 401 }
      );
    }

    // Parse and validate the submitted data.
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

    // Confirm that the selected course exists.
    if (courseId) {
      const courses = await sql`
        SELECT course_id
        FROM courses
        WHERE course_id = ${courseId}
        LIMIT 1
      `;

      if (!courses.length) {
        return NextResponse.json(
          { error: "Selected course was not found" },
          { status: 404 }
        );
      }
    }

    // Create the group and its creator's membership atomically.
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
