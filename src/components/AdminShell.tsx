
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";

export function AdminShell({
  children,
  activePage,
}: {
  children: React.ReactNode;
  activePage: "dashboard" | "students";
}) {
  const router = useRouter();
  const [error, setError] = useState("");

  const links = [
    {
      label: "Admin Dashboard",
      href: "/admin",
      icon: "home" as const,
      active: activePage === "dashboard",
    },
    {
      label: "Manage Students",
      href: "/admin/students",
      icon: "users" as const,
      active: activePage === "students",
    },
  ];

  async function handleLogout() {
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Logout failed."
      );
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand-row">
          <Link href="/" className="brand sidebar-brand">
            <span className="brand-mark">
              <Icon name="sparkles" size={18} />
            </span>
            <span>StudyPal</span>
          </Link>
        </div>

        <span className="sidebar-label">ADMINISTRATION</span>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${
                link.active ? "sidebar-link-active" : ""
              }`}
              aria-current={link.active ? "page" : undefined}
            >
              <Icon name={link.icon} size={19} />
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-orb">
              <Icon name="shield-check" size={17} />
            </span>
            <strong>Administrator access</strong>
            <p>Manage your StudyPal platform.</p>
          </div>

          <Link href="/dashboard" className="sidebar-link">
            <Icon name="arrow" size={19} />
            <span>Student View</span>
          </Link>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <Icon name="logout" size={19} />
            <span>Log Out</span>
          </button>

          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="app-header">
          <div className="header-actions">
            <span className="eyebrow">
              STUDYPAL ADMINISTRATION
            </span>
          </div>

          <Link href="/" className="button button-outline button-small">
            Visit website
          </Link>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
