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
    } else {
      setMsg("Unable to save");
    }
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Info & resources</h2>
      {canEdit ? (
        <div className="form-grid">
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
          <button className="button primary" type="button" onClick={submit}>
            Add resource
          </button>
          {msg ? <span className="helper-text">{msg}</span> : null}
        </div>
      ) : null}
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
    </div>
  );
}
