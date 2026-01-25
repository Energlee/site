"use client";

import { useEffect, useState } from "react";

export default function OrgStatementsList({ orgSub }: { orgSub: string }) {
  const [items, setItems] = useState<Array<{ id: number; title: string; body: string }>>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/statements?orgSub=${orgSub}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        statements?: Array<{ id: number; title: string; body: string }>;
      };
      setItems(data.statements || []);
    })();
  }, [orgSub]);

  if (!items.length) return null;

  return (
    <div className="info-card">
      <h2 className="card-title">Organization statements</h2>
      <ul className="review-list">
        {items.map((s) => (
          <li key={s.id}>
            <strong>{s.title}</strong>
            <div className="body-text" dangerouslySetInnerHTML={{ __html: s.body }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
