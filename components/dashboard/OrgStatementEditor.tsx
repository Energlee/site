"use client";

import { useCallback, useEffect, useState } from "react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";

export default function OrgStatementEditor({
  orgSub,
  projectId,
  onSaved,
}: {
  orgSub: string;
  projectId?: number;
  onSaved?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const url = projectId
      ? `/api/statements?projectId=${projectId}`
      : `/api/statements?orgSub=${orgSub}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as {
      statements?: Array<{ title?: string; body?: string; orgSub?: string | null }>;
    };
    const rows = data.statements || [];
    const match = projectId ? rows.find((row) => row.orgSub === orgSub) : rows[0];
    if (match) {
      setTitle(match.title || "");
      setBody(match.body || "");
    } else {
      setTitle("");
      setBody("");
    }
  }, [orgSub, projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setMsg(null);
    const res = await fetch("/api/statements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, projectId }),
    });
    if (res.ok) {
      setMsg("Saved");
      onSaved?.();
    } else {
      setMsg("Unable to save");
    }
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Organization statement</h2>
      <div className="form-grid">
        <label className="field field-full">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field field-full">
          Statement (WYSIWYG)
          <RichTextEditor value={body} onChange={setBody} minHeight={180} />
        </label>
        <div className="field-full" style={{ display: "flex", gap: "0.6rem" }}>
          <button className="button primary" type="button" onClick={save}>
            Save statement
          </button>
          <button
            className="button ghost"
            type="button"
            onClick={() => setPreview((p) => !p)}
          >
            {preview ? "Hide preview" : "Show preview"}
          </button>
          {msg ? <span className="helper-text">{msg}</span> : null}
        </div>
      </div>
      {preview ? (
        <div className="review-card" style={{ marginTop: "1rem" }}>
          <h3>{title || "Statement"}</h3>
          <div className="body-text" dangerouslySetInnerHTML={{ __html: body || "—" }} />
        </div>
      ) : null}
    </div>
  );
}
