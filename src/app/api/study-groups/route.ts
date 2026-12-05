import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "student") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const studentId = session.user.id;

    const students = await sql`
      SELECT role
      FROM students
      WHERE student_id = ${studentId}
      LIMIT 1
    `;

    if (students.length === 0 || students[0].role !== "student") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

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
      GROUP BY sg.group_id, sg.group_name, c.course_code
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