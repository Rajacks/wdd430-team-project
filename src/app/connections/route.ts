
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const studentId = session.studentId;

    const [requests, acceptedConnections] = await Promise.all([
      // Requests received by the logged-in student.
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

      // Accepted connections in either direction.
      sql`
        SELECT
          c.connection_id,
          c.created_at,
          s.student_id,
          s.name,
          s.program,
          s.bio,
          COALESCE(
            STRING_AGG(DISTINCT co.course_code, ', '),
            ''
          ) AS courses
        FROM connections c
        JOIN students s
          ON s.student_id = CASE
            WHEN c.sender_id = ${studentId} THEN c.recipient_id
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
          c.created_at,
          s.student_id,
          s.name,
          s.program,
          s.bio
        ORDER BY c.created_at DESC
      `,
    ]);

    return NextResponse.json({
      requests,
      connections: acceptedConnections,
    });
  } catch (error) {
    console.error("Connections GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve connections." },
      { status: 500 }
    );
  }
}

// Send a connection request.
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const recipientId = body.recipientId;

    if (
      typeof recipientId !== "string" ||
      recipientId === session.studentId
    ) {
      return NextResponse.json(
        { message: "Invalid student selection." },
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

    const existing = await sql`
      SELECT connection_id, status
      FROM connections
      WHERE (
        sender_id = ${session.studentId}
        AND recipient_id = ${recipientId}
      )
      OR (
        sender_id = ${recipientId}
        AND recipient_id = ${session.studentId}
      )
      LIMIT 1
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        { message: "A connection request already exists." },
        { status: 409 }
      );
    }

    const result = await sql`
      INSERT INTO connections (
        sender_id,
        recipient_id,
        status,
        created_at,
        updated_at
      )
      VALUES (
        ${session.studentId},
        ${recipientId},
        'pending',
        NOW(),
        NOW()
      )
      RETURNING connection_id
    `;

    await sql`
      INSERT INTO notifications (
        recipient_id,
        notification_type,
        message,
        is_read,
        created_at
      )
      VALUES (
        ${recipientId},
        'connection_request',
        'You received a new connection request.',
        FALSE,
        NOW()
      )
    `;

    return NextResponse.json(
      {
        message: "Connection request sent.",
        connectionId: result[0].connection_id,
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

// Accept or decline a received connection request.
export async function PATCH(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { connectionId, action } = body;

    if (
      typeof connectionId !== "string" ||
      !["accept", "decline"].includes(action)
    ) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const newStatus = action === "accept" ? "accepted" : "declined";

    const result = await sql`
      UPDATE connections
      SET
        status = ${newStatus},
        updated_at = NOW()
      WHERE connection_id = ${connectionId}
        AND recipient_id = ${session.studentId}
        AND status = 'pending'
      RETURNING sender_id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Connection request not found." },
        { status: 404 }
      );
    }

    await sql`
      INSERT INTO notifications (
        recipient_id,
        notification_type,
        message,
        is_read,
        created_at
      )
      VALUES (
        ${result[0].sender_id},
        'connection_response',
        ${action === "accept"
          ? "Your connection request was accepted."
          : "Your connection request was declined."},
        FALSE,
        NOW()
      )
    `;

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
