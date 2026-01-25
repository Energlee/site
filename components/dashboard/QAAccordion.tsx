"use client";

import { useState } from "react";

type Answer = { id: number; body: string };

type Question = { id: number; question: string; category: string };

export default function QAAccordion({
  questions,
  canAnswer,
}: {
  questions: Question[];
  canAnswer?: boolean;
}) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, Answer[]>>({});
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const loadAnswers = async (id: number) => {
    const res = await fetch(`/api/questions/${id}/answer`);
    if (!res.ok) return;
    const data = (await res.json()) as { answers?: Answer[] };
    setAnswers((prev) => ({ ...prev, [id]: data.answers || [] }));
  };

  const toggle = async (id: number) => {
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));
    if (!answers[id]) await loadAnswers(id);
  };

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
  };

  return (
    <div>
      {questions.map((q) => (
        <div key={q.id} className="accordion-item">
          <button className="button ghost" onClick={() => toggle(q.id)}>
            {open[q.id] ? "Hide" : "Show"} · {q.question}
          </button>
          {open[q.id] ? (
            <div style={{ marginTop: "0.6rem" }}>
              {(answers[q.id] || []).map((a) => (
                <div key={a.id} className="body-text" style={{ marginBottom: "0.4rem" }}>
                  {a.body}
                </div>
              ))}
              {canAnswer ? (
                <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.6rem" }}>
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
          ) : null}
        </div>
      ))}
    </div>
  );
}
