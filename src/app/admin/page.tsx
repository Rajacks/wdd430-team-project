import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { sql } from "@/lib/db";
import { AdminShell } from "@/components/AdminShell";
import { Icon } from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "admin") {
    redirect("/dashboard");
  }

  const admins = await sql`
    SELECT role
    FROM students
    WHERE student_id = ${session.user.id}
    LIMIT 1
  `;

  if (admins.length === 0 || admins[0].role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <AdminShell activePage="dashboard">
      <section className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p>Manage students and oversee the StudyPal platform.</p>
        </div>
      </section>

      <section className="dashboard-grid">
        <Link href="/admin/students" className="dashboard-card">
          <Icon name="users" size={24} />
          <h2>Manage Students</h2>
          <p>View and manage registered student accounts.</p>
        </Link>
      </section>
    </AdminShell>
  );
}