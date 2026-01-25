"use client";

import { useCallback, useEffect, useState } from "react";
import RichTextEditor from "@/components/dashboard/RichTextEditor";

export default function ProjectResources({
  projectId,
  canEdit,
}: {
  projectId: number;
  canEdit?: boolean;
}) {
  const [resources, setResources] = useState<
    Array<{
      id: number;
      title: string;
      url: string;
      description?: string | null;
      category?: string | null;
      resourceType?: string | null;
      contactEmail?: string | null;
      contactPhone?: string | null;
      starred?: boolean | null;
      starReason?: string | null;
      resourceHash?: string | null;
      solanaTxSignature?: string | null;
      solanaCluster?: string | null;
      createdAt?: string | number | null;
    }>
  >([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState<"resource" | "contact">("resource");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [category, setCategory] = useState("Research");
  const [customCategory, setCustomCategory] = useState("");
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "category" | "starred">("date");
  const [starDrafts, setStarDrafts] = useState<Record<number, string>>({});
  const [resourceSummary, setResourceSummary] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summarySpeaking, setSummarySpeaking] = useState(false);
  const [summarySpeakError, setSummarySpeakError] = useState<string | null>(null);
  const categoryColors: Record<string, string> = {
    Research: "#2f6fdd",
    Environmental: "#2f9d5f",
    "Local Homeowners": "#d18b3b",
    "Policy Updates": "#7a5fd1",
  };

  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/resources`);
    if (!res.ok) return;
    const data = (await res.json()) as {
      resources?: Array<{
        id: number;
        title: string;
        url: string;
        description?: string | null;
        category?: string | null;
        resourceType?: string | null;
        contactEmail?: string | null;
        contactPhone?: string | null;
        resourceHash?: string | null;
        solanaTxSignature?: string | null;
        solanaCluster?: string | null;
        createdAt?: string | number | null;
      }>;
    };
    setResources(data.resources || []);
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (resourceType === "contact") {
      if (!contactEmail.trim() && !contactPhone.trim()) {
        setMsg("Add an email or phone.");
        return;
      }
    } else if (!title || !url) {
      return;
    }
    setMsg(null);
    const pickedCategory = useCustomCategory
      ? customCategory.trim()
      : category.trim();
    const isContact = resourceType === "contact";
    const res = await fetch(`/api/projects/${projectId}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        url: isContact ? "" : url,
        description: isContact ? "" : description,
        category: isContact ? null : pickedCategory || null,
        resourceType,
        contactEmail: contactEmail.trim() || null,
        contactPhone: contactPhone.trim() || null,
      }),
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setDescription("");
      setContactEmail("");
      setContactPhone("");
      setResourceType("resource");
      setCustomCategory("");
      setUseCustomCategory(false);
      setCategory("Research");
      setMsg("Saved");
      load();
      setShowModal(false);
    } else {
      setMsg("Unable to save");
    }
  };

  const saveStar = async (resourceId: number, starred: boolean) => {
    const starReason = starDrafts[resourceId] ?? "";
    const res = await fetch(`/api/projects/${projectId}/resources`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceId, starred, starReason }),
    });
    if (res.ok) {
      load();
    }
  };

  const sortedResources = [...resources].sort((a, b) => {
    if (sortBy === "starred") {
      const aStar = a.starred ? 1 : 0;
      const bStar = b.starred ? 1 : 0;
      if (aStar !== bStar) return bStar - aStar;
    }
    if (sortBy === "category") {
      const aCat = (a.category ?? "").toLowerCase();
      const bCat = (b.category ?? "").toLowerCase();
      if (aCat !== bCat) return aCat.localeCompare(bCat);
    }
    const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bDate - aDate;
  });

  const contactResources = sortedResources.filter((r) => r.resourceType === "contact");
  const nonContactResources = sortedResources.filter((r) => r.resourceType !== "contact");

  const requestSummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/resources/summary`, {
        method: "POST",
      });
      const data = (await res.json()) as { summary?: string; error?: string };
      if (!res.ok) {
        setSummaryError(data.error || "Unable to summarize.");
        setResourceSummary(null);
      } else {
        setResourceSummary(data.summary ?? null);
      }
    } catch {
      setSummaryError("Unable to summarize.");
      setResourceSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  };

  const speakSummary = async () => {
    if (!resourceSummary) return;
    if (summarySpeaking) return;
    setSummarySpeakError(null);
    setSummarySpeaking(true);

    try {
      const res = await fetch("/api/text-to-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: resourceSummary.trim() }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setSummarySpeakError(data.error ?? "Unable to play audio right now.");
        return;
      }

      if (!res.body) {
        setSummarySpeakError("No audio stream available.");
        return;
      }

      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));
        }
      }
      const blob = new Blob(chunks, { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        setSummarySpeakError("Unable to play audio right now.");
      };
      await audio.play();
    } catch {
      setSummarySpeakError("Unable to play audio right now.");
    } finally {
      setSummarySpeaking(false);
    }
  };

  return (
    <div className="info-card">
      <div className="flex justify-between items-center">
      <h2 className="card-title">Info & resources</h2>
      {canEdit ? (
        // <div style={{ marginTop: "1rem" }}>
          <button className="button primary" type="button" onClick={() => setShowModal(true)}>
            Add resource
          </button>
        // </div>
      ) : null}
      </div>
      <div className="resource-toolbar">
        <label>
          Sort by
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="date">Date added</option>
            <option value="category">Category</option>
            <option value="starred">Starred</option>
          </select>
        </label>
        <button
          className="button ghost"
          type="button"
          onClick={requestSummary}
          disabled={summaryLoading}
        >
          {summaryLoading ? "Summarizing..." : "Summarize"}
        </button>
      </div>
      {resourceSummary || summaryError ? (
        <div className="resource-summary">
          {resourceSummary ? (
            <>
              <p className="body-text">{resourceSummary}</p>
              <div className="project-chat-speak-row">
                <button
                  className="button ghost"
                  type="button"
                  onClick={speakSummary}
                  disabled={summarySpeaking}
                >
                  {summarySpeaking ? "Speaking..." : "Speak"}
                </button>
              </div>
            </>
          ) : null}
          {summaryError ? <p className="helper-text">{summaryError}</p> : null}
          {summarySpeakError ? <p className="helper-text">{summarySpeakError}</p> : null}
        </div>
      ) : null}
      <ul className="review-list" style={{ marginTop: "1rem" }}>
        {[...contactResources, ...nonContactResources].map((r) => (
          <li
            key={r.id}
            className={`resource-item${r.resourceType === "contact" ? " contact-item" : ""}`}
          >
            {r.resourceType === "contact" ? (
              <span className="resource-category" style={{ background: "#1e6fbf" }}>
                Contact info
              </span>
            ) : r.category ? (
              <span
                className="resource-category"
                style={{
                  background: categoryColors[r.category] ?? "#5f6f5a",
                }}
              >
                {r.category}
              </span>
            ) : null}
            <strong>{r.title || (r.resourceType === "contact" ? "Contact info" : "Resource")}</strong>
            {r.resourceType === "contact" ? (
              <div className="resource-contact">
                {r.contactEmail ? (
                  <span>
                    Email: <a href={`mailto:${r.contactEmail}`}>{r.contactEmail}</a>
                  </span>
                ) : null}
                {r.contactPhone ? (
                  <span>
                    Phone: <a href={`tel:${r.contactPhone}`}>{r.contactPhone}</a>
                  </span>
                ) : null}
              </div>
            ) : (
              <div className="resource-link">
                <span>Resource link:</span> <a href={r.url}>{r.url}</a>
              </div>
            )}
            {r.description ? (
              <div className="body-text" dangerouslySetInnerHTML={{ __html: r.description }} />
            ) : null}
            {r.resourceHash ? (
              <div className="resource-verify">
                <span className="status-pill">Verified on Solana</span>
              </div>
            ) : null}
            {r.resourceHash ? (
              <p className="helper-text resource-hash">Solana Hash: {r.resourceHash}</p>
            ) : null}
            {r.starred && r.starReason ? (
              <p className="resource-star-reason">{r.starReason}</p>
            ) : null}
            {r.createdAt ? (
              <p className="helper-text resource-date">
                Added {new Date(r.createdAt).toLocaleDateString()}
              </p>
            ) : null}
            {canEdit && r.resourceType !== "contact" ? (
              <div className="resource-star-actions">
                <label className="resource-star-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(r.starred)}
                    onChange={(e) => saveStar(r.id, e.target.checked)}
                  />
                  Star resource
                </label>
                <input
                  value={starDrafts[r.id] ?? r.starReason ?? ""}
                  onChange={(e) =>
                    setStarDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  placeholder="Why is this starred?"
                  onBlur={() => {
                    if (r.starred) saveStar(r.id, true);
                  }}
                  disabled={!r.starred}
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {showModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="card-title">Add resource</h2>
            <div className="form-grid" style={{ marginTop: "1rem" }}>
              <label className="field field-full">
                Entry type
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as typeof resourceType)}
                >
                  <option value="resource">Resource</option>
                  <option value="contact">Contact info</option>
                </select>
              </label>
              <label className="field field-full">
                {resourceType === "contact" ? "Label (optional)" : "Resource title"}
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              {resourceType === "contact" ? (
                <>
                  <label className="field field-full">
                    Contact email
                    <input
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                    />
                  </label>
                  <label className="field field-full">
                    Contact phone
                    <input
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="field field-full">
                    URL
                    <input value={url} onChange={(e) => setUrl(e.target.value)} />
                  </label>
                  <label className="field field-full">
                    Category
                    <select
                      value={useCustomCategory ? "__custom__" : category}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "__custom__") {
                          setUseCustomCategory(true);
                        } else {
                          setUseCustomCategory(false);
                          setCategory(value);
                        }
                      }}
                    >
                      {[
                        "Research",
                        "Environmental",
                        "Local Homeowners",
                        "Policy Updates",
                        ...Array.from(
                          new Set(
                            resources
                              .map((r) => r.category)
                              .filter((value): value is string => Boolean(value))
                          )
                        ),
                      ]
                        .filter((value, index, arr) => arr.indexOf(value) === index)
                        .map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      <option value="__custom__">Custom category…</option>
                    </select>
                  </label>
                  {useCustomCategory ? (
                    <label className="field field-full">
                      Custom category
                      <input
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                      />
                    </label>
                  ) : null}
                  <label className="field field-full">
                    Description (WYSIWYG)
                    <RichTextEditor
                      value={description}
                      onChange={setDescription}
                      minHeight={120}
                    />
                  </label>
                </>
              )}
              <div className="field-full modal-actions">
                <button className="button primary" type="button" onClick={submit}>
                  Save resource
                </button>
                <button className="button ghost" type="button" onClick={() => setShowModal(false)}>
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
