
import Link from "next/link";
import { Icon } from "./Icon";

type StudyGroup = {
  id: string;
  name: string;
  course: string;
  joined: boolean;
  member_count?: number;
  color?: string;
  icon?: string;
};

export function StudyGroupCard({
  group,
  compact = false,
  action,
}: {
  group: StudyGroup;
  compact?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <article
      className={`study-group-card card ${
        compact ? "study-group-compact" : ""
      }`}
    >
      <Link
        className="study-group-card-main"
        href={`/study-groups/${group.id}`}
        aria-label={`View ${group.name} members`}
      >
        <span className={`group-icon group-${group.color ?? "blue"}`}>
          <Icon name={group.icon ?? "users"} size={22} />
        </span>

        <div className="group-card-copy">
          <div className="group-card-heading">
            <h3>{group.name}</h3>
          </div>

          <span className="course-tag">{group.course}</span>

          <div className="group-card-meta">
            <span>
              <Icon name="users" size={15} />
              {group.member_count !== undefined
                ? `${group.member_count} members`
                : "View members"}
            </span>
          </div>
        </div>
      </Link>

      {action ?? (
        <Link
          className={`button ${
            group.joined ? "button-soft" : "button-primary"
          } button-small`}
          href={`/study-groups/${group.id}`}
        >
          {group.joined ? "View group" : "Join group"}
        </Link>
      )}
    </article>
  );
}
