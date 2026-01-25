"use client";

import { useCallback, useEffect, useState } from "react";
import QAAccordion from "@/components/dashboard/QAAccordion";

type Question = {
  id: number;
  question: string;
  category: string;
};

export default function QASection({
  projectId,
  canAnswer,
}: {
  projectId: number;
  canAnswer?: boolean;
}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [category, setCategory] = useState("general");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/questions?projectId=${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { questions?: Question[] };
    setQuestions(data.questions ?? []);
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const submitQuestion = async () => {
    setLoading(true);
    await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, question: newQuestion, category }),
    });
    setNewQuestion("");
    await load();
    setLoading(false);
  };


  const upvote = async (id: number) => {
    await fetch(`/api/questions/${id}/upvote`, { method: "POST" });
    await load();
  };

  return (
    <div className="info-card">
      <h2 className="card-title">Q&A</h2>
      <div className="field-full" style={{ display: "grid", gap: "0.6rem" }}>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="general">General</option>
          <option value="org">Organization</option>
          <option value="other">Other</option>
        </select>
        <input
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="Ask a question"
        />
        <button
          className="button primary"
          disabled={!newQuestion || loading}
          onClick={submitQuestion}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
      {(["general", "org", "other"] as const).map((bucket) => (
        <div key={bucket} style={{ marginTop: "1rem" }}>
          <p className="detail-label">{bucket}</p>
          <QAAccordion
            questions={questions.filter((q) => q.category === bucket)}
            canAnswer={canAnswer}
          />
          <div className="pill-row" style={{ marginTop: "0.6rem" }}>
            {questions
              .filter((q) => q.category === bucket)
              .map((q) => (
                <button className="status-pill" key={q.id} onClick={() => upvote(q.id)}>
                  Upvote
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
