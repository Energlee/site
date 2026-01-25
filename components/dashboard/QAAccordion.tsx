"use client";

import { useCallback, useEffect, useState } from "react";

type Answer = { id: number; body: string; createdAt: number };

type Question = {
  id: number;
  question: string;
  category: string;
  createdAt: number;
  askedByName: string;
  askedByLocation: string;
  upvotes: number;
  upvoted: boolean;
};

export default function QAAccordion({
  questions,
  canAnswer,
  onUpvote,
  onAnswerPosted,
}: {
  questions: Question[];
  canAnswer?: boolean;
  onUpvote?: (id: number) => Promise<void> | void;
  onAnswerPosted?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<number, Answer[]>>({});
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const loadAnswers = useCallback(async (id: number) => {
    const res = await fetch(`/api/questions/${id}/answer`);
    if (!res.ok) return;
    const data = (await res.json()) as { answers?: Answer[] };
    setAnswers((prev) => ({ ...prev, [id]: data.answers || [] }));
  }, []);

  const ensureAnswers = useCallback(
    async (id: number) => {
      if (!answers[id]) await loadAnswers(id);
    },
    [answers, loadAnswers]
  );

  const submitAnswer = async (id: number) => {
    const body = drafts[id];
    if (!body) return;
    await fetch(`/api/questions/${id}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setDrafts((prev) => ({ ...prev, [id]: "" }));
    await loadAnswers(id);
    onAnswerPosted?.();
  };

  const formatDateTime = (timestamp: number) =>
    new Date(timestamp).toLocaleString();

  useEffect(() => {
    questions.forEach((q) => {
      void ensureAnswers(q.id);
    });
  }, [questions, ensureAnswers]);

  return (
    <div>
      {questions.map((q) => (
        <div key={q.id} className="qa-question">
          <p className="qa-question-meta">
            {q.askedByName} · {formatDateTime(q.createdAt)} · {q.askedByLocation}
          </p>
          <p className="qa-question-text">{q.question}</p>
          <div className="qa-question-actions">
            <button
              className={`qa-icon-button ${q.upvoted ? "upvoted" : ""}`}
              type="button"
              onClick={() => onUpvote?.(q.id)}
              aria-label="Upvote question"
              aria-pressed={q.upvoted}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5l6 7h-4v7h-4v-7H6l6-7z" />
              </svg>
              <span className="qa-upvote-count">{q.upvotes}</span>
            </button>
          </div>
          <div className="qa-answer-panel">
            {(answers[q.id] || []).map((a) => (
              <div key={a.id} className="qa-answer">
                <p className="qa-answer-meta">
                  Developer Response · {formatDateTime(a.createdAt)}
                </p>
                <p className="qa-answer-body">{a.body}</p>
              </div>
            ))}
            {canAnswer ? (
              <div className="qa-answer-form">
                <input
                  value={drafts[q.id] ?? ""}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Write an answer"
                />
                <button className="button primary" onClick={() => submitAnswer(q.id)}>
                  Answer
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
