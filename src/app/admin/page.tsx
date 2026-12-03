
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { Icon } from "@/components/Icon";

export default function AdminDashboardPage() {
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
