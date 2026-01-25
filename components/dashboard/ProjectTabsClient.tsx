"use client";

import { useMemo, useState } from "react";
import ProjectMap from "./ProjectMap";
import TimelineCard from "./TimelineCard";
import ProjectEditor from "./ProjectEditor";
import ProjectResources from "./ProjectResources";
import QASection from "./QASection";
import PollsPanel from "./PollsPanel";
import CreatePollForm from "./CreatePollForm";
import OrganizationTab from "./OrganizationTab";
import type { ProjectRow, UpdateRow } from "./ProjectTabs";
import CreateUpdateForm from "./CreateUpdateForm";

export default function ProjectTabsClient({
  project,
  updates,
  role,
  profileCoords,
}: {
  project: ProjectRow;
  updates: UpdateRow[];
  role: "developer" | "organization" | "community";
  profileCoords?: { lat?: number | null; lng?: number | null };
}) {
  const [tab, setTab] = useState("summary");
  const canAnswer = role === "developer" || role === "organization";

  const covered = useMemo(() => {
    if (!profileCoords?.lat || !profileCoords?.lng) return null;
    if (!project.serviceLat || !project.serviceLng || !project.serviceRadiusKm) return null;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(project.serviceLat - profileCoords.lat);
    const dLng = toRad(project.serviceLng - profileCoords.lng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(profileCoords.lat)) *
        Math.cos(toRad(project.serviceLat)) *
        Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance <= project.serviceRadiusKm;
  }, [project, profileCoords]);

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <div className="tabs">
        {[
          ["summary", "Summary"],
          ["qa", "Q&A"],
          ["polls", "Polling"],
          ["timeline", "Timeline"],
          ["info", "Info/Resources"],
          ["org", "Organization"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={`tab-button ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "summary" ? (
        <div className="dashboard-grid">
          <ProjectMap
            projects={[project]}
            centerLat={profileCoords?.lat ?? project.serviceLat}
            centerLng={profileCoords?.lng ?? project.serviceLng}
          />
          <div className="info-card">
            <h2 className="card-title">Summary</h2>
            <div className="body-text" dangerouslySetInnerHTML={{ __html: project.summary ?? "No summary yet." }} />
            {covered !== null ? (
              <p className="status-pill" style={{ marginTop: "0.8rem" }}>
                {covered ? "You are within the service area" : "Outside service area"}
              </p>
            ) : null}
            <h3 className="card-title" style={{ marginTop: "1rem" }}>
              Details
            </h3>
            <ul className="review-list">
              <li>Status: {project.status}</li>
              <li>Type: {project.type ?? "n/a"}</li>
              <li>Capacity: {project.capacityMw ?? "n/a"} MW</li>
              <li>Homes powered: {project.homesPowered ?? "n/a"}</li>
              <li>Timeline: {project.startPeriod ?? "n/a"} → {project.endPeriod ?? "n/a"}</li>
            </ul>
          </div>
        </div>
      ) : null}

      {tab === "qa" ? <QASection projectId={project.id} canAnswer={canAnswer} /> : null}

      {tab === "polls" ? (
        <div>
          {role === "developer" ? (
            <CreatePollForm projectId={project.id} defaultScope="project" />
          ) : null}
          <PollsPanel projectId={project.id} />
        </div>
      ) : null}

      {tab === "timeline" ? (
        <div>
          {role === "developer" ? <CreateUpdateForm projectId={project.id} /> : null}
          <TimelineCard updates={updates} />
        </div>
      ) : null}

      {tab === "info" ? (
        <div>
          {role === "developer" ? <ProjectEditor projectId={project.id} /> : null}
          <ProjectResources projectId={project.id} canEdit={role === "developer"} />
        </div>
      ) : null}

      {tab === "org" ? <OrganizationTab projectId={project.id} /> : null}
    </div>
  );
}
