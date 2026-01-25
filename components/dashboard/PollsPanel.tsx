"use client";

import { useCallback, useEffect, useState } from "react";

type Poll = {
  id: number;
  question: string;
  type: string;
  optionsJson?: string | null;
  active?: boolean;
  pinned?: boolean;
};

type VoteSummary = {
  counts: Record<string, number>;
  total: number;
};

type MyVote = {
  optionId?: string | null;
  freeformText?: string | null;
};

export default function PollsPanel({
  projectId,
  polls,
  onPollsChange,
  canVote = true,
}: {
  projectId: number;
  polls?: Poll[];
  onPollsChange?: (polls: Poll[]) => void;
  canVote?: boolean;
}) {
  const [localPolls, setLocalPolls] = useState<Poll[]>([]);
  const [freeform, setFreeform] = useState<Record<number, string>>({});
  const [voteCounts, setVoteCounts] = useState<Record<number, VoteSummary>>({});
  const [myVotes, setMyVotes] = useState<Record<number, MyVote | null>>({});

  const load = useCallback(async () => {
    const res = await fetch(`/api/polls?projectId=${projectId}`);
    if (!res.ok) {
      return;
    }
    const data = (await res.json()) as { polls?: Poll[] };
    const next = data.polls || [];
    setLocalPolls(next);
    onPollsChange?.(next);
  }, [projectId, onPollsChange]);

  const loadVotes = useCallback(
    async (pollId: number) => {
      const res = await fetch(`/api/polls/${pollId}/votes`);
      if (!res.ok) return;
      const data = (await res.json()) as VoteSummary;
      setVoteCounts((prev) => ({ ...prev, [pollId]: data }));
    },
    [setVoteCounts]
  );

  const loadMyVote = useCallback(async (pollId: number) => {
    const res = await fetch(`/api/polls/${pollId}/my-vote`);
    if (!res.ok) return;
    const data = (await res.json()) as { vote: MyVote | null };
    setMyVotes((prev) => ({ ...prev, [pollId]: data.vote }));
    if (data.vote?.freeformText) {
      setFreeform((prev) => ({ ...prev, [pollId]: data.vote?.freeformText ?? "" }));
    }
  }, []);

  useEffect(() => {
    if (!polls) {
      load();
    }
  }, [load, polls]);

  useEffect(() => {
    if (polls) {
      setLocalPolls(polls);
    }
  }, [polls]);

  useEffect(() => {
    localPolls.forEach((poll) => {
      loadVotes(poll.id);
      loadMyVote(poll.id);
    });
  }, [localPolls, loadVotes, loadMyVote]);

  const vote = async (pollId: number, payload: { optionId?: string; freeformText?: string }) => {
    const res = await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return;
    await loadMyVote(pollId);
    await loadVotes(pollId);
  };

  const removeVote = async (pollId: number) => {
    const res = await fetch(`/api/polls/${pollId}/vote`, { method: "DELETE" });
    if (!res.ok) return;
    setMyVotes((prev) => ({ ...prev, [pollId]: null }));
    setFreeform((prev) => ({ ...prev, [pollId]: "" }));
    await loadVotes(pollId);
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Polling</h2>
      {[...localPolls]
        .sort((a, b) => Number(Boolean(b.active)) - Number(Boolean(a.active)))
        .filter((poll) => !poll.pinned)
        .map((poll) => {
        const options = poll.optionsJson
          ? (JSON.parse(poll.optionsJson) as string[])
          : [];
        const summary = voteCounts[poll.id];
        const myVote = myVotes[poll.id];
        const totalVotes = summary?.total ?? 0;
        const palette = ["#f28b43", "#5aa0ff", "#7ad28d", "#8b6bd2", "#f26b6b"];
        const slices = options.map((opt, index) => {
          const count = summary?.counts?.[opt] ?? 0;
          const pct = totalVotes > 0 ? (count / totalVotes) * 100 : 0;
          return { opt, count, pct, color: palette[index % palette.length] };
        });
        const gradient = slices
          .reduce(
            (
              acc: { offset: number; parts: string[] },
              slice: { pct: number; color: string }
            ) => {
              if (slice.pct <= 0) return acc;
              const start = acc.offset;
              const end = acc.offset + slice.pct;
              acc.parts.push(`${slice.color} ${start}% ${end}%`);
              acc.offset = end;
              return acc;
            },
            { offset: 0, parts: [] }
          )
          .parts.join(", ");
        return (
          <div key={poll.id} className="review-card" style={{ marginBottom: "1rem" }}>
            <p className="detail-value">{poll.question}</p>
            {poll.active === false ? (
              <p className="helper-text" style={{ marginTop: "0.5rem" }}>
                Closed poll
              </p>
            ) : null}
            {poll.type === "freeform" ? (
              <>
                <div style={{ display: "flex", gap: "0.6rem" }}>
                  <input
                    value={freeform[poll.id] ?? ""}
                    onChange={(e) =>
                      setFreeform((prev) => ({ ...prev, [poll.id]: e.target.value }))
                    }
                    placeholder="Your response"
                    disabled={!canVote || poll.active === false}
                  />
                  <button
                    className="button primary"
                    onClick={() => vote(poll.id, { freeformText: freeform[poll.id] })}
                    disabled={!canVote || poll.active === false}
                  >
                    Submit
                  </button>
                  {myVote?.freeformText ? (
                    <button
                      className="button ghost"
                      onClick={() => removeVote(poll.id)}
                      disabled={!canVote || poll.active === false}
                    >
                      Remove vote
                    </button>
                  ) : null}
                </div>
                <p className="helper-text" style={{ marginTop: "0.4rem" }}>
                  {myVote?.freeformText ? "You voted." : "No vote yet."}
                </p>
              </>
            ) : (
              <>
                <div className="pill-row">
                  {options.map((opt: string) => (
                    <button
                      key={opt}
                      className={`status-pill ${myVote?.optionId === opt ? "active" : ""}`}
                      onClick={() => vote(poll.id, { optionId: opt })}
                      disabled={!canVote || poll.active === false}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                  <p className="helper-text" style={{ marginTop: "0.4rem" }}>
                    {myVote?.optionId ? "You voted." : "No vote yet."}
                  </p>
                  {myVote?.optionId ? (
                    <button
                      className="button ghost"
                      onClick={() => removeVote(poll.id)}
                      disabled={!canVote || poll.active === false}
                    >
                      Remove vote
                    </button>
                  ) : null}
                </div>
                <div className="poll-breakdown">
                  <div
                    className="poll-pie"
                    style={{
                      background:
                        gradient && totalVotes > 0
                          ? `conic-gradient(${gradient})`
                          : "rgba(255, 255, 255, 0.06)",
                    }}
                  />
                  <div className="poll-legend">
                    {slices.map((slice) => (
                      <div key={slice.opt} className="poll-legend-row">
                        <span
                          className="poll-legend-swatch"
                          style={{ background: slice.color }}
                        />
                        <span>{slice.opt}</span>
                        <span className="poll-legend-count">
                          {slice.count} ({Math.round(slice.pct)}%)
                        </span>
                      </div>
                    ))}
                    <p className="helper-text">Total votes: {totalVotes}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
