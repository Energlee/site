"use client";

import { useState } from "react";

export default function CreateUpdateForm({ projectId }: { projectId: number }) {
  const [kind, setKind] = useState("milestone");
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async () => {
    const res = await fetch("/api/updates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, kind, title, eventDate, body }),
    });
    setMsg(res.ok ? "Saved" : "Unable to save");
    if (res.ok) {
      setTitle("");
      setEventDate("");
      setBody("");
    }
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Add timeline update</h2>
      <div className="form-grid">
        <label className="field">
          Kind
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="milestone">Milestone</option>
            <option value="progress">Progress</option>
          </select>
        </label>
        <label className="field">
          Date (month/quarter)
          <input value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="Q2 2027" />
        </label>
        <label className="field field-full">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field field-full">
          Details
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
        </label>
        <button className="button primary" type="button" onClick={submit}>
          Add update
        </button>
        {msg ? <span className="helper-text">{msg}</span> : null}
      </div>
    </div>
  );
}
