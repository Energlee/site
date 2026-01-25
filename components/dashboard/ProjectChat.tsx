"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import useSpeechToText from "./useSpeechToText";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function ProjectChat({ projectId }: { projectId: number }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const {
    isRecording,
    isTranscribing,
    error: speechError,
    startRecording,
    stopRecording,
  } = useSpeechToText({
    onTranscript: (text) => {
      setDraft((prev) => {
        const trimmed = prev.trim();
        return trimmed ? `${trimmed} ${text}` : text;
      });
    },
  });

  useEffect(() => {
    if (!threadRef.current) return;
    threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages]);

  const canSend = useMemo(
    () => draft.trim().length > 0 && !loading && !isRecording && !isTranscribing,
    [draft, loading, isRecording, isTranscribing]
  );

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || loading) return;
    setError(null);
    setDraft("");
    setStreaming(false);
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Unable to get a response right now.");
        setLoading(false);
        return;
      }

      if (!res.body) {
        setError("No response stream available.");
        setLoading(false);
        return;
      }

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        if (!streaming) setStreaming(true);
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (!last || last.role !== "assistant") {
            updated.push({ role: "assistant", content: chunk });
            return updated;
          }
          updated[updated.length - 1] = {
            ...last,
            content: `${last.content}${chunk}`,
          };
          return updated;
        });
      }
    } catch {
      setError("Unable to get a response right now.");
    } finally {
      setLoading(false);
      setStreaming(false);
    }
  };

  return (
    <div className="info-card project-chat">
      <div className="project-chat-header">
        <h2 className="card-title">Project chat</h2>
        <p className="helper-text">
          Ask questions about this project and follow up for more details.
        </p>
      </div>

      <div className="project-chat-thread" ref={threadRef}>
        {messages.length === 0 ? (
          <p className="project-chat-empty">
            No messages yet. Ask about timeline, scope, or updates to get started.
          </p>
        ) : null}
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`project-chat-message ${message.role}`}
          >
            <p className="project-chat-meta">
              {message.role === "user" ? "You" : "Project assistant"}
            </p>
            <p className="project-chat-body">{message.content}</p>
          </div>
        ))}
        {loading && !streaming ? (
          <div className="project-chat-message assistant">
            <p className="project-chat-meta">Project assistant</p>
            <p className="project-chat-body">Thinking...</p>
          </div>
        ) : null}
      </div>

      <form className="project-chat-form" onSubmit={send}>
        <div className="field project-chat-input">
          <label htmlFor="project-chat-input">Your question</label>
          <textarea
            id="project-chat-input"
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about project details, milestones, or status."
          />
        </div>
        <div className="project-chat-actions">
          <button
            className="button ghost"
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={loading || isTranscribing}
          >
            {isRecording ? "Stop recording" : isTranscribing ? "Transcribing..." : "Record"}
          </button>
          <button className="button primary" type="submit" disabled={!canSend}>
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
      {error ? <p className="project-chat-error">{error}</p> : null}
      {speechError ? <p className="project-chat-error">{speechError}</p> : null}
    </div>
  );
}
