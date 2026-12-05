import Link from "next/link";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";

export type DiscoverStudent = {
  id: string;
  name: string;
  program: string | null;
  bio: string | null;
  courses: string[];
  sharedCourses: string[];
  sharedCourseCount: number;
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

export function StudentCard({
  student,
}: {
  student: DiscoverStudent;
}) {
  return (
    <article className="student-card card">
      <div className="student-card-top">
        <Avatar
          initials={getInitials(student.name)}
          color="blue"
          size="lg"
        />
      </div>

      <h3>{student.name}</h3>

      <p className="student-program">
        {student.program || "Program not specified"}
      </p>

      {student.bio && <p className="student-bio">{student.bio}</p>}

      <p className="student-program">
        {student.sharedCourseCount} shared{" "}
        {student.sharedCourseCount === 1 ? "course" : "courses"}
      </p>

      <div className="student-courses">
        <strong>Shared courses</strong>
        {student.sharedCourses.length > 0 ? (
          student.sharedCourses.map((course) => (
            <span className="course-tag" key={`shared-${course}`}>
              {course}
            </span>
          ))
        ) : (
          <span className="course-tag">No shared courses</span>
        )}
      </div>

      <div className="student-courses">
        <strong>All enrolled courses</strong>
        {student.courses.length > 0 ? (
          student.courses.map((course) => (
            <span className="course-tag" key={course}>
              {course}
            </span>
          ))
        ) : (
          <span className="course-tag">No courses enrolled</span>
        )}
      </div>

      <Link
        href={`/profile/${student.id}`}
        className="button button-outline button-small student-view"
      >
        View profile <Icon name="arrow" size={15} />
      </Link>
    </article>
  );
}
