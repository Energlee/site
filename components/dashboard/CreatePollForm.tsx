"use client";

import { useState } from "react";

type Scope = "project" | "org" | "general";

export default function CreatePollForm({
  defaultScope = "project",
  projectId,
  orgSub,
}: {
  defaultScope?: Scope;
  projectId?: number;
  orgSub?: string;
}) {
  const [question, setQuestion] = useState("");
  const [scope, setScope] = useState<Scope>(defaultScope);
  const [type, setType] = useState("binary");
  const [options, setOptions] = useState("Yes,No");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          scope,
          type,
          options: options
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          projectId,
          orgSub,
        }),
      });
      if (!res.ok) throw new Error("create failed");
      setMsg("Poll created");
      setQuestion("");
    } catch {
      setMsg("Could not create poll");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field field-full">
        Question
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          placeholder="Are you in favor of this project?"
        />
      </label>
      <label className="field">
        Scope
        <select value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
          <option value="project">Project</option>
          <option value="org">Organization</option>
          <option value="general">General</option>
        </select>
      </label>
      <label className="field">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="binary">Yes / No</option>
          <option value="multi">Multiple choice</option>
          <option value="freeform">Freeform</option>
        </select>
      </label>
      {type !== "freeform" ? (
        <label className="field field-full">
          Options (comma separated)
          <input value={options} onChange={(e) => setOptions(e.target.value)} />
        </label>
      ) : null}
      <div className="field-full" style={{ display: "flex", gap: "0.8rem" }}>
        <button className="button primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Create poll"}
        </button>
        {msg ? <span className="helper-text">{msg}</span> : null}
      </div>
    </form>
  );
}
