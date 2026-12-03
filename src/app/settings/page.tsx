
import Link from "next/link";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { Icon } from "@/components/Icon";

export default function SettingsPage() {
  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACCOUNT PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your StudyPal account preferences.</p>
        </div>
      </div>

      <section className="panel-card card mt-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PERSONAL INFORMATION</span>
            <h2>Profile settings</h2>
          </div>
          <Icon name="user" size={22} />
        </div>

        <p className="mt-3 text-sm text-slate-500">
          Update your personal information and how other students see your
          profile.
        </p>

        <Link
          href="/profile"
          className="button button-outline button-small mt-4 inline-flex"
        >
          Edit my profile
        </Link>
      </section>

      <section className="panel-card card mt-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">APPEARANCE</span>
            <h2>Display preferences</h2>
          </div>
          <Icon name="settings" size={22} />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">Dark mode</h3>
            <p className="mt-1 text-sm text-slate-500">
              Change the appearance of StudyPal.
            </p>
          </div>

          <DarkModeToggle />
        </div>
      </section>

      <section className="panel-card card mt-6">
        <span className="eyebrow">ACCOUNT</span>
        <h2 className="mt-2">Account access</h2>

        <p className="mt-2 text-sm text-slate-500">
          Sign out of your StudyPal account when you are finished.
        </p>

        <Link
          href="/api/auth/logout"
          className="button button-outline button-small mt-4 inline-flex"
        >
          Log out
        </Link>
      </section>
    </div>
  );
}
