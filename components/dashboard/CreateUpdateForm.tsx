"use client";

import { useState } from "react";
import { projectUpdates } from "@/lib/db/schema";
import type { InferSelectModel } from "drizzle-orm";

type UpdateRow = InferSelectModel<typeof projectUpdates>;

type CreateUpdateFormProps = {
  projectId: number;
  initialKind?: "milestone" | "progress";
  onCreated?: (update: UpdateRow) => void;
  onClose?: () => void;
};

export default function CreateUpdateForm({
  projectId,
  initialKind = "milestone",
  onCreated,
  onClose,
}: CreateUpdateFormProps) {
  const [kind, setKind] = useState(initialKind);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    const res = await fetch("/api/updates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, kind, title, eventDate, body }),
    });
    setMsg(res.ok ? "Saved" : "Unable to save");
    if (res.ok) {
      const data = (await res.json()) as { update: UpdateRow };
      setTitle("");
      setEventDate("");
      setBody("");
      onCreated?.(data.update);
      onClose?.();
    }
    setSaving(false);
  };

  return (
    <div>
      <h2 className="card-title">Add timeline update</h2>
      <div className="form-grid" style={{ marginTop: "1rem" }}>
        <label className="field">
          Kind
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as "milestone" | "progress")}
          >
            <option value="milestone">Milestone</option>
            <option value="progress">Progress</option>
          </select>
        </label>
        <label className="field">
          Date (month/quarter)
          <input
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            placeholder="Q2 2027"
          />
        </label>
        <label className="field field-full">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field field-full">
          Details
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
        </label>
        <div className="field-full modal-actions">
          <button className="button primary" type="button" onClick={submit} disabled={saving}>
            {saving ? "Saving..." : "Add update"}
          </button>
          {onClose ? (
            <button className="button ghost" type="button" onClick={onClose}>
              Cancel
            </button>
          ) : null}
          {msg ? <span className="helper-text">{msg}</span> : null}
        </div>
      </div>
    </div>
  );
}
