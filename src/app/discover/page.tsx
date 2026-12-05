"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Icon } from "@/components/Icon";
import {
  StudentCard,
  type DiscoverStudent,
} from "@/components/StudentCard";

type ApiStudent = {
  student_id: string;
  name: string;
  program: string | null;
  bio: string | null;
  courses: string[];
  shared_courses: string[];
  shared_course_count: number;
};

type StudentsResponse = {
  students: ApiStudent[];
  availableCourses: string[];
  message?: string;
};

export default function DiscoverPage() {
  const [students, setStudents] = useState<DiscoverStudent[]>([]);
  const [availableCourses, setAvailableCourses] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All courses");
  const [searched, setSearched] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadStudents() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (searched) {
          params.set("courseCode", searched);
        }

        if (filter !== "All courses") {
          params.set("filterCourse", filter);
        }

        const queryString = params.toString();
        const response = await fetch(
          queryString ? `/api/students?${queryString}` : "/api/students"
        );
        const data = (await response.json()) as StudentsResponse;

        if (!response.ok) {
          throw new Error(data.message || "Unable to load classmates.");
        }

        const databaseStudents: DiscoverStudent[] = data.students.map(
          (student) => ({
            id: student.student_id,
            name: student.name,
            program: student.program,
            bio: student.bio,
            courses: student.courses ?? [],
            sharedCourses: student.shared_courses ?? [],
            sharedCourseCount: Number(student.shared_course_count ?? 0),
          })
        );

        if (active) {
          setStudents(databaseStudents);
          setAvailableCourses(data.availableCourses ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while finding classmates."
          );
          setStudents([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadStudents();

    return () => {
      active = false;
    };
  }, [searched, filter]);

  function clearSearch() {
    setQuery("");
    setSearched("");
    setFilter("All courses");
  }

  return (
    <DashboardShell>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR PEOPLE ARE HERE</span>
          <h1>Find classmates</h1>
          <p>
            Discover students who are taking the same courses as you.
          </p>
        </div>
      </div>

      <form
        className="discover-search card"
        onSubmit={(event) => {
          event.preventDefault();
          setSearched(query.trim());
        }}
      >
        <span className="search-sparkle">
          <Icon name="search" size={20} />
        </span>

        <label className="search-field">
          <span>Search by course code</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try CSE341 or ITM111..."
          />
        </label>

        <button className="button button-primary" type="submit">
          Find classmates <Icon name="arrow" size={16} />
        </button>
      </form>

      <div className="results-toolbar">
        <div>
          <h2>
            Classmates in your courses{" "}
            <span className="result-count">{students.length}</span>
          </h2>
          <p>Students are ordered by the number of courses you share.</p>
        </div>

        <label className="filter-control">
          <Icon name="filter" size={17} />
          <span className="sr-only">Filter by a shared course</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option>All courses</option>
            {availableCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="empty-state card" aria-live="polite">
          <p>Finding classmates...</p>
        </div>
      ) : error ? (
        <div className="empty-state card" role="alert">
          <h3>Unable to find classmates</h3>
          <p>{error}</p>
        </div>
      ) : students.length > 0 ? (
        <div className="student-grid">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      ) : (
        <div className="empty-state card" aria-live="polite">
          <span className="empty-icon">
            <Icon name="search" size={24} />
          </span>
          <h3>No classmates found</h3>
          <p>
            No other students share the selected course. Try another course
            code or clear the filters.
          </p>
          <button
            className="button button-outline button-small"
            type="button"
            onClick={clearSearch}
          >
            Clear search
          </button>
        </div>
      )}
    </DashboardShell>
  );
}
