import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("query") ?? "").trim();
    const courses = await sql`
      SELECT c.course_id::text AS id, c.course_code AS code,
             c.course_name AS name, c.description,
             EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id AND e.student_id = ${session.studentId}) AS enrolled
      FROM courses c
      WHERE (${query} = '' OR c.course_code ILIKE ${`%${query}%`} OR c.course_name ILIKE ${`%${query}%`})
      ORDER BY c.course_code
    `;
    return NextResponse.json({ courses });
  } catch (error) {
    console.error("Courses GET error:", error);
    return NextResponse.json({ message: "Unable to retrieve courses." }, { status: 500 });
  }
}
