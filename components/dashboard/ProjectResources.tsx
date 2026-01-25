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
  const [category, setCategory] = useState("Research");
  const [customCategory, setCustomCategory] = useState("");
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "category" | "starred">("date");
  const [starDrafts, setStarDrafts] = useState<Record<number, string>>({});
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
    if (!title || !url) return;
    setMsg(null);
    const pickedCategory = useCustomCategory
      ? customCategory.trim()
      : category.trim();
    const res = await fetch(`/api/projects/${projectId}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        url,
        description,
        category: pickedCategory || null,
      }),
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setDescription("");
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

  const explorerUrl = (signature: string, cluster?: string | null) => {
    const base = `https://explorer.solana.com/tx/${signature}`;
    if (!cluster || cluster === "mainnet-beta") return base;
    return `${base}?cluster=${cluster}`;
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
      </div>
      <ul className="review-list" style={{ marginTop: "1rem" }}>
        {sortedResources.map((r) => (
          <li key={r.id} className="resource-item">
            {r.category ? (
              <span
                className="resource-category"
                style={{
                  background: categoryColors[r.category] ?? "#5f6f5a",
                }}
              >
                {r.category}
              </span>
            ) : null}
            <strong>{r.title}</strong>
            <div className="resource-link">
              <span>Resource link:</span> <a href={r.url}>{r.url}</a>
            </div>
            {r.description ? (
              <div className="body-text" dangerouslySetInnerHTML={{ __html: r.description }} />
            ) : null}
            {r.solanaTxSignature ? (
              <div className="resource-verify">
                <span className="status-pill">Verified on Solana</span>
                <a href={explorerUrl(r.solanaTxSignature, r.solanaCluster)}>
                  View transaction
                </a>
              </div>
            ) : null}
            {r.resourceHash ? (
              <p className="helper-text resource-hash">Hash {r.resourceHash}</p>
            ) : null}
            {r.starred && r.starReason ? (
              <p className="resource-star-reason">{r.starReason}</p>
            ) : null}
            {r.createdAt ? (
              <p className="helper-text resource-date">
                Added {new Date(r.createdAt).toLocaleDateString()}
              </p>
            ) : null}
            {canEdit ? (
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
                Resource title
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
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
