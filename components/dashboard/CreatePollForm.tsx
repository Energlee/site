"use client";

import { useEffect, useState } from "react";

type Scope = "project" | "org" | "general";

type Poll = {
  id: number;
  question: string;
  type: string;
  optionsJson?: string | null;
  active?: boolean;
};

export default function CreatePollForm({
  defaultScope = "project",
  projectId,
  orgSub,
  onCreated,
  onClose,
}: {
  defaultScope?: Scope;
  projectId?: number;
  orgSub?: string;
  onCreated?: (poll: Poll) => void;
  onClose?: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [scope, setScope] = useState<Scope>(defaultScope);
  const [type, setType] = useState("binary");
  const [options, setOptions] = useState<string[]>(["Yes", "No"]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [orgProjects, setOrgProjects] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(
    projectId
  );

  useEffect(() => {
    if (!orgSub) return;
    (async () => {
      const res = await fetch("/api/projects");
      if (!res.ok) return;
      const data = (await res.json()) as { projects?: Array<{ id: number; name: string }> };
      setOrgProjects(data.projects || []);
    })();
  }, [orgSub]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      if (scope === "project" && !selectedProjectId) {
        setMsg("Select a project first.");
        setSaving(false);
        return;
      }
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          scope,
          type,
          options: options.map((s) => s.trim()).filter(Boolean),
          projectId: scope === "project" ? selectedProjectId : undefined,
          orgSub,
        }),
      });
      if (!res.ok) throw new Error("create failed");
      const data = (await res.json()) as { poll: Poll };
      setMsg("Poll created");
      setQuestion("");
      if (scope === "project") {
        setSelectedProjectId(projectId);
      }
      onCreated?.(data.poll);
      onClose?.();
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
      {scope === "project" && orgSub ? (
        <label className="field">
          Project
          <select
            value={selectedProjectId ?? ""}
            onChange={(e) =>
              setSelectedProjectId(e.target.value ? Number(e.target.value) : undefined)
            }
            required
          >
            <option value="">Select a project</option>
            {orgProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="binary">Yes / No</option>
          <option value="multi">Multiple choice</option>
          <option value="freeform">Freeform</option>
        </select>
      </label>
      {type !== "freeform" ? (
        <div className="field field-full">
          <div className="justify-between" style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <span>Options</span>
            <button
              className="button ghost"
              type="button"
              onClick={() => setOptions((prev) => [...prev, `Option ${prev.length + 1}`])}
            >
              + Add option
            </button>
          </div>
          <div style={{ display: "grid", gap: "0.6rem", marginTop: "0.8rem" }}>
            {options.map((option, index) => (
              <div className="justify-between" key={index} style={{ display: "flex", gap: "0.6rem" }}>
                <input
                  value={option}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((value, idx) => (idx === index ? e.target.value : value))
                    )
                  }
                />
                <button
                  className="button ghost"
                  type="button"
                  onClick={() =>
                    setOptions((prev) => prev.filter((_, idx) => idx !== index))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <div className="field-full modal-actions">
        <button className="button primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Create poll"}
        </button>
        {onClose ? (
          <button className="button ghost" type="button" onClick={onClose}>
            Cancel
          </button>
        ) : null}
        {msg ? <span className="helper-text">{msg}</span> : null}
      </div>
    </form>
  );
}
