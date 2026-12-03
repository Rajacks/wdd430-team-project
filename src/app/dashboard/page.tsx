
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { DashboardShell } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { QuickActions } from "@/components/QuickActions";
import { StudyGroupCard } from "@/components/StudyGroupCard";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";

type DashboardGroup = {
  id: string;
  name: string;
  course: string;
  joined: boolean;
  member_count: number;
};

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const students = await sql`
    SELECT name, program, role
    FROM students
    WHERE student_id = ${session.studentId}
    LIMIT 1
  `;

  const student = students[0];

  if (!student || student.role !== "student") {
    if (student?.role === "admin") {
      redirect("/admin");
    }

    redirect("/login");
  }

  const groups = await sql`
    SELECT
      sg.group_id::text AS id,
      sg.group_name AS name,
      COALESCE(c.course_code, 'General') AS course,
      TRUE AS joined,
      COUNT(DISTINCT gm.student_id)::int AS member_count
    FROM study_groups sg
    INNER JOIN group_memberships mine
      ON mine.group_id = sg.group_id
      AND mine.student_id = ${session.studentId}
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

  const profileGroups = groups as DashboardGroup[];
  const name = student.name || "Student";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join("")
    .toUpperCase();

  return (
    <DashboardShell>
      <div className="page-heading dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h1>
            Welcome back, {name.split(" ")[0]}{" "}
            <span className="wave">✦</span>
          </h1>
          <p>Here’s your academic overview. You’re doing great!</p>
        </div>

        <Link className="button button-primary" href="/study-groups">
          <Icon name="plus" size={17} />
          Create a group
        </Link>
      </div>

      <div className="dashboard-panels">
        <section className="panel-card card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR LEARNING CIRCLE</span>
              <h2>My study groups</h2>
            </div>

            <Link className="text-link" href="/study-groups">
              View all <span>→</span>
            </Link>
          </div>

          <div className="group-list">
            {profileGroups.length > 0 ? (
              profileGroups.map((group) => (
                <StudyGroupCard
                  key={group.id}
                  group={group}
                  compact
                  action={
                    <Link
                      className="circle-arrow"
                      href={`/study-groups/${group.id}`}
                      aria-label={`View ${group.name} members`}
                    >
                      <Icon name="chevron" size={16} />
                    </Link>
                  }
                />
              ))
            ) : (
              <p>You haven&apos;t joined any study groups yet.</p>
            )}
          </div>
        </section>

        <section className="panel-card quick-panel card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MAKE IT HAPPEN</span>
              <h2>Quick actions</h2>
            </div>
          </div>

          <QuickActions />
        </section>
      </div>

      <section className="growth-banner">
        <div className="growth-art">
          <span>✦</span>
          <span>✳</span>
          <span>↗</span>
        </div>

        <div className="growth-copy">
          <span className="eyebrow">A LITTLE PROGRESS, EVERY DAY</span>
          <h2>Keep learning. Keep growing.</h2>
          <p>
            Great things happen when we learn together. Find your next study buddy.
          </p>
        </div>

        <Link className="button button-white" href="/discover">
          Explore students <Icon name="arrow" size={16} />
        </Link>

        <div className="growth-avatar-stack">
          <Avatar initials={initials || "S"} size="sm" />
        </div>
      </section>
    </DashboardShell>
  );
}
