
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DarkModeToggle } from "./DarkModeToggle";
import { Icon, type IconName } from "./Icon";

const items: { label: string; href: string; icon: IconName }[] = [
  { label: "Dashboard", href: "/dashboard", icon: "home" },
  { label: "My Profile", href: "/profile", icon: "user" },
  { label: "Study Groups", href: "/study-groups", icon: "group" },
  { label: "Connections", href: "/connections", icon: "mail" },
  { label: "Notifications", href: "/connections", icon: "bell" },
  { label: "Settings", href: "/settings", icon: "settings" },
  { label: "Messages", href: "/connections", icon: "mail" },
];

export function Sidebar({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      onNavigate();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  return (
    <>
      {open && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={onNavigate}
        />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <Link
            href="/"
            className="brand sidebar-brand"
            onClick={onNavigate}
          >
            <span className="brand-mark">
              <Icon name="sparkles" size={18} />
            </span>
            <span>StudyPal</span>
          </Link>

          <DarkModeToggle className="sidebar-theme-toggle" />
        </div>

        <span className="sidebar-label">MENU</span>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {items.map((item) => {
            const active =
              item.label !== "Notifications" &&
              item.label !== "Messages" &&
              (pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`)));

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onNavigate}
                className={`sidebar-link ${
                  active ? "sidebar-link-active" : ""
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-orb">
              <Icon name="sparkles" size={17} />
            </span>

            <strong>Need a study buddy?</strong>
            <p>Find your people and learn together.</p>

            <Link href="/connections" onClick={onNavigate}>
              Explore connections <span>→</span>
            </Link>
          </div>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <Icon name="logout" size={19} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
