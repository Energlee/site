"use client";

import { useEffect, useState } from "react";
import ChatPanel from "./ChatPanel";

export default function OrganizationTab({ projectId }: { projectId: number }) {
  const [statements, setStatements] = useState<
    Array<{ id: number; orgSub: string; title: string; body: string }>
  >([]);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/statements?projectId=${projectId}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        statements?: Array<{ id: number; orgSub: string; title: string; body: string }>;
      };
      setStatements(data.statements || []);
    })();
  }, [projectId]);

  return (
    <div className="dashboard-grid">
      <ChatPanel projectId={projectId} title="Project chat" />
      <div className="info-card">
        <h2 className="card-title">Organization statements</h2>
        <ul className="review-list">
          {statements.map((s) => (
            <li key={s.id}>
              <strong>{s.title}</strong>
              <div className="body-text" dangerouslySetInnerHTML={{ __html: s.body }} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
