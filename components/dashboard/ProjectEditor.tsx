"use client";

import { useEffect, useState } from "react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";
import type { ProjectRow } from "./ProjectTabs";

export default function ProjectEditor({
  projectId,
  project,
  variant = "card",
  onClose,
}: {
  projectId: number;
  project?: ProjectRow | null;
  variant?: "card" | "plain";
  onClose?: () => void;
}) {
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("proposed");
  const [capacityMw, setCapacityMw] = useState<number | "">("");
  const [homesPowered, setHomesPowered] = useState<number | "">("");
  const [startPeriod, setStartPeriod] = useState("");
  const [endPeriod, setEndPeriod] = useState("");
  const [serviceZip, setServiceZip] = useState("");
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number | "">("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;
    setSummary(project.summary ?? "");
    setDescription(project.description ?? "");
    setStatus(project.status ?? "proposed");
    setCapacityMw(project.capacityMw ?? "");
    setHomesPowered(project.homesPowered ?? "");
    setStartPeriod(project.startPeriod ?? "");
    setEndPeriod(project.endPeriod ?? "");
    setServiceZip(project.serviceZip ?? "");
    setServiceRadiusKm(project.serviceRadiusKm ?? "");
  }, [project]);

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary,
          description,
          status,
          capacityMw,
          homesPowered,
          startPeriod,
          endPeriod,
          serviceZip,
          serviceRadiusKm,
        }),
      });
      if (!res.ok) throw new Error("fail");
      setMsg("Saved");
    } catch {
      setMsg("Unable to save");
    } finally {
      setSaving(false);
    }
  };

  const content = (
    <>
      <h2 className="card-title">Project editor</h2>
      <div className="form-grid">
        <label className="field field-full">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="proposed">Proposed</option>
            <option value="approved">Approved</option>
          </select>
        </label>
        <label className="field">
          Capacity (MW)
          <input
            type="number"
            value={capacityMw}
            onChange={(e) => setCapacityMw(e.target.value ? Number(e.target.value) : "")}
            placeholder="150"
          />
        </label>
        <label className="field">
          Homes powered
          <input
            type="number"
            value={homesPowered}
            onChange={(e) => setHomesPowered(e.target.value ? Number(e.target.value) : "")}
            placeholder="30000"
          />
        </label>
        <label className="field">
          Start (month/quarter)
          <input value={startPeriod} onChange={(e) => setStartPeriod(e.target.value)} placeholder="Q3 2026" />
        </label>
        <label className="field">
          End (month/quarter)
          <input value={endPeriod} onChange={(e) => setEndPeriod(e.target.value)} placeholder="Q4 2029" />
        </label>
        <label className="field">
          Service ZIP
          <input value={serviceZip} onChange={(e) => setServiceZip(e.target.value)} placeholder="94110" />
        </label>
        <label className="field">
          Service radius (km)
          <input
            type="number"
            value={serviceRadiusKm}
            onChange={(e) => setServiceRadiusKm(e.target.value ? Number(e.target.value) : "")}
            placeholder="25"
          />
        </label>
        <label className="field field-full">
          Summary (WYSIWYG)
          <RichTextEditor
            value={summary}
            onChange={setSummary}
            placeholder="Short summary for community"
            minHeight={120}
          />
        </label>
        <label className="field field-full">
          Description (WYSIWYG)
          <RichTextEditor
            value={description}
            onChange={setDescription}
            placeholder="Full description, resources, contacts"
            minHeight={180}
          />
        </label>
        <div className="field-full" style={{ display: "flex", gap: "0.6rem" }}>
          <button className="button primary" type="button" onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            className="button ghost"
            type="button"
            onClick={() => setPreview((p) => !p)}
          >
            {preview ? "Hide preview" : "Show preview"}
          </button>
          {onClose ? (
            <button className="button ghost" type="button" onClick={onClose}>
              Close
            </button>
          ) : null}
          {msg ? <span className="helper-text">{msg}</span> : null}
        </div>
      </div>
      {preview ? (
        <div className="review-card" style={{ marginTop: "1rem" }}>
          <h3>Preview</h3>
          <p className="body-text">Status: {status}</p>
          <p className="body-text">Capacity: {capacityMw || "n/a"} MW</p>
          <p className="body-text">Homes: {homesPowered || "n/a"}</p>
          <p className="body-text">Service ZIP: {serviceZip || "n/a"}</p>
          <p className="body-text">Service radius: {serviceRadiusKm || "n/a"} km</p>
          <p className="body-text">Start: {startPeriod || "n/a"} · End: {endPeriod || "n/a"}</p>
          <h4>Summary</h4>
          <div className="body-text" dangerouslySetInnerHTML={{ __html: summary || "—" }} />
          <h4>Description</h4>
          <div className="body-text" dangerouslySetInnerHTML={{ __html: description || "—" }} />
        </div>
      ) : null}
    </>
  );

  if (variant === "plain") {
    return <div>{content}</div>;
  }

  return <div className="info-card">{content}</div>;
}
