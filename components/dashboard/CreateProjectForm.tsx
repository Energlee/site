"use client";

import { useState } from "react";

export default function CreateProjectForm() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("proposed");
  const [type, setType] = useState("solar");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, status, type }),
      });
      if (!res.ok) throw new Error("Unable to create project");
      const data = (await res.json()) as { project: { name: string } };
      setSuccess(`Created ${data.project.name}`);
      setName("");
    } catch {
      setError("Could not create project. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field">
        Project name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Sunrise Solar Farm"
        />
      </label>
      <label className="field">
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="proposed">Proposed</option>
          <option value="approved">Approved</option>
        </select>
      </label>
      <label className="field">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="solar">Solar</option>
          <option value="wind">Wind</option>
          <option value="storage">Storage</option>
          <option value="other">Other</option>
        </select>
      </label>
      <div className="field-full" style={{ display: "flex", gap: "0.8rem" }}>
        <button className="button primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Create project"}
        </button>
        {error ? <span className="helper-text">{error}</span> : null}
        {success ? <span className="status-pill">{success}</span> : null}
      </div>
    </form>
  );
}
