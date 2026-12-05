import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

async function getStudentId() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "student") {
    return null;
  }

  // Verify the user's current role in the database.
  const students = await sql`
    SELECT student_id
    FROM students
    WHERE student_id = ${session.user.id}
      AND role = 'student'
    LIMIT 1
  `;

  return students.length > 0 ? session.user.id : null;
}

export async function GET() {
  try {
    const studentId = await getStudentId();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const [requests, connections] = await Promise.all([
      sql`
        SELECT
          c.connection_id,
          c.sender_id,
          c.message,
          c.created_at,
          s.name,
          s.email,
          s.program,
          s.bio,
          COALESCE(
            STRING_AGG(DISTINCT co.course_code, ', '),
            ''
          ) AS courses
        FROM connections c
        JOIN students s ON s.student_id = c.sender_id
        LEFT JOIN enrollments e ON e.student_id = s.student_id
        LEFT JOIN courses co ON co.course_id = e.course_id
        WHERE c.recipient_id = ${studentId}
          AND c.status = 'pending'
        GROUP BY
          c.connection_id,
          c.sender_id,
          c.message,
          c.created_at,
          s.name,
          s.email,
          s.program,
          s.bio
        ORDER BY c.created_at DESC
      `,
      sql`
        SELECT
          c.connection_id,
          s.student_id,
          s.name,
          s.program,
          s.bio,
          c.created_at,
          COALESCE(
            STRING_AGG(DISTINCT co.course_code, ', '),
            ''
          ) AS courses
        FROM connections c
        JOIN students s
          ON s.student_id = CASE
            WHEN c.sender_id = ${studentId}
            THEN c.recipient_id
            ELSE c.sender_id
          END
        LEFT JOIN enrollments e ON e.student_id = s.student_id
        LEFT JOIN courses co ON co.course_id = e.course_id
        WHERE (
          c.sender_id = ${studentId}
          OR c.recipient_id = ${studentId}
        )
          AND c.status = 'accepted'
        GROUP BY
          c.connection_id,
          s.student_id,
          s.name,
          s.program,
          s.bio,
          c.created_at
        ORDER BY c.created_at DESC
      `,
    ]);

    return NextResponse.json({ requests, connections });
  } catch (error) {
    console.error("Connections GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve connections." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const studentId = await getStudentId();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const recipientId = body.recipientId;
    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : null;

    if (
      typeof recipientId !== "string" ||
      recipientId === studentId ||
      (message !== null && message.length > 1000)
    ) {
      return NextResponse.json(
        { message: "Invalid connection request." },
        { status: 400 }
      );
    }

    const recipient = await sql`
      SELECT student_id
      FROM students
      WHERE student_id = ${recipientId}
        AND role = 'student'
      LIMIT 1
    `;

    if (recipient.length === 0) {
      return NextResponse.json(
        { message: "Student not found." },
        { status: 404 }
      );
    }

    // Create the request and notification in one SQL statement.
    const created = await sql`
      WITH inserted AS (
        INSERT INTO connections (
          sender_id,
          recipient_id,
          status,
          message,
          created_at,
          updated_at
        )
        SELECT
          ${studentId},
          ${recipientId},
          'pending',
          ${message},
          NOW(),
          NOW()
        WHERE NOT EXISTS (
          SELECT 1
          FROM connections
          WHERE (
            sender_id = ${studentId}
            AND recipient_id = ${recipientId}
          )
          OR (
            sender_id = ${recipientId}
            AND recipient_id = ${studentId}
          )
        )
        RETURNING connection_id, recipient_id
      ),
      notified AS (
        INSERT INTO notifications (
          recipient_id,
          notification_type,
          message,
          is_read,
          created_at
        )
        SELECT
          recipient_id,
          'connection_request',
          'You received a new connection request.',
          FALSE,
          NOW()
        FROM inserted
        RETURNING notification_id
      )
      SELECT inserted.connection_id
      FROM inserted
      CROSS JOIN notified
    `;

    if (created.length === 0) {
      return NextResponse.json(
        { message: "A connection request already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: "Connection request sent.",
        connectionId: created[0].connection_id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Connections POST error:", error);

    return NextResponse.json(
      { message: "Unable to send connection request." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const studentId = await getStudentId();

    if (!studentId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { connectionId, action } = body;

    if (
      typeof connectionId !== "string" ||
      (action !== "accept" && action !== "decline")
    ) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const newStatus =
      action === "accept" ? "accepted" : "declined";

    const responseMessage =
      action === "accept"
        ? "Your connection request was accepted."
        : "Your connection request was declined.";

    // Update the request and notify its sender atomically.
    const updated = await sql`
      WITH changed AS (
        UPDATE connections
        SET
          status = ${newStatus},
          updated_at = NOW()
        WHERE connection_id = ${connectionId}
          AND recipient_id = ${studentId}
          AND status = 'pending'
        RETURNING sender_id
      ),
      notified AS (
        INSERT INTO notifications (
          recipient_id,
          notification_type,
          message,
          is_read,
          created_at
        )
        SELECT
          sender_id,
          'connection_response',
          ${responseMessage},
          FALSE,
          NOW()
        FROM changed
        RETURNING notification_id
      )
      SELECT changed.sender_id
      FROM changed
      CROSS JOIN notified
    `;

    if (updated.length === 0) {
      return NextResponse.json(
        { message: "Pending connection request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Connection request ${newStatus}.`,
    });
  } catch (error) {
    console.error("Connections PATCH error:", error);

    return NextResponse.json(
      { message: "Unable to update connection request." },
      { status: 500 }
    );
  }
}