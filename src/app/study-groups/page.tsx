
"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import { StudyGroupCard } from "@/components/StudyGroupCard";

type StudyGroup = {
  id: string;
  name: string;
  course: string;
  joined: boolean;
  member_count: number;
};

type Course = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  enrolled: boolean;
};

export default function StudyGroupsPage() {
  const [tab, setTab] = useState("All groups");
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingGroupIds, setUpdatingGroupIds] = useState<Set<string>>(
    new Set()
  );

  const [showNotice, setShowNotice] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseLoading, setCourseLoading] = useState(false);

  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState("");

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Load study groups from the database.
  useEffect(() => {
    async function loadGroups() {
      try {
        const response = await fetch("/api/study-groups");

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Unable to load study groups.");
        }

        const data: StudyGroup[] = await response.json();
        setGroups(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading study groups."
        );
      } finally {
        setLoading(false);
      }
    }

    loadGroups();
  }, []);

  // Load available courses when the creation modal opens.
  useEffect(() => {
    if (!showNotice) return;

    async function loadCourses() {
      setCourseLoading(true);
      setCreateError("");

      try {
        const response = await fetch("/api/courses");

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Unable to load courses.");
        }

        const data = await response.json();
        setCourses(data.courses || []);
      } catch (err) {
        setCreateError(
          err instanceof Error
            ? err.message
            : "Unable to load courses."
        );
      } finally {
        setCourseLoading(false);
      }
    }

    loadCourses();
  }, [showNotice]);

  // Filter groups based on selected tab.
  const visibleGroups = useMemo(() => {
    if (tab === "Joined") {
      return groups.filter((group) => group.joined);
    }

    return groups;
  }, [groups, tab]);

  // Join or leave a study group.
  async function toggleGroup(groupId: string) {
    const group = groups.find((item) => item.id === groupId);

    if (!group || updatingGroupIds.has(groupId)) {
      return;
    }

    setUpdatingGroupIds((current) => {
      const next = new Set(current);
      next.add(groupId);
      return next;
    });

    setError("");

    try {
      const response = await fetch(
        `/api/study-groups/${groupId}/membership`,
        {
          method: group.joined ? "DELETE" : "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update group membership.");
      }

      setGroups((current) =>
        current.map((item) =>
          item.id === groupId
            ? {
                ...item,
                joined: !group.joined,
                member_count: Math.max(
                  0,
                  item.member_count + (group.joined ? -1 : 1)
                ),
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating membership."
      );
    } finally {
      setUpdatingGroupIds((current) => {
        const next = new Set(current);
        next.delete(groupId);
        return next;
      });
    }
  }

  // Create a new study group.
  async function createGroup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!groupName.trim()) {
      setCreateError("Please enter a group name.");
      return;
    }

    setCreating(true);
    setCreateError("");

    try {
      const response = await fetch("/api/study-groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: groupName.trim(),
          description: description.trim(),
          courseId: courseId || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create study group.");
      }

      const selectedCourse = courses.find(
        (course) => course.id === courseId
      );

      const newGroup: StudyGroup = {
        id: data.group.id,
        name: data.group.name,
        course: selectedCourse?.code || "General",
        joined: true,
        member_count: 1,
      };

      setGroups((current) => [newGroup, ...current]);
      setTab("All groups");

      setGroupName("");
      setDescription("");
      setCourseId("");
      setShowNotice(false);
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the group."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <DashboardShell>
      {/* Page heading */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">BETTER TOGETHER</span>
          <h1>Study groups</h1>
          <p>
            Find your people, share what you know, and make progress together.
          </p>
        </div>

        <button
          className="button button-primary"
          type="button"
          onClick={() => setShowNotice(true)}
        >
          <Icon name="plus" size={17} />
          Create group
        </button>
      </div>

      {/* Banner */}
      <div className="groups-banner">
        <div className="groups-banner-mark">
          <Icon name="group" size={23} />
        </div>

        <div>
          <strong>Good company makes hard things easier.</strong>
          <p>Join a group or start one for a course you love.</p>
        </div>

        <span className="groups-banner-decoration">✳</span>
      </div>

      {/* Group filters */}
      <div
        className="tabs groups-tabs"
        role="tablist"
        aria-label="Study group filter"
      >
        {["All groups", "Joined"].map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={`tab-button ${
              tab === item ? "tab-active" : ""
            }`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {/* Loading state */}
      {loading && (
        <p className="loading-message" role="status">
          Loading study groups...
        </p>
      )}

      {/* Empty state */}
      {!loading && !error && visibleGroups.length === 0 && (
        <p className="empty-message">
          {tab === "Joined"
            ? "You have not joined any study groups yet."
            : "No study groups are available yet."}
        </p>
      )}

      {/* Study group cards */}
      {!loading && (
        <div className="study-groups-grid">
          {visibleGroups.map((group) => {
            const isUpdating = updatingGroupIds.has(group.id);

            return (
              <StudyGroupCard
                key={group.id}
                group={group}
                action={
                  <button
                    className={`button ${
                      group.joined
                        ? "button-outline"
                        : "button-primary"
                    } button-small`}
                    type="button"
                    disabled={isUpdating}
                    onClick={() => toggleGroup(group.id)}
                  >
                    {isUpdating
                      ? "Updating..."
                      : group.joined
                        ? (
                          <>
                            <Icon name="close" size={15} />
                            Leave group
                          </>
                        )
                        : (
                          <>
                            <Icon name="plus" size={15} />
                            Join group
                          </>
                        )}
                  </button>
                }
              />
            );
          })}
        </div>
      )}

      {/* Create group modal */}
      {showNotice && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!creating) setShowNotice(false);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-group-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Close"
              disabled={creating}
            >
              <Icon name="close" />
            </button>

            <span className="modal-icon purple-modal">
              <Icon name="group" />
            </span>

            <h2 id="create-group-title">Create a study group</h2>

            <p>
              Start a group and invite other students to learn together.
            </p>

            <form onSubmit={createGroup}>
              <div className="form-group">
                <label htmlFor="group-name">Group name</label>
                <input
                  id="group-name"
                  type="text"
                  placeholder="e.g. WDD 430 Study Team"
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  required
                  maxLength={100}
                  disabled={creating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="group-description">
                  Description
                </label>
                <textarea
                  id="group-description"
                  placeholder="What will your group study or work on?"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  disabled={creating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="group-course">Course (optional)</label>
                <select
                  id="group-course"
                  value={courseId}
                  onChange={(event) => setCourseId(event.target.value)}
                  disabled={creating || courseLoading}
                >
                  <option value="">
                    {courseLoading
                      ? "Loading courses..."
                      : "General study group"}
                  </option>

                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </div>

              {createError && (
                <p className="error-message" role="alert">
                  {createError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => setShowNotice(false)}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  className="button button-primary"
                  type="submit"
                  disabled={creating || courseLoading}
                >
                  {creating ? "Creating..." : "Create group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
