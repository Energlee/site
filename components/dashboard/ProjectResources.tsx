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
      createdAt?: string | number | null;
    }>
  >([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/resources`);
    if (!res.ok) return;
    const data = (await res.json()) as {
      resources?: Array<{
        id: number;
        title: string;
        url: string;
        description?: string | null;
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
    const res = await fetch(`/api/projects/${projectId}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, url, description }),
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setDescription("");
      setMsg("Saved");
      load();
      setShowModal(false);
    } else {
      setMsg("Unable to save");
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
      <ul className="review-list" style={{ marginTop: "1rem" }}>
        {resources.map((r) => (
          <li key={r.id}>
            <strong>{r.title}</strong> · <a href={r.url}>{r.url}</a>
            {r.description ? (
              <div className="body-text" dangerouslySetInnerHTML={{ __html: r.description }} />
            ) : null}
            {r.createdAt ? (
              <p className="helper-text">
                Added {new Date(r.createdAt).toLocaleDateString()}
              </p>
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
