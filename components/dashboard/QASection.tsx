"use client";

import { useCallback, useEffect, useState } from "react";
import { ListEnd } from "lucide-react";
import QAAccordion from "@/components/dashboard/QAAccordion";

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

type Category = {
  id?: number;
  name: string;
};

type QASummary = {
  overall_summary: string;
  category_summaries: Array<{ category: string; summary: string }>;
};

const defaultCategoryNames = ["Environmental", "Aesthetic", "Economic", "Other"];

export default function QASection({
  projectId,
  canAnswer,
}: {
  projectId: number;
  canAnswer?: boolean;
}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newQuestionByCategory, setNewQuestionByCategory] = useState<
    Record<string, string>
  >({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<QASummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summarySpeaking, setSummarySpeaking] = useState(false);
  const [summarySpeakError, setSummarySpeakError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [questionRes, categoryRes] = await Promise.all([
      fetch(`/api/questions?projectId=${projectId}`),
      fetch(`/api/question-categories?projectId=${projectId}`),
    ]);

    if (questionRes.ok) {
      const data = (await questionRes.json()) as { questions?: Question[] };
      setQuestions(data.questions ?? []);
    }

    if (categoryRes.ok) {
      const data = (await categoryRes.json()) as { categories?: Category[] };
      setCategories(data.categories ?? []);
    }
  }, [projectId]);

  const loadSummary = useCallback(async () => {
    const res = await fetch(`/api/questions/summary?projectId=${projectId}`);
    if (!res.ok) return;
    const data = (await res.json()) as { summary?: QASummary | null };
    setSummary(data.summary ?? null);
    setSummaryError(null);
  }, [projectId]);

  useEffect(() => {
    load();
    loadSummary();
  }, [load, loadSummary]);

  const submitQuestion = async (categoryName: string) => {
    const draft = newQuestionByCategory[categoryName]?.trim();
    if (!draft) return;
    setLoading(true);
    await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, question: draft, category: categoryName }),
    });
    setNewQuestionByCategory((prev) => ({ ...prev, [categoryName]: "" }));
    await load();
    setLoading(false);
  };

  const submitCategory = async () => {
    const name = newCategoryName.trim();
    if (!name) return;
    setLoading(true);
    await fetch("/api/question-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, name }),
    });
    setNewCategoryName("");
    await load();
    setLoading(false);
  };

  const removeCategory = async (categoryId?: number) => {
    if (!categoryId) return;
    setLoading(true);
    await fetch(`/api/question-categories/${categoryId}`, { method: "DELETE" });
    await load();
    setLoading(false);
  };

  const categoryBuckets: Category[] = (() => {
    const list: Category[] =
      categories.length > 0
        ? categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))
        : defaultCategoryNames.map((name) => ({ name }));
    const fromQuestions: Category[] = Array.from(
      new Set(questions.map((q) => q.category).filter(Boolean))
    ).map((name) => ({ name }));
    const merged = [...list, ...fromQuestions];
    const seen = new Set<string>();
    return merged.filter((category) => {
      const key = category.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  const toggleCategory = (name: string) => {
    setOpenCategories((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const generateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    const res = await fetch("/api/questions/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { summary?: QASummary | null };
      setSummary(data.summary ?? null);
    } else {
      const data = (await res.json()) as { error?: string };
      setSummaryError(data.error ?? "Unable to generate summary.");
    }
    setSummaryLoading(false);
  };

  const speakSummary = async () => {
    if (!summary) return;
    if (summarySpeaking) return;
    const text = [
      summary.overall_summary,
      ...summary.category_summaries.map(
        (item) => `${item.category}: ${item.summary}`
      ),
    ]
      .join(" ")
      .trim();
    if (!text) return;
    setSummarySpeakError(null);
    setSummarySpeaking(true);

    try {
      const res = await fetch("/api/text-to-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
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
      <div className="qa-header">
        <h2 className="card-title">Q&A</h2>
        <div className="qa-header-actions">
          <button
            className="button ghost qa-summary-button"
            type="button"
            onClick={() => {
              setSummaryModalOpen(true);
              void generateSummary();
            }}
            disabled={summaryLoading}
          >
            <ListEnd size={16} aria-hidden="true" />
            {summaryLoading ? "Summarizing..." : "Generate summary"}
          </button>
          {canAnswer ? (
            <div className="qa-category-add">
              <input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Add question category"
              />
              <button
                className="button primary"
                disabled={!newCategoryName.trim() || loading}
                onClick={submitCategory}
              >
                Add category
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {summaryModalOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card qa-summary-modal">
            <div className="qa-summary-modal-header">
              <h3 className="card-title">Q&A Summary</h3>
              <button
                className="button ghost"
                type="button"
                onClick={() => setSummaryModalOpen(false)}
              >
                Close
              </button>
            </div>
            {summaryLoading ? (
              <p className="qa-summary-empty">Generating summary...</p>
            ) : summary ? (
              <div className="qa-summary-body">
                <p className="qa-summary-overall">{summary.overall_summary}</p>
                <div className="qa-summary-categories">
                  {summary.category_summaries.map((item) => (
                    <div key={item.category} className="qa-summary-category">
                      <p className="qa-summary-category-name">{item.category}</p>
                      <p className="qa-summary-category-text">{item.summary}</p>
                    </div>
                  ))}
                </div>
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
              </div>
            ) : (
              <p className="qa-summary-empty">No summary yet.</p>
            )}
            {summaryError ? <p className="qa-summary-error">{summaryError}</p> : null}
            {summarySpeakError ? (
              <p className="qa-summary-error">{summarySpeakError}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="qa-categories">
        {categoryBuckets.map((category) => {
          const open = openCategories[category.name] ?? false;
          const sortedQuestions = questions
            .filter(
              (q) => q.category.toLowerCase() === category.name.toLowerCase()
            )
            .sort((a, b) => {
              if (b.upvotes !== a.upvotes) return b.upvotes - a.upvotes;
              return b.createdAt - a.createdAt;
            });
          return (
            <div key={category.name} className="qa-category">
              <div
                className="qa-category-row"
                role="button"
                tabIndex={0}
                onClick={() => toggleCategory(category.name)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleCategory(category.name);
                  }
                }}
                aria-expanded={open}
                aria-label={
                  open ? `Collapse ${category.name}` : `Expand ${category.name}`
                }
              >
                <span className="qa-category-name">{category.name}</span>
                <div className="qa-category-actions">
                  {canAnswer && category.id ? (
                    <button
                      className="button ghost qa-category-remove"
                      type="button"
                      disabled={loading}
                      onClick={(event) => {
                        event.stopPropagation();
                        removeCategory(category.id);
                      }}
                    >
                      Remove
                    </button>
                  ) : null}
                  <button
                    className="qa-category-toggle"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleCategory(category.name);
                    }}
                    aria-label={open ? "Collapse category" : "Expand category"}
                  >
                    <span className="qa-toggle-icon">{open ? "–" : "+"}</span>
                  </button>
                </div>
              </div>
              {open ? (
                <div className="qa-category-body">
                  <QAAccordion
                    questions={sortedQuestions}
                    canAnswer={canAnswer}
                    onAnswerPosted={() => {
                      setSummary(null);
                      setSummaryError(null);
                    }}
                    onUpvote={async (id) => {
                      setLoading(true);
                      const res = await fetch(`/api/questions/${id}/upvote`, {
                        method: "POST",
                      });
                      if (res.ok) {
                        const data = (await res.json()) as {
                          question?: { id: number; upvotes: number };
                          upvoted?: boolean;
                        };
                        if (data.question) {
                          setQuestions((prev) =>
                            prev.map((q) =>
                              q.id === data.question?.id
                                ? {
                                    ...q,
                                    upvotes: data.question.upvotes,
                                    upvoted: Boolean(data.upvoted),
                                  }
                                : q
                            )
                          );
                        }
                      }
                      setLoading(false);
                    }}
                  />
                  <div className="qa-question-form">
                    <input
                      value={newQuestionByCategory[category.name] ?? ""}
                      onChange={(e) =>
                        setNewQuestionByCategory((prev) => ({
                          ...prev,
                          [category.name]: e.target.value,
                        }))
                      }
                      placeholder={`Ask about ${category.name}`}
                    />
                    <button
                      className="button primary"
                      disabled={!newQuestionByCategory[category.name]?.trim() || loading}
                      onClick={() => submitQuestion(category.name)}
                    >
                      {loading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
