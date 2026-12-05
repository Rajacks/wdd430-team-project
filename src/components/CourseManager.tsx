"use client";
import { useEffect, useState } from "react";

type Course = { id: string; code: string; name: string; description: string | null; enrolled: boolean };
export function CourseManager({ onChange }: { onChange: () => void }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  async function load(search = "") {
    const response = await fetch(`/api/courses?query=${encodeURIComponent(search)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to load courses.");
    setCourses(data.courses);
  }
  useEffect(() => {
    let active = true;

    fetch("/api/courses?query=")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load courses.");
        }

        return data.courses as Course[];
      })
      .then((loadedCourses) => {
        if (active) {
          setCourses(loadedCourses);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to load courses."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);
  async function changeEnrollment(course: Course) {
    setBusy(course.code); setMessage("");
    try {
      const response = await fetch("/api/courses/enrollments", { method: course.enrolled ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseCode: course.code }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update enrollment.");
      setMessage(data.message); await load(query); onChange();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(null); }
  }
  return <section className="card" style={{ padding: "1.25rem", marginTop: "1.5rem" }}>
    <h2>Manage courses</h2><p>Find courses and add or remove them from your profile.</p>
    <form onSubmit={(event) => { event.preventDefault(); load(query).catch((error) => setMessage(error.message)); }} className="discover-search">
      <label className="search-field"><span>Search courses</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Course code or name" /></label>
      <button className="button button-outline" type="submit">Search</button>
    </form>
    {message && <p role="status">{message}</p>}
    <div className="course-grid">{courses.map((course) => <article className="course-card" key={course.id}>
      <div><strong>{course.code}</strong><span>{course.name}</span>{course.description && <small>{course.description}</small>}</div>
      <button className={`button ${course.enrolled ? "button-outline" : "button-primary"} button-small`} disabled={busy === course.code} onClick={() => changeEnrollment(course)}>{busy === course.code ? "Saving…" : course.enrolled ? "Remove" : "Add course"}</button>
    </article>)}</div>
    {!courses.length && <p>No courses match your search.</p>}
  </section>;
}
