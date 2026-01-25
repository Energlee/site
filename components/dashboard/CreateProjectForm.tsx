"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AddressPreview from "@/components/onboarding/AddressPreview";

type CreateProjectFormProps = {
  returnTo?: string;
};

const parseNumber = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export default function CreateProjectForm({ returnTo }: CreateProjectFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("proposed");
  const [type, setType] = useState("solar");
  const [capacityMw, setCapacityMw] = useState("");
  const [homesPowered, setHomesPowered] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [serviceZip, setServiceZip] = useState("");
  const [serviceLat, setServiceLat] = useState<number | null>(null);
  const [serviceLng, setServiceLng] = useState<number | null>(null);
  const [serviceRadiusKm, setServiceRadiusKm] = useState("");
  const [startPeriod, setStartPeriod] = useState("");
  const [endPeriod, setEndPeriod] = useState("");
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
        body: JSON.stringify({
          name,
          status,
          type,
          capacityMw: parseNumber(capacityMw),
          homesPowered: parseNumber(homesPowered),
          summary,
          description,
          serviceZip,
          serviceLat,
          serviceLng,
          serviceRadiusKm: parseNumber(serviceRadiusKm),
          startPeriod,
          endPeriod,
        }),
      });
      if (!res.ok) throw new Error("Unable to create project");
      const data = (await res.json()) as { project: { name: string } };
      setSuccess(`Created ${data.project.name}`);
      if (returnTo) {
        router.push(returnTo);
      } else {
        setName("");
        setSummary("");
        setDescription("");
      }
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
      <label className="field">
        Capacity (MW)
        <input
          type="number"
          inputMode="decimal"
          value={capacityMw}
          onChange={(e) => setCapacityMw(e.target.value)}
          placeholder="50"
        />
      </label>
      <label className="field">
        Homes powered
        <input
          type="number"
          inputMode="numeric"
          value={homesPowered}
          onChange={(e) => setHomesPowered(e.target.value)}
          placeholder="12000"
        />
      </label>
      <label className="field field-full">
        Summary
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={3}
          placeholder="Short overview for community members."
        />
      </label>
      <label className="field field-full">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Longer project details and context."
        />
      </label>
      <label className="field">
        Service ZIP
        <input
          value={serviceZip}
          onChange={(e) => setServiceZip(e.target.value)}
          placeholder="94107"
        />
      </label>
      <label className="field">
        Service radius (km)
        <input
          type="number"
          inputMode="decimal"
          value={serviceRadiusKm}
          onChange={(e) => setServiceRadiusKm(e.target.value)}
          placeholder="40"
        />
      </label>
      <div className="field-full">
        <AddressPreview
          address=""
          zip={serviceZip}
          coordinates={{ lat: serviceLat, lng: serviceLng }}
          onResolved={({ lat, lng }) => {
            setServiceLat(lat);
            setServiceLng(lng);
          }}
        />
      </div>
      <label className="field">
        Start period
        <input
          value={startPeriod}
          onChange={(e) => setStartPeriod(e.target.value)}
          placeholder="Q2 2025"
        />
      </label>
      <label className="field">
        End period
        <input
          value={endPeriod}
          onChange={(e) => setEndPeriod(e.target.value)}
          placeholder="Q4 2026"
        />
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
