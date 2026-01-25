"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ChatPanel from "./ChatPanel";
import OrgStatementEditor from "./OrgStatementEditor";

export default function OrganizationTab({
  projectId,
  viewerOrgSub,
  canEditStatement,
}: {
  projectId: number;
  viewerOrgSub?: string | null;
  canEditStatement?: boolean;
}) {
  const [statements, setStatements] = useState<
    Array<{
      id: number;
      orgSub: string;
      title: string;
      body: string;
      orgName?: string | null;
      displayName?: string | null;
    }>
  >([]);
  const [orgsInPlay, setOrgsInPlay] = useState<
    Array<{ orgSub: string; displayName?: string | null; orgName?: string | null }>
  >([]);

  const loadStatements = useCallback(async () => {
    const res = await fetch(`/api/statements?projectId=${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as {
      statements?: Array<{
        id: number;
        orgSub: string;
        title: string;
        body: string;
        orgName?: string | null;
        displayName?: string | null;
      }>;
    };
    setStatements(data.statements || []);
  }, [projectId]);

  useEffect(() => {
    loadStatements();
  }, [loadStatements]);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/projects/${projectId}/stars`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        orgs?: Array<{ orgSub: string; displayName?: string | null; orgName?: string | null }>;
      };
      setOrgsInPlay(data.orgs || []);
    })();
  }, [projectId]);

  return (
    <div>
      <div className="orgs-in-play">
        <p className="detail-label">Organizations in play:</p>
        <div className="orgs-in-play-list">
          {orgsInPlay.length === 0 ? (
            <span className="helper-text">No organizations starred yet.</span>
          ) : (
            orgsInPlay.map((org) => (
              <Link
                key={org.orgSub}
                className="orgs-in-play-item"
                href={`/profiles/${encodeURIComponent(org.orgSub)}`}
              >
                <span className="orgs-in-play-avatar">
                  {(org.orgName ?? org.displayName ?? "O")[0]}
                </span>
                <span>{org.orgName ?? org.displayName ?? "Organization"}</span>
              </Link>
            ))
          )}
        </div>
      </div>
      <div className="dashboard-grid">
        <ChatPanel projectId={projectId} title="Project chat" />
        <div>
          {canEditStatement && viewerOrgSub ? (
            <OrgStatementEditor
              orgSub={viewerOrgSub}
              projectId={projectId}
              onSaved={loadStatements}
            />
          ) : null}
          <div className="info-card" style={{ marginTop: "1rem" }}>
            <h2 className="card-title">Organization statements</h2>
            <ul className="review-list">
              {statements.map((s) => (
                <li key={s.id}>
                  <strong>{s.title}</strong>
                  <p className="helper-text">
                    By {s.orgName ?? s.displayName ?? "Organization"}
                  </p>
                  <div className="body-text" dangerouslySetInnerHTML={{ __html: s.body }} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
