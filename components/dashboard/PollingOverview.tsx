"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Poll = {
  id: number;
  question: string;
  type: string;
  optionsJson?: string | null;
  pinned?: boolean;
  active?: boolean;
};

type VoteSummary = {
  counts: Record<string, number>;
  total: number;
  freeformCounts?: Record<string, number>;
};

type MyVote = {
  optionId?: string | null;
  freeformText?: string | null;
};

type TopPollKey = "pros" | "consensus" | "concerns";

const TOP_POLLS: Array<{
  key: TopPollKey;
  question: string;
  type: "binary" | "freeform";
  options?: string[];
  defaults?: string[];
}> = [
  {
    key: "pros",
    question: "Largest Pros",
    type: "freeform",
    defaults: ["good for environment", "save on electricity bill"],
  },
  {
    key: "consensus",
    question: "General Consensus",
    type: "binary",
    options: ["Thumbs up", "Thumbs down"],
  },
  {
    key: "concerns",
    question: "Largest Concerns",
    type: "freeform",
    defaults: ["Noise", "land use conflict"],
  },
];

export default function PollingOverview({
  projectId,
  canVote,
}: {
  projectId: number;
  canVote: boolean;
}) {
  const [topPolls, setTopPolls] = useState<Record<TopPollKey, Poll | null>>({
    pros: null,
    consensus: null,
    concerns: null,
  });
  const [voteCounts, setVoteCounts] = useState<Record<number, VoteSummary>>({});
  const [myVotes, setMyVotes] = useState<Record<number, MyVote | null>>({});
  const [newPro, setNewPro] = useState("");
  const [newConcern, setNewConcern] = useState("");

  const loadPolls = useCallback(async () => {
    const res = await fetch(`/api/polls?projectId=${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { polls?: Poll[] };
    const rows = data.polls || [];

    const next: Record<TopPollKey, Poll | null> = {
      pros: null,
      consensus: null,
      concerns: null,
    };

    TOP_POLLS.forEach((def) => {
      next[def.key] =
        rows.find((row) => row.pinned && row.question === def.question) ?? null;
    });

    const missing = TOP_POLLS.filter((def) => !next[def.key]);
    if (missing.length > 0) {
      const created = await Promise.all(
        missing.map(async (def) => {
          const createRes = await fetch("/api/polls", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              projectId,
              scope: "project",
              question: def.question,
              type: def.type,
              options: def.options,
              pinned: true,
              active: true,
            }),
          });
          if (!createRes.ok) return null;
          const createdData = (await createRes.json()) as { poll?: Poll };
          return { key: def.key, poll: createdData.poll ?? null };
        })
      );

      created.forEach((entry) => {
        if (entry?.poll) {
          next[entry.key] = entry.poll;
        }
      });
    }

    setTopPolls(next);
  }, [projectId]);

  const loadVotes = useCallback(async (pollId: number) => {
    const res = await fetch(`/api/polls/${pollId}/votes`);
    if (!res.ok) return;
    const data = (await res.json()) as VoteSummary;
    setVoteCounts((prev) => ({ ...prev, [pollId]: data }));
  }, []);

  const loadMyVote = useCallback(async (pollId: number) => {
    const res = await fetch(`/api/polls/${pollId}/my-vote`);
    if (!res.ok) return;
    const data = (await res.json()) as { vote: MyVote | null };
    setMyVotes((prev) => ({ ...prev, [pollId]: data.vote }));
  }, []);

  const castVote = useCallback(
    async (pollId: number, payload: { optionId?: string; freeformText?: string }) => {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (res.status === 409) {
          await loadMyVote(pollId);
        }
        return;
      }
      await loadMyVote(pollId);
      await loadVotes(pollId);
    },
    [loadMyVote, loadVotes]
  );

  const removeVote = useCallback(
    async (pollId: number) => {
      const res = await fetch(`/api/polls/${pollId}/vote`, { method: "DELETE" });
      if (!res.ok) return;
      setMyVotes((prev) => ({ ...prev, [pollId]: null }));
      await loadVotes(pollId);
    },
    [loadVotes]
  );

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

  useEffect(() => {
    Object.values(topPolls).forEach((poll) => {
      if (!poll?.id) return;
      loadVotes(poll.id);
      loadMyVote(poll.id);
    });
  }, [topPolls, loadVotes, loadMyVote]);

  const buildFreeformItems = useCallback(
    (pollId: number, defaults: string[] = []) => {
      const summary = voteCounts[pollId];
      const counts = summary?.freeformCounts ?? {};
      const items = Object.entries(counts).map(([label, count]) => ({
        id: label,
        label,
        count,
      }));
      defaults.forEach((label) => {
        if (!counts[label]) {
          items.push({ id: label, label, count: 0 });
        }
      });
      return items.sort((a, b) => b.count - a.count);
    },
    [voteCounts]
  );

  const consensusPoll = topPolls.consensus;
  const consensusOptions = consensusPoll?.optionsJson
    ? (JSON.parse(consensusPoll.optionsJson) as string[])
    : TOP_POLLS.find((def) => def.key === "consensus")?.options ?? [];
  const consensusSummary = consensusPoll ? voteCounts[consensusPoll.id] : null;
  const consensusTotal = consensusSummary?.total ?? 0;
  const consensusSlices = consensusOptions.map((label, index) => ({
    label,
    count: consensusSummary?.counts?.[label] ?? 0,
    color: index === 0 ? "#68b154" : "#d26a5c",
  }));

  const consensusGradient = useMemo(() => {
    let offset = 0;
    const parts: string[] = [];
    consensusSlices.forEach((slice) => {
      if (consensusTotal === 0) return;
      const pct = (slice.count / consensusTotal) * 100;
      parts.push(`${slice.color} ${offset}% ${offset + pct}%`);
      offset += pct;
    });
    return parts.join(", ");
  }, [consensusSlices, consensusTotal]);

  const prosPoll = topPolls.pros;
  const concernsPoll = topPolls.concerns;
  const prosDefaults = TOP_POLLS.find((def) => def.key === "pros")?.defaults ?? [];
  const concernsDefaults =
    TOP_POLLS.find((def) => def.key === "concerns")?.defaults ?? [];
  const pros = prosPoll ? buildFreeformItems(prosPoll.id, prosDefaults) : [];
  const concerns = concernsPoll ? buildFreeformItems(concernsPoll.id, concernsDefaults) : [];
  const maxPros = Math.max(...pros.map((item) => item.count), 1);
  const maxConcerns = Math.max(...concerns.map((item) => item.count), 1);

  return (
    <div className="polling-overview">
      <div className="polling-panel">
        <h3 className="polling-panel-title">Largest Pros</h3>
        <div className="polling-bars">
          {pros.map((item) => {
            const hasVoted = prosPoll ? Boolean(myVotes[prosPoll.id]) : false;
            const disabled = !prosPoll || !canVote || hasVoted || prosPoll?.active === false;
            return (
              <div key={item.id} className="polling-bar-row">
                <div className="polling-bar-label">{item.label}</div>
                <div className="polling-bar-track">
                  <div
                    className="polling-bar-fill"
                    style={{ width: `${(item.count / maxPros) * 100}%` }}
                  />
                </div>
                <div className="polling-bar-count">{item.count}</div>
                <button
                  className="polling-bar-vote"
                  type="button"
                  onClick={() =>
                    prosPoll ? castVote(prosPoll.id, { freeformText: item.label }) : null
                  }
                  aria-label={`Upvote ${item.label}`}
                  disabled={disabled}
                >
                  +
                </button>
              </div>
            );
          })}
        </div>
        <div className="polling-input-row">
          <input
            value={newPro}
            onChange={(e) => setNewPro(e.target.value)}
            maxLength={50}
            placeholder="Add a pro (max 50 characters)"
            disabled={!prosPoll || !canVote || Boolean(prosPoll && myVotes[prosPoll.id])}
          />
          <button
            className="button primary"
            type="button"
            onClick={() => {
              if (!prosPoll) return;
              castVote(prosPoll.id, { freeformText: newPro });
              setNewPro("");
            }}
            disabled={
              !prosPoll ||
              !newPro.trim() ||
              !canVote ||
              Boolean(prosPoll && myVotes[prosPoll.id])
            }
          >
            Add
          </button>
          {prosPoll && myVotes[prosPoll.id] ? (
            <button
              className="button ghost"
              type="button"
              onClick={() => removeVote(prosPoll.id)}
              disabled={!canVote || prosPoll.active === false}
            >
              Remove vote
            </button>
          ) : null}
        </div>
        <p className="helper-text" style={{ marginTop: "0.4rem" }}>
          {prosPoll && myVotes[prosPoll.id] ? "You voted." : "No vote yet."}
        </p>
      </div>

      <div className="polling-panel polling-consensus">
        <h3 className="polling-panel-title">General Consensus</h3>
        <div className="polling-consensus-chart">
          <div
            className="polling-consensus-pie"
            style={{
              background:
                consensusTotal > 0
                  ? `conic-gradient(${consensusGradient})`
                  : "rgba(255, 255, 255, 0.2)",
            }}
          />
          <div className="polling-consensus-legend">
            {consensusSlices.map((slice) => (
              <div key={slice.label} className="polling-legend-row">
                <span
                  className="polling-legend-swatch"
                  style={{ background: slice.color }}
                />
                <span>{slice.label}</span>
                <span className="polling-legend-count">{slice.count}</span>
              </div>
            ))}
            <p className="helper-text">Total votes: {consensusTotal}</p>
          </div>
        </div>
        <div className="polling-consensus-actions">
          {consensusOptions.map((label, index) => {
            const hasVoted = consensusPoll ? Boolean(myVotes[consensusPoll.id]) : false;
            const disabled =
              !consensusPoll || !canVote || hasVoted || consensusPoll?.active === false;
            const active = consensusPoll
              ? myVotes[consensusPoll.id]?.optionId === label
              : false;
            return (
              <button
                key={label}
                className={`polling-thumb ${active ? "active" : ""}`}
                type="button"
                onClick={() =>
                  consensusPoll ? castVote(consensusPoll.id, { optionId: label }) : null
                }
                aria-label={label}
                disabled={disabled}
              >
                {index === 0 ? "👍" : "👎"}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
          <p className="helper-text" style={{ marginTop: "0.4rem" }}>
            {consensusPoll && myVotes[consensusPoll.id] ? "You voted." : "No vote yet."}
          </p>
          {consensusPoll && myVotes[consensusPoll.id] ? (
            <button
              className="button ghost"
              type="button"
              onClick={() => removeVote(consensusPoll.id)}
              disabled={!canVote || consensusPoll.active === false}
            >
              Remove vote
            </button>
          ) : null}
        </div>
      </div>

      <div className="polling-panel">
        <h3 className="polling-panel-title">Largest Concerns</h3>
        <div className="polling-bars">
          {concerns.map((item) => {
            const hasVoted = concernsPoll ? Boolean(myVotes[concernsPoll.id]) : false;
            const disabled =
              !concernsPoll || !canVote || hasVoted || concernsPoll?.active === false;
            return (
              <div key={item.id} className="polling-bar-row">
                <div className="polling-bar-label">{item.label}</div>
                <div className="polling-bar-track">
                  <div
                    className="polling-bar-fill concern"
                    style={{ width: `${(item.count / maxConcerns) * 100}%` }}
                  />
                </div>
                <div className="polling-bar-count">{item.count}</div>
                <button
                  className="polling-bar-vote"
                  type="button"
                  onClick={() =>
                    concernsPoll
                      ? castVote(concernsPoll.id, { freeformText: item.label })
                      : null
                  }
                  aria-label={`Upvote ${item.label}`}
                  disabled={disabled}
                >
                  +
                </button>
              </div>
            );
          })}
        </div>
        <div className="polling-input-row">
          <input
            value={newConcern}
            onChange={(e) => setNewConcern(e.target.value)}
            maxLength={50}
            placeholder="Add a concern (max 50 characters)"
            disabled={
              !concernsPoll || !canVote || Boolean(concernsPoll && myVotes[concernsPoll.id])
            }
          />
          <button
            className="button primary"
            type="button"
            onClick={() => {
              if (!concernsPoll) return;
              castVote(concernsPoll.id, { freeformText: newConcern });
              setNewConcern("");
            }}
            disabled={
              !concernsPoll ||
              !newConcern.trim() ||
              !canVote ||
              Boolean(concernsPoll && myVotes[concernsPoll.id])
            }
          >
            Add
          </button>
          {concernsPoll && myVotes[concernsPoll.id] ? (
            <button
              className="button ghost"
              type="button"
              onClick={() => removeVote(concernsPoll.id)}
              disabled={!canVote || concernsPoll.active === false}
            >
              Remove vote
            </button>
          ) : null}
        </div>
        <p className="helper-text" style={{ marginTop: "0.4rem" }}>
          {concernsPoll && myVotes[concernsPoll.id] ? "You voted." : "No vote yet."}
        </p>
      </div>
    </div>
  );
}
