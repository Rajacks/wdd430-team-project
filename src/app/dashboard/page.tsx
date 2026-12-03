
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { DashboardShell } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { QuickActions } from "@/components/QuickActions";
import { StudyGroupCard } from "@/components/StudyGroupCard";
import {
  studentProfile,
  studyGroups,
  taegProfile,
} from "@/lib/sample-data";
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
  const demoMode = process.env.NODE_ENV === "development";

  if (!session && !demoMode) {
    redirect("/login");
  }

  if (session?.role === "admin") {
    redirect("/admin");
  }

  const studentId = session?.studentId ?? "emmanuel";
  const fallbackProfile =
    studentId === "taeg" || studentId === "taeg-dayley"
      ? taegProfile
      : studentProfile;
  let name = fallbackProfile.name;
  let profileGroups: DashboardGroup[] = studyGroups
    .filter((group) => group.joined)
    .map((group) => ({
      id: group.id,
      name: group.name,
      course: group.course,
      joined: true,
      member_count: group.memberIds.length,
    }));
  let redirectToAdmin = false;

  if (!demoMode) {
    try {
      const students = await sql`
        SELECT name, role
        FROM students
        WHERE student_id = ${studentId}
        LIMIT 1
      `;

      const student = students[0];

      if (student?.role === "admin") {
        redirectToAdmin = true;
      } else if (student?.role === "student") {
        name = student.name || name;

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
            AND mine.student_id = ${studentId}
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

        profileGroups = groups as DashboardGroup[];
      }
    } catch (error) {
      console.error("Could not load dashboard data; using sample data:", error);
    }
  }

  if (redirectToAdmin) {
    redirect("/admin");
  }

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
