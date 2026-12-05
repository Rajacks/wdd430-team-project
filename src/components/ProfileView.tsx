
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { DashboardShell } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { CourseManager } from "@/components/CourseManager";

type StudentProfileData = {
  student_id: string;
  name: string;
  email: string;
  program: string | null;
  bio: string | null;
  courses: string[];
};

const courseNames: Record<string, string> = {
  CSE111: "Intro to Programming",
  CSE210: "Data Structures",
  CSE341: "Web Development",
  CSE340: "Database Systems",
  ITM111: "Information Systems",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function ProfileView() {
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [activeTab, setActiveTab] = useState("Courses");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [program, setProgram] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/students/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setProfile(data.student);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function openEditor() {
    if (!profile) return;

    setName(profile.name);
    setProgram(profile.program ?? "");
    setBio(profile.bio ?? "");
    setError("");
    setSuccess("");
    setEditing(true);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/students/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          program: program.trim() || null,
          bio: bio.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      // Reload the profile, including its current course information.
      const profileResponse = await fetch("/api/students/me");
      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(
          profileData.message || "Profile updated, but refresh failed."
        );
      }

      setProfile(profileData.student);
      setEditing(false);
      setSuccess("Your profile was updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <DashboardShell>
        <div className="empty-state card">
          <p>Loading your profile...</p>
        </div>
      </DashboardShell>
    );
  }

  if (!profile) {
    return (
      <DashboardShell>
        <div className="empty-state card">
          <h3>Unable to load your profile</h3>
          <p>{error || "Please sign in again and try once more."}</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GET TO KNOW YOU</span>
          <h1>My profile</h1>
          <p>Your learning story, all in one place.</p>
        </div>

        <button
          className="button button-outline"
          onClick={openEditor}
        >
          <Icon name="user" size={17} />
          Edit profile
        </button>
      </div>

      {success && (
        <div className="card" role="status">
          {success}
        </div>
      )}

      <section className="profile-hero card">
        <div className="profile-cover">
          <span className="cover-star">✳</span>
          <span className="cover-orbit orbit-one" />
          <span className="cover-orbit orbit-two" />
        </div>

        <div className="profile-identity">
          <Avatar
            initials={getInitials(profile.name)}
            color="blue"
            size="lg"
          />

          <div className="profile-intro">
            <h2>{profile.name}</h2>
            <p>
              <Icon name="book" size={16} />
              {profile.program || "Program not specified"}
            </p>
          </div>

          <span className="profile-badge">
            <span />
            Open to study together
          </span>
        </div>

        <p className="profile-bio">
          {profile.bio || "This student has not added a bio yet."}
        </p>
      </section>

      <section className="panel-card profile-details card">
        <div className="tabs" role="tablist" aria-label="Profile sections">
          {["Courses", "Groups", "Activity"].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`tab-button ${
                activeTab === tab ? "tab-active" : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Courses" && (
          <div className="profile-courses">
            <div className="section-heading">
              <div>
                <h2>My courses</h2>
                <p>Classes you are enrolled in</p>
              </div>
            </div>

            {profile.courses.length > 0 ? (
              <div className="course-grid">
                {profile.courses.map((course, index) => (
                  <div className="course-card" key={course}>
                    <span className={`course-symbol symbol-${index % 4}`}>
                      <Icon
                        name={course === "CSE341" ? "code" : "book"}
                        size={19}
                      />
                    </span>

                    <div>
                      <strong>{course}</strong>
                      <span>{courseNames[course] ?? "Course"}</span>
                    </div>

                    <span className="course-check">
                      <Icon name="check" size={16} />
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="profile-empty">You are not enrolled in any courses yet.</p>
            )}
            <CourseManager onChange={async () => {
              const response = await fetch("/api/students/me");
              const data = await response.json();
              if (response.ok) setProfile(data.student);
            }} />
          </div>
        )}

        {activeTab === "Groups" && (
          <div className="profile-courses">
            <div className="section-heading">
              <div>
                <h2>My groups</h2>
                <p>Study groups you belong to</p>
              </div>
            </div>

            <p className="profile-empty">
              Study group information will appear here once connected.
            </p>

            <Link className="button button-outline button-small" href="/study-groups">
              Find study groups
            </Link>
          </div>
        )}

        {activeTab === "Activity" && (
          <div className="profile-courses">
            <div className="section-heading">
              <div>
                <h2>Recent activity</h2>
                <p>Your latest steps on StudyPal</p>
              </div>
            </div>

            <p className="profile-empty">
              No activity records are available yet.
            </p>
          </div>
        )}
      </section>

      {editing && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !saving && setEditing(false)}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              onClick={() => setEditing(false)}
              aria-label="Close"
              disabled={saving}
            >
              <Icon name="close" />
            </button>

            <span className="modal-icon">
              <Icon name="user" />
            </span>

            <h2 id="edit-profile-title">Edit your profile</h2>
            <p>Update your personal information below.</p>

            <form onSubmit={saveProfile}>
              <label className="search-field">
                <span>Full name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={120}
                  required
                />
              </label>

              <label className="search-field">
                <span>Email address</span>
                <input value={profile.email} disabled readOnly />
                <small>Only an administrator can change your email.</small>
              </label>

              <label className="search-field">
                <span>Program</span>
                <input
                  value={program}
                  onChange={(event) => setProgram(event.target.value)}
                  maxLength={100}
                  placeholder="Your academic program"
                />
              </label>

              <label className="search-field">
                <span>Bio</span>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={4}
                  placeholder="Tell other students a little about yourself..."
                />
              </label>

              {error && <p role="alert">{error}</p>}

              <button
                className="button button-primary"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
