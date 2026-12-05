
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

export default function StudyGroupsPage() {
  const [tab, setTab] = useState("All groups");
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingGroupIds, setUpdatingGroupIds] = useState<Set<string>>(
    new Set()
  );
  const [showNotice, setShowNotice] = useState(false);

  // Load study groups from the database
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

  // Filter groups based on selected tab
  const visibleGroups = useMemo(() => {
    if (tab === "Joined") {
      return groups.filter((group) => group.joined);
    }

    return groups;
  }, [groups, tab]);

  // Join or leave a study group using the API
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

      {/* Create group notice */}
      {showNotice && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowNotice(false)}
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
            >
              <Icon name="close" />
            </button>

            <span className="modal-icon purple-modal">
              <Icon name="group" />
            </span>

            <h2 id="create-group-title">
              Group creation is coming soon
            </h2>

            <p>
              You can explore and join existing study groups.
              Creating a group will be available once the creation
              API is implemented.
            </p>

            <button
              className="button button-primary"
              type="button"
              onClick={() => setShowNotice(false)}
            >
              Sounds good
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
