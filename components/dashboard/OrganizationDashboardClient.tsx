"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
  status: string;
  type?: string | null;
  developerName?: string | null;
};

type OrganizationDashboardClientProps = {
  orgName: string;
  summary?: string | null;
  contact?: string | null;
};

export default function OrganizationDashboardClient({
  orgName,
  summary,
  contact,
}: OrganizationDashboardClientProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [starred, setStarred] = useState<Project[]>([]);
  const [search, setSearch] = useState("");

  const loadProjects = async () => {
    const res = await fetch("/api/projects");
    if (!res.ok) return;
    const data = (await res.json()) as { projects?: Project[] };
    setProjects(data.projects || []);
  };

  const loadStarred = async () => {
    const res = await fetch("/api/org-stars");
    if (!res.ok) return;
    const data = (await res.json()) as { projects?: Project[] };
    setStarred(data.projects || []);
  };

  useEffect(() => {
    loadProjects();
    loadStarred();
  }, []);

  const starredIds = useMemo(
    () => new Set(starred.map((project) => project.id)),
    [starred]
  );

  const toggleStar = async (projectId: number, currentlyStarred: boolean) => {
    if (!currentlyStarred) {
      const ok = window.confirm(
        'By starring this project, you commit to releasing a statement about your stance on said project and/or answer community questions concerning this project and your involvement.'
      );
      if (!ok) return;
      await fetch(`/api/projects/${projectId}/stars`, { method: "POST" });
    } else {
      await fetch(`/api/projects/${projectId}/stars`, { method: "DELETE" });
    }
    await loadStarred();
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter((project) => project.name.toLowerCase().includes(term));
  }, [projects, search]);

  return (
    <div className="org-dashboard">
      <div className="org-profile">
        <div className="org-profile-avatar">{orgName[0] ?? "O"}</div>
        <div className="org-profile-info">
          <h1 className="brand-title">{orgName}</h1>
          <p className="body-text subdued">{summary || "No summary yet."}</p>
          <p className="helper-text">{contact || "No contact information yet."}</p>
          <Link className="button ghost" href="/profile">
            Edit profile
          </Link>
        </div>
      </div>

      <div className="org-starred">
        <h2 className="card-title">Starred projects</h2>
        <ul className="review-list">
          {starred.map((project) => (
            <li key={project.id} className="profile-project-row org-project-card">
              <div>
                <strong>{project.name}</strong>
                <p className="helper-text">
                  {project.status === "completed" ? "Completed" : "Active"} ·{" "}
                  {project.type ?? "n/a"}
                  {project.developerName ? ` · Developer: ${project.developerName}` : ""}
                </p>
              </div>
              <Link className="button ghost" href={`/projects/${project.id}`}>
                Open
              </Link>
            </li>
          ))}
        </ul>
        {starred.length === 0 ? (
          <p className="helper-text">No starred projects yet.</p>
        ) : null}
      </div>

      <div className="org-search">
        <h2 className="card-title">Find projects to star</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects"
        />
        <ul className="review-list" style={{ marginTop: "1rem" }}>
          {filtered.map((project) => (
            <li key={project.id} className="profile-project-row org-project-card">
              <div>
                <strong>{project.name}</strong>
                <p className="helper-text">
                  {project.status === "completed" ? "Completed" : "Active"} ·{" "}
                  {project.type ?? "n/a"}
                  {project.developerName ? ` · Developer: ${project.developerName}` : ""}
                </p>
              </div>
              <button
                className={`button ${starredIds.has(project.id) ? "ghost" : "primary"}`}
                type="button"
                onClick={() => toggleStar(project.id, starredIds.has(project.id))}
              >
                {starredIds.has(project.id) ? "Starred" : "Star"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
