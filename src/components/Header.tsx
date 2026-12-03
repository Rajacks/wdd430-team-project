
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "./Avatar";
import { DarkModeToggle } from "./DarkModeToggle";
import { Icon } from "./Icon";
import { studentProfile } from "@/lib/sample-data";

const landingLinks = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "About", href: "/#about" },
];

type Account = {
  name: string;
  program: string;
  profileHref: string;
};

type HomeAccount = {
  name: string;
  role: "student" | "admin";
};

function getInitials(name: string) {
  return (name || "Student")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function SurpriseDialog({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="surprise-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close icon-button"
          aria-label="Close congratulations window"
          autoFocus
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
        <span className="modal-icon purple-modal">
          <Icon name="sparkles" />
        </span>
        <h2 id="surprise-title">Congratulations!</h2>
        <p>
          You found the surprise! Keep learning together and celebrating every
          win.
        </p>
        <button
          type="button"
          className="button button-primary"
          onClick={onClose}
        >
          Awesome!
        </button>
      </div>
    </div>
  );
}

export function Header({
  dashboard = false,
  onMenuClick,
}: {
  dashboard?: boolean;
  onMenuClick?: () => void;
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [account, setAccount] = useState<Account | null>(() =>
    process.env.NODE_ENV === "development" && dashboard
      ? {
          name: studentProfile.name,
          program: studentProfile.program,
          profileHref: "/profile",
        }
      : null,
  );
  const [homeAccount, setHomeAccount] = useState<HomeAccount | null>(() =>
    process.env.NODE_ENV === "development" && !dashboard
      ? { name: studentProfile.name, role: "student" }
      : null,
  );
  const [homeAccountLoading, setHomeAccountLoading] = useState(
    () => process.env.NODE_ENV !== "development" || dashboard,
  );
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!surpriseOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSurpriseOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [surpriseOpen]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;

    if (dashboard) {
      async function loadAccount() {
        try {
          const response = await fetch("/api/students/me");

          if (!response.ok) {
            throw new Error("Unable to load student account.");
          }

          const data = await response.json();
          const student = data.student;

          if (!student) {
            throw new Error(
              "Student information is missing from the API response."
            );
          }

          setAccount({
            name: student.name || "Student",
            program: student.program || "Student",
            profileHref: "/profile",
          });
        } catch (error) {
          console.error("Could not load account information:", error);
        }
      }

      loadAccount();
      return;
    }

    async function loadHomeAccount() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to check login session.");
        }

        const data = await response.json();

        if (
          data.authenticated &&
          data.user &&
          (data.user.role === "student" || data.user.role === "admin")
        ) {
          setHomeAccount({
            name: data.user.name || "User",
            role: data.user.role,
          });
        } else {
          setHomeAccount(null);
        }
      } catch (error) {
        console.error("Could not check homepage session:", error);
        setHomeAccount(null);
      } finally {
        setHomeAccountLoading(false);
      }
    }

    loadHomeAccount();
  }, [dashboard]);

  async function handleLogOut() {
    if (logoutLoading) return;

    setLogoutLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      setAccount(null);
      setHomeAccount(null);
      setAccountMenuOpen(false);

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Could not log out:", error);
      setLogoutLoading(false);
    }
  }

  if (dashboard) {
    const accountName = account?.name || "Account";
    const initials = getInitials(account?.name || "Student");

    return (
      <header className="app-header">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label="Toggle navigation"
          onClick={onMenuClick}
        >
          <Icon name="menu" />
        </button>

        <DarkModeToggle className="header-theme-toggle" />

        <label className="header-search">
          <Icon name="search" size={18} />
          <input
            aria-label="Search StudyPal"
            placeholder="Search anything..."
          />
          <kbd>⌘ K</kbd>
        </label>

        <div className="header-actions">
          <button
            type="button"
            className="button button-outline button-small"
            aria-haspopup="dialog"
            aria-expanded={surpriseOpen}
            onClick={() => setSurpriseOpen(true)}
          >
            Surprise
          </button>

          <div className="notification-wrap">
            <button
              type="button"
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <Icon name="bell" size={19} />
              <span className="notification-dot" />
            </button>

            {notificationsOpen && (
              <div className="notification-popover">
                <strong>You’re all caught up!</strong>
                <p>New study updates will show up here.</p>
              </div>
            )}
          </div>

          <div className="account-menu-wrap">
            <button
              type="button"
              className="account-menu-trigger"
              aria-label="Open account menu"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
            >
              <Avatar initials={initials} size="sm" />
            </button>

            {accountMenuOpen && (
              <div className="account-menu">
                <div className="account-menu-person">
                  <Avatar initials={initials} size="sm" />
                  <span>
                    <strong>{accountName}</strong>
                    <small>{account?.program || "Loading..."}</small>
                  </span>
                </div>

                <Link
                  href={account?.profileHref || "/profile"}
                  onClick={() => setAccountMenuOpen(false)}
                >
                  <Icon name="user" size={16} />
                  My profile
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className="button button-outline button-small header-logout"
            onClick={handleLogOut}
            disabled={logoutLoading}
          >
            <Icon name="logout" size={15} />
            <span>{logoutLoading ? "Logging out..." : "Log out"}</span>
          </button>
        </div>
        {surpriseOpen && (
          <SurpriseDialog onClose={() => setSurpriseOpen(false)} />
        )}
      </header>
    );
  }

  return (
    <header className="landing-header">
      <div className="landing-brand-row">
        <DarkModeToggle />

        <Link href="/" className="brand" aria-label="StudyPal home">
          <span className="brand-mark">
            <Icon name="sparkles" size={19} />
          </span>
          <span>StudyPal</span>
        </Link>
      </div>

      <nav className="landing-nav" aria-label="Main navigation">
        {landingLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className={
              pathname === link.href
                ? "landing-nav-link active"
                : "landing-nav-link"
            }
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="landing-actions">
        <button
          type="button"
          className="button button-outline button-small"
          aria-haspopup="dialog"
          aria-expanded={surpriseOpen}
          onClick={() => setSurpriseOpen(true)}
        >
          Surprise
        </button>
        {homeAccountLoading ? (
          <span className="landing-nav-link">Loading...</span>
        ) : homeAccount ? (
          <>
            <span className="landing-nav-link">
              Welcome, {homeAccount.name.split(" ")[0]}
            </span>

            <Link
              className="button button-primary button-small"
              href={
                homeAccount.role === "admin"
                  ? "/admin"
                  : "/dashboard"
              }
            >
              {homeAccount.role === "admin"
                ? "Admin Dashboard"
                : "Student Dashboard"}
            </Link>

            <button
              type="button"
              className="button button-outline button-small"
              onClick={handleLogOut}
              disabled={logoutLoading}
            >
              <Icon name="logout" size={15} />
              {logoutLoading ? "Logging out..." : "Log Out"}
            </button>
          </>
        ) : (
          <>
            <Link
              className={`button button-quiet button-small ${
                pathname === "/login" ? "nav-button-active" : ""
              }`}
              href="/login"
            >
              Sign In
            </Link>

            <Link
              className="button button-gold button-small"
              href="/signup"
            >
              Sign Up <Icon name="arrow" size={15} />
            </Link>
          </>
        )}
      </div>
      {surpriseOpen && (
        <SurpriseDialog onClose={() => setSurpriseOpen(false)} />
      )}
    </header>
  );
}
