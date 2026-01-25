"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ProjectMap from "./ProjectMap";
import TimelineCard from "./TimelineCard";
import ProjectEditor from "./ProjectEditor";
import ProjectChat from "./ProjectChat";
import ProjectResources from "./ProjectResources";
import QASection from "./QASection";
import PollsPanel from "./PollsPanel";
import CreatePollForm from "./CreatePollForm";
import OrganizationTab from "./OrganizationTab";
import type { ProfileSummary, ProjectRow, UpdateRow } from "./ProjectTabs";
import CreateUpdateForm from "./CreateUpdateForm";
import PollingOverview from "./PollingOverview";
import Link from "next/link";

export default function ProjectTabsClient({
  project,
  updates,
  role,
  viewerSub,
  profileCoords,
  userLocationLabel,
  developerProfile,
  organizationProfile,
}: {
  project: ProjectRow;
  updates: UpdateRow[];
  role: "developer" | "organization" | "community";
  viewerSub?: string | null;
  profileCoords?: { lat?: number | null; lng?: number | null };
  userLocationLabel?: string | null;
  developerProfile?: ProfileSummary | null;
  organizationProfile?: ProfileSummary | null;
}) {
  const [tab, setTab] = useState("summary");
  const [updateList, setUpdateList] = useState(updates);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [polls, setPolls] = useState<Array<{ id: number; question: string; type: string; optionsJson?: string | null; active?: boolean }>>([]);
  const [showPollModal, setShowPollModal] = useState(false);
  const [showProjectEditor, setShowProjectEditor] = useState(false);
  const canAnswer = role === "developer";

  const loadPolls = useCallback(async () => {
    const res = await fetch(`/api/polls?projectId=${project.id}`);
    if (!res.ok) return;
    const data = (await res.json()) as { polls?: typeof polls };
    setPolls(data.polls || []);
  }, [project.id]);

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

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
          ["chat", "Chat with AI"],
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
            userLocation={
              role === "community"
                ? {
                    lat: profileCoords?.lat ?? null,
                    lng: profileCoords?.lng ?? null,
                    label: userLocationLabel ?? null,
                  }
                : undefined
            }
          />
          <div className="info-card summary-card">
            <div className="flex flex-row justify-between">
              <h2 className="card-title summary-section-title">Summary</h2>
              {role === "developer" && (
                <button
                  className="button primary"
                  type="button"
                  onClick={() => setShowProjectEditor(true)}
                >
                  Edit project
                </button>
              )}
            </div>
            <div
              className="body-text"
              dangerouslySetInnerHTML={{ __html: project.summary ?? "No summary yet." }}
            />
            <h3 className="card-title summary-section-title" style={{ marginTop: "1rem" }}>
              Description
            </h3>
            <div
              className="body-text"
              dangerouslySetInnerHTML={{
                __html: project.description ?? "No description yet.",
              }}
            />
            {covered !== null ? (
              <p className="status-pill" style={{ marginTop: "0.8rem" }}>
                {covered ? "You are within the service area" : "Outside service area"}
              </p>
            ) : null}
            <h3 className="card-title summary-section-title" style={{ marginTop: "1rem" }}>
              Details
            </h3>
            <ul className="review-list">
              {developerProfile ? (
                <li className="detail-profile">
                  <span className="detail-label">Developer</span>
                  <Link
                    className="detail-profile-card"
                    href={`/profiles/${encodeURIComponent(developerProfile.sub)}`}
                  >
                    <span className="detail-profile-avatar">
                      {developerProfile.displayName?.[0] ?? "D"}
                    </span>
                    <span>
                      {developerProfile.displayName ??
                        developerProfile.orgName ??
                        "Developer"}
                    </span>
                  </Link>
                </li>
              ) : null}
              {organizationProfile ? (
                <li className="detail-profile">
                  <span className="detail-label">Organization</span>
                  <Link
                    className="detail-profile-card"
                    href={`/profiles/${encodeURIComponent(organizationProfile.sub)}`}
                  >
                    <span className="detail-profile-avatar">
                      {organizationProfile.displayName?.[0] ??
                        organizationProfile.orgName?.[0] ??
                        "O"}
                    </span>
                    <span>
                      {organizationProfile.orgName ??
                        organizationProfile.displayName ??
                        "Organization"}
                    </span>
                  </Link>
                </li>
              ) : null}
              <li>
                <strong>Status:</strong> {project.status}
              </li>
              <li>
                <strong>Type:</strong> {project.type ?? "n/a"}
              </li>
              <li>
                <strong>Capacity:</strong> {project.capacityMw ?? "n/a"} MW
              </li>
              <li>
                <strong>Homes powered:</strong> {project.homesPowered ?? "n/a"}
              </li>
              <li>
                <strong>Timeline:</strong> {project.startPeriod ?? "n/a"} →{" "}
                {project.endPeriod ?? "n/a"}
              </li>
            </ul>
          </div>
        </div>
      ) : null}

      {tab === "qa" ? <QASection projectId={project.id} canAnswer={canAnswer} /> : null}
      {tab === "chat" ? <ProjectChat projectId={project.id} /> : null}

      {tab === "polls" ? (
        <div>
          <PollingOverview projectId={project.id} canVote={role !== "developer"} />
          {role === "developer" ? (
            <div className="timeline-header">
              <h2 className="card-title">Polling</h2>
              <button
                className="button primary"
                type="button"
                onClick={() => setShowPollModal(true)}
              >
                Add poll
              </button>
            </div>
          ) : (
            <h2 className="card-title">Polling</h2>
          )}
          <PollsPanel
            projectId={project.id}
            polls={polls}
            onPollsChange={setPolls}
            canVote={role !== "developer"}
          />
          {showPollModal ? (
            <div className="modal-backdrop" role="dialog" aria-modal="true">
              <div className="modal-card">
                <CreatePollForm
                  projectId={project.id}
                  defaultScope="project"
                  onCreated={(poll) => setPolls((prev) => [poll, ...prev])}
                  onClose={() => setShowPollModal(false)}
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "timeline" ? (
        <div>
          {role === "developer" ? (
            <div className="timeline-header">
              <h2 className="card-title">Timeline</h2>
              <button
                className="button primary"
                type="button"
                onClick={() => setShowUpdateModal(true)}
              >
                Add milestone
              </button>
            </div>
          ) : (
            <h2 className="card-title">Timeline</h2>
          )}
          <TimelineCard
            updates={updateList}
            startPeriod={project.startPeriod}
            endPeriod={project.endPeriod}
          />
          {showUpdateModal ? (
            <div className="modal-backdrop" role="dialog" aria-modal="true">
              <div className="modal-card">
                <CreateUpdateForm
                  projectId={project.id}
                  initialKind="milestone"
                  onCreated={(update) =>
                    setUpdateList((prev) => [update, ...prev])
                  }
                  onClose={() => setShowUpdateModal(false)}
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "info" ? (
        <div>
          <ProjectResources projectId={project.id} canEdit={role === "developer"} />
        </div>
      ) : null}

      {tab === "org" ? (
        <OrganizationTab
          projectId={project.id}
          viewerOrgSub={role === "organization" ? viewerSub : null}
          canEditStatement={role === "organization"}
        />
      ) : null}

      {showProjectEditor ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxHeight: "85vh", overflowY: "auto" }}>
            <ProjectEditor
              projectId={project.id}
              project={project}
              variant="plain"
              onClose={() => setShowProjectEditor(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
