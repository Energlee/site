"use client";

import { useCallback, useEffect, useState } from "react";

type Poll = {
  id: number;
  question: string;
  type: string;
  optionsJson?: string | null;
};

export default function PollsPanel({ projectId }: { projectId: number }) {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [freeform, setFreeform] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    const res = await fetch(`/api/polls?projectId=${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { polls?: Poll[] };
    setPolls(data.polls || []);
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const vote = async (pollId: number, payload: { optionId?: string; freeformText?: string }) => {
    await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Polling</h2>
      {polls.map((poll) => {
        const options = poll.optionsJson ? JSON.parse(poll.optionsJson) : [];
        return (
          <div key={poll.id} className="review-card" style={{ marginBottom: "1rem" }}>
            <p className="detail-value">{poll.question}</p>
            {poll.type === "freeform" ? (
              <div style={{ display: "flex", gap: "0.6rem" }}>
                <input
                  value={freeform[poll.id] ?? ""}
                  onChange={(e) =>
                    setFreeform((prev) => ({ ...prev, [poll.id]: e.target.value }))
                  }
                  placeholder="Your response"
                />
                <button
                  className="button primary"
                  onClick={() => vote(poll.id, { freeformText: freeform[poll.id] })}
                >
                  Submit
                </button>
              </div>
            ) : (
              <div className="pill-row">
                {options.map((opt: string) => (
                  <button
                    key={opt}
                    className="status-pill"
                    onClick={() => vote(poll.id, { optionId: opt })}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
