"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
  status: string;
  type?: string | null;
};

type OrgProfile = {
  role: "organization";
  orgName?: string | null;
  orgScale?: string | null;
  orgAddress?: string | null;
  orgZip?: string | null;
  orgDescription?: string | null;
  orgLat?: number | null;
  orgLng?: number | null;
};

type DevProfile = {
  role: "developer";
  devCompanyName?: string | null;
  devCompanyUrl?: string | null;
  devDescription?: string | null;
  devHqAddress?: string | null;
  devHqZip?: string | null;
  devHqLat?: number | null;
  devHqLng?: number | null;
};

type OrgDevProfileSectionProps = {
  role: "organization" | "developer";
  profile: OrgProfile | DevProfile;
  projects: Project[];
};

type OrgDraft = {
  orgName: string;
  orgScale: string;
  orgAddress: string;
  orgZip: string;
  orgDescription: string;
  orgLat: string;
  orgLng: string;
};

type DevDraft = {
  devCompanyName: string;
  devCompanyUrl: string;
  devDescription: string;
  devHqAddress: string;
  devHqZip: string;
  devHqLat: string;
  devHqLng: string;
};

const toOptionalNumber = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export default function OrgDevProfileSection({
  role,
  profile,
  projects,
}: OrgDevProfileSectionProps) {
  const [currentProfile, setCurrentProfile] = useState(profile);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [orgDraft, setOrgDraft] = useState<OrgDraft>({
    orgName: "",
    orgScale: "",
    orgAddress: "",
    orgZip: "",
    orgDescription: "",
    orgLat: "",
    orgLng: "",
  });
  const [devDraft, setDevDraft] = useState<DevDraft>({
    devCompanyName: "",
    devCompanyUrl: "",
    devDescription: "",
    devHqAddress: "",
    devHqZip: "",
    devHqLat: "",
    devHqLng: "",
  });

  const profileName = useMemo(() => {
    if (role === "organization") {
      const org = currentProfile as OrgProfile;
      return org.orgName ?? "Organization";
    }
    const dev = currentProfile as DevProfile;
    return dev.devCompanyName ?? "Developer";
  }, [currentProfile, role]);

  const openEdit = () => {
    setMsg(null);
    if (role === "organization") {
      const org = currentProfile as OrgProfile;
      setOrgDraft({
        orgName: org.orgName ?? "",
        orgScale: org.orgScale ?? "",
        orgAddress: org.orgAddress ?? "",
        orgZip: org.orgZip ?? "",
        orgDescription: org.orgDescription ?? "",
        orgLat: org.orgLat?.toString() ?? "",
        orgLng: org.orgLng?.toString() ?? "",
      });
    } else {
      const dev = currentProfile as DevProfile;
      setDevDraft({
        devCompanyName: dev.devCompanyName ?? "",
        devCompanyUrl: dev.devCompanyUrl ?? "",
        devDescription: dev.devDescription ?? "",
        devHqAddress: dev.devHqAddress ?? "",
        devHqZip: dev.devHqZip ?? "",
        devHqLat: dev.devHqLat?.toString() ?? "",
        devHqLng: dev.devHqLng?.toString() ?? "",
      });
    }
    setShowModal(true);
  };

  const submit = async () => {
    setSaving(true);
    setMsg(null);

    if (role === "organization") {
      const orgLat = toOptionalNumber(orgDraft.orgLat);
      const orgLng = toOptionalNumber(orgDraft.orgLng);
      if (orgDraft.orgLat.trim() && orgLat === null) {
        setMsg("Organization latitude must be a number.");
        setSaving(false);
        return;
      }
      if (orgDraft.orgLng.trim() && orgLng === null) {
        setMsg("Organization longitude must be a number.");
        setSaving(false);
        return;
      }
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orgName: orgDraft.orgName,
          orgScale: orgDraft.orgScale,
          orgAddress: orgDraft.orgAddress,
          orgZip: orgDraft.orgZip,
          orgDescription: orgDraft.orgDescription,
          orgLat,
          orgLng,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { profile?: OrgProfile };
        if (data.profile) setCurrentProfile(data.profile);
        setShowModal(false);
      } else {
        setMsg("Unable to save");
      }
    } else {
      const devHqLat = toOptionalNumber(devDraft.devHqLat);
      const devHqLng = toOptionalNumber(devDraft.devHqLng);
      if (devDraft.devHqLat.trim() && devHqLat === null) {
        setMsg("HQ latitude must be a number.");
        setSaving(false);
        return;
      }
      if (devDraft.devHqLng.trim() && devHqLng === null) {
        setMsg("HQ longitude must be a number.");
        setSaving(false);
        return;
      }
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          devCompanyName: devDraft.devCompanyName,
          devCompanyUrl: devDraft.devCompanyUrl,
          devDescription: devDraft.devDescription,
          devHqAddress: devDraft.devHqAddress,
          devHqZip: devDraft.devHqZip,
          devHqLat,
          devHqLng,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { profile?: DevProfile };
        if (data.profile) setCurrentProfile(data.profile);
        setShowModal(false);
      } else {
        setMsg("Unable to save");
      }
    }

    setSaving(false);
  };

  const displayCoords =
    role === "organization"
      ? (() => {
          const org = currentProfile as OrgProfile;
          if (typeof org.orgLat === "number" && typeof org.orgLng === "number") {
            return `${org.orgLat}, ${org.orgLng}`;
          }
          return "Not provided";
        })()
      : (() => {
          const dev = currentProfile as DevProfile;
          if (typeof dev.devHqLat === "number" && typeof dev.devHqLng === "number") {
            return `${dev.devHqLat}, ${dev.devHqLng}`;
          }
          return "Not provided";
        })();

  return (
    <div className="profile-page">
      <div className="profile-hero">
        <div className="profile-avatar">{profileName[0] ?? "E"}</div>
        <div className="profile-hero-content">
          <h1 className="brand-title">{profileName}</h1>
          <p className="helper-text">{role} profile</p>
        </div>
      </div>
      <div className="profile-details-card">
        <div className="profile-details-content">
          {role === "organization" ? (
            <>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization name</span>
                <p>{(currentProfile as OrgProfile).orgName || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization scale</span>
                <p>{(currentProfile as OrgProfile).orgScale || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization address</span>
                <p>{(currentProfile as OrgProfile).orgAddress || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization ZIP</span>
                <p>{(currentProfile as OrgProfile).orgZip || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization description</span>
                <p>{(currentProfile as OrgProfile).orgDescription || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Organization coordinates</span>
                <p>{displayCoords}</p>
              </div>
            </>
          ) : (
            <>
              <div className="profile-details-field">
                <span className="profile-details-label">Company name</span>
                <p>{(currentProfile as DevProfile).devCompanyName || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Company website</span>
                <p>{(currentProfile as DevProfile).devCompanyUrl || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">Company description</span>
                <p>{(currentProfile as DevProfile).devDescription || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">HQ address</span>
                <p>{(currentProfile as DevProfile).devHqAddress || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">HQ ZIP</span>
                <p>{(currentProfile as DevProfile).devHqZip || "Not provided"}</p>
              </div>
              <div className="profile-details-field">
                <span className="profile-details-label">HQ coordinates</span>
                <p>{displayCoords}</p>
              </div>
            </>
          )}
        </div>
        <div className="profile-details-actions">
          <button className="button primary" type="button" onClick={openEdit}>
            Edit profile
          </button>
        </div>
      </div>
      <div className="profile-projects">
        <h2 className="card-title">Projects</h2>
        <ul className="review-list">
          {projects.map((project) => (
            <li key={project.id} className="profile-project-row">
              <div>
                <strong>{project.name}</strong>
                <p className="helper-text">
                  {project.status === "completed" ? "Completed" : "Active"} ·{" "}
                  {project.type ?? "n/a"}
                </p>
              </div>
              <Link className="button ghost" href={`/projects/${project.id}`}>
                Open
              </Link>
            </li>
          ))}
        </ul>
        {projects.length === 0 ? <p className="helper-text">No projects yet.</p> : null}
      </div>

      {showModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxHeight: "85vh", overflowY: "auto" }}>
            <h2 className="card-title">Edit profile</h2>
            <div className="form-grid" style={{ marginTop: "1rem" }}>
              {role === "organization" ? (
                <>
                  <label className="field field-full">
                    Organization name
                    <input
                      value={orgDraft.orgName}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgName: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization scale
                    <input
                      value={orgDraft.orgScale}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgScale: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization address
                    <input
                      value={orgDraft.orgAddress}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgAddress: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization ZIP
                    <input
                      value={orgDraft.orgZip}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgZip: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization description
                    <textarea
                      rows={4}
                      value={orgDraft.orgDescription}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({
                          ...prev,
                          orgDescription: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization latitude
                    <input
                      type="number"
                      step="any"
                      value={orgDraft.orgLat}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgLat: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Organization longitude
                    <input
                      type="number"
                      step="any"
                      value={orgDraft.orgLng}
                      onChange={(e) =>
                        setOrgDraft((prev) => ({ ...prev, orgLng: e.target.value }))
                      }
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="field field-full">
                    Company name
                    <input
                      value={devDraft.devCompanyName}
                      onChange={(e) =>
                        setDevDraft((prev) => ({
                          ...prev,
                          devCompanyName: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Company website
                    <input
                      value={devDraft.devCompanyUrl}
                      onChange={(e) =>
                        setDevDraft((prev) => ({
                          ...prev,
                          devCompanyUrl: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    Company description
                    <textarea
                      rows={4}
                      value={devDraft.devDescription}
                      onChange={(e) =>
                        setDevDraft((prev) => ({
                          ...prev,
                          devDescription: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    HQ address
                    <input
                      value={devDraft.devHqAddress}
                      onChange={(e) =>
                        setDevDraft((prev) => ({
                          ...prev,
                          devHqAddress: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    HQ ZIP
                    <input
                      value={devDraft.devHqZip}
                      onChange={(e) =>
                        setDevDraft((prev) => ({ ...prev, devHqZip: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    HQ latitude
                    <input
                      type="number"
                      step="any"
                      value={devDraft.devHqLat}
                      onChange={(e) =>
                        setDevDraft((prev) => ({ ...prev, devHqLat: e.target.value }))
                      }
                    />
                  </label>
                  <label className="field field-full">
                    HQ longitude
                    <input
                      type="number"
                      step="any"
                      value={devDraft.devHqLng}
                      onChange={(e) =>
                        setDevDraft((prev) => ({ ...prev, devHqLng: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}
              <div className="field-full modal-actions">
                <button className="button primary" type="button" onClick={submit}>
                  {saving ? "Saving..." : "Save changes"}
                </button>
                <button
                  className="button ghost"
                  type="button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                {msg ? <span className="helper-text">{msg}</span> : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
