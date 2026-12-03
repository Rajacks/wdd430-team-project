
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { Icon } from "@/components/Icon";

export default function SettingsPage() {
  return (
    <DashboardShell>
      <div className="settings-page">
        <div className="page-heading settings-heading">
          <div>
            <span className="eyebrow">PREFERENCES & ACCOUNT</span>
            <h1>Settings</h1>
            <p>Customize your StudyPal experience.</p>
          </div>
          <span className="settings-heading-icon">
            <Icon name="settings" size={23} />
          </span>
        </div>

        <div className="settings-layout">
          <section className="settings-section">
            <div className="settings-section-heading">
              <span className="settings-section-icon settings-blue">
                <Icon name="user" size={19} />
              </span>
              <div>
                <h2>Personal information</h2>
                <p>Manage your profile and personal details.</p>
              </div>
            </div>

            <div className="settings-option">
              <div className="settings-option-copy">
                <strong>Profile settings</strong>
                <span>Update your name, program and biography.</span>
              </div>
              <Link
                href="/profile"
                className="button button-outline button-small"
              >
                Edit profile
                <Icon name="arrow" size={14} />
              </Link>
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <span className="settings-section-icon settings-purple">
                <Icon name="monitor" size={19} />
              </span>
              <div>
                <h2>Appearance</h2>
                <p>Choose how StudyPal looks on your device.</p>
              </div>
            </div>

            <div className="settings-option">
              <div className="settings-option-copy">
                <strong>Dark mode</strong>
                <span>Switch between light and dark appearance.</span>
              </div>
              <DarkModeToggle className="settings-theme-toggle" />
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <span className="settings-section-icon settings-orange">
                <Icon name="shield" size={19} />
              </span>
              <div>
                <h2>Account access</h2>
                <p>Manage access to your StudyPal account.</p>
              </div>
            </div>

            <div className="settings-option">
              <div className="settings-option-copy">
                <strong>Sign out</strong>
                <span>End your current StudyPal session.</span>
              </div>
              <span className="settings-managed-label">
                Use sidebar
              </span>
            </div>
          </section>
        </div>

        <p className="settings-footer">
          StudyPal · Your learning space, your preferences.
        </p>
      </div>
    </DashboardShell>
  );
}
