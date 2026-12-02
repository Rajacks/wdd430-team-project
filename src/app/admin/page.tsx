
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { Icon } from "@/components/Icon";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Verify the current database role, not just the session role.
  const admins = await sql`
    SELECT student_id
    FROM students
    WHERE student_id = ${session.studentId}
      AND role = 'admin'
    LIMIT 1
  `;

  if (admins.length === 0) {
    redirect("/dashboard");
  }

  const [stats, recentStudents] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total_students,
        COUNT(*) FILTER (WHERE role = 'admin')::int AS total_admins
      FROM students
    `,
    sql`
      SELECT student_id, name, email, role, created_at
      FROM students
      ORDER BY created_at DESC
      LIMIT 5
    `,
  ]);

  const totalStudents = Number(stats[0].total_students);
  const totalAdmins = Number(stats[0].total_admins);
  const regularStudents = totalStudents - totalAdmins;

  return (
    <AdminShell activePage="dashboard">
      <div className="page-heading dashboard-welcome">
        <div>
          <span className="eyebrow">PLATFORM OVERVIEW</span>
          <h1>Admin Dashboard</h1>
          <p>Manage your StudyPal community and student accounts.</p>
        </div>
      </div>

      <div className="dashboard-panels">
        <section className="panel-card card">
          <span className="eyebrow">TOTAL ACCOUNTS</span>
          <h2 className="mt-3 text-3xl font-bold">
            {totalStudents}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Registered StudyPal accounts
          </p>
        </section>

        <section className="panel-card card">
          <span className="eyebrow">STUDENT ACCOUNTS</span>
          <h2 className="mt-3 text-3xl font-bold">
            {regularStudents}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Regular student accounts
          </p>
        </section>

        <section className="panel-card card">
          <span className="eyebrow">ADMINISTRATORS</span>
          <h2 className="mt-3 text-3xl font-bold">
            {totalAdmins}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Accounts with admin privileges
          </p>
        </section>
      </div>

      <section className="panel-card card mt-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LATEST ACTIVITY</span>
            <h2>Recent registrations</h2>
          </div>

          <a href="/admin/students" className="text-link">
            Manage students →
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-3">Student</th>
                <th className="py-3">Email</th>
                <th className="py-3">Role</th>
              </tr>
            </thead>

            <tbody>
              {recentStudents.map((student) => (
                <tr
                  key={student.student_id}
                  className="border-b last:border-0"
                >
                  <td className="py-4 font-semibold">
                    {student.name}
                  </td>
                  <td className="py-4 text-slate-500">
                    {student.email}
                  </td>
                  <td className="py-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {student.role}
                    </span>
                  </td>
                </tr>
              ))}

              {recentStudents.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center">
                    No student accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
