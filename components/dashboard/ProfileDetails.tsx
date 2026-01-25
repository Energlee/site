"use client";

import { useState } from "react";

type ProfileDetailsProps = {
  name: string;
  summary?: string | null;
  contact?: string | null;
  canEdit?: boolean;
  onUpdated?: (next: { name: string; summary?: string | null; contact?: string | null }) => void;
};

export default function ProfileDetails({
  name,
  summary,
  contact,
  canEdit,
  onUpdated,
}: ProfileDetailsProps) {
  const [displayName, setDisplayName] = useState(name);
  const [profileSummary, setProfileSummary] = useState(summary ?? "");
  const [profileContact, setProfileContact] = useState(contact ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async () => {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        summary: profileSummary,
        contact: profileContact,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        profile?: { displayName?: string | null; summary?: string | null; contact?: string | null };
      };
      onUpdated?.({
        name: data.profile?.displayName ?? displayName,
        summary: data.profile?.summary ?? profileSummary,
        contact: data.profile?.contact ?? profileContact,
      });
      setMsg("Saved");
    } else {
      setMsg("Unable to save");
    }
    setSaving(false);
  };

  return (
    <div className="profile-details-card">
      <div className="profile-details-content">
        <div className="profile-details-field">
          <span className="profile-details-label">Name</span>
          {canEdit ? (
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          ) : (
            <p>{displayName}</p>
          )}
        </div>
        <div className="profile-details-field">
          <span className="profile-details-label">Summary</span>
          {canEdit ? (
            <textarea
              value={profileSummary}
              onChange={(e) => setProfileSummary(e.target.value)}
              rows={3}
            />
          ) : (
            <p>{profileSummary || "No summary yet."}</p>
          )}
        </div>
        <div className="profile-details-field">
          <span className="profile-details-label">Contact</span>
          {canEdit ? (
            <input value={profileContact} onChange={(e) => setProfileContact(e.target.value)} />
          ) : (
            <p>{profileContact || "No contact provided."}</p>
          )}
        </div>
      </div>
      {canEdit ? (
        <div className="profile-details-actions">
          <button className="button primary" onClick={submit} disabled={saving}>
            {saving ? "Saving..." : "Save profile"}
          </button>
          {msg ? <span className="helper-text">{msg}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
