import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

type RouteContext = {
  params: Promise<{ groupId: string }>;
};

async function authorizeStudent() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "student") {
    return null;
  }

  const studentId = session.user.id;

  const students = await sql`
    SELECT role
    FROM students
    WHERE student_id = ${studentId}
    LIMIT 1
  `;

  if (!students.length || students[0].role !== "student") {
    return null;
  }

  return studentId;
}

async function validateGroup(groupId: string) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      groupId
    )
  ) {
    return false;
  }

  const groups = await sql`
    SELECT group_id
    FROM study_groups
    WHERE group_id = ${groupId}
    LIMIT 1
  `;

  return groups.length > 0;
}

export async function POST(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const studentId = await authorizeStudent();

    if (!studentId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { groupId } = await params;

    if (!(await validateGroup(groupId))) {
      return NextResponse.json(
        { error: "Study group not found" },
        { status: 404 }
      );
    }

    const existing = await sql`
      SELECT membership_id
      FROM group_memberships
      WHERE student_id = ${studentId}
        AND group_id = ${groupId}
      LIMIT 1
    `;

    if (existing.length > 0) {
      return NextResponse.json({
        message: "Already a member of this group",
      });
    }

    await sql`
      INSERT INTO group_memberships (student_id, group_id)
      VALUES (${studentId}, ${groupId})
    `;

    return NextResponse.json({
      message: "Successfully joined the group",
    });
  } catch (error) {
    console.error("Failed to join study group:", error);

    return NextResponse.json(
      { error: "Failed to join study group" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const studentId = await authorizeStudent();

    if (!studentId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { groupId } = await params;

    if (!(await validateGroup(groupId))) {
      return NextResponse.json(
        { error: "Study group not found" },
        { status: 404 }
      );
    }

    await sql`
      DELETE FROM group_memberships
      WHERE student_id = ${studentId}
        AND group_id = ${groupId}
    `;

    return NextResponse.json({
      message: "Successfully left the group",
    });
  } catch (error) {
    console.error("Failed to leave study group:", error);

    return NextResponse.json(
      { error: "Failed to leave study group" },
      { status: 500 }
    );
  }
}