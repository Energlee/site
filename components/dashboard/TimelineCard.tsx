import { projectUpdates } from "@/lib/db/schema";
import type { InferSelectModel } from "drizzle-orm";
import { Flag, Trophy } from "lucide-react";

export type UpdateRow = InferSelectModel<typeof projectUpdates>;

export default function TimelineCard({
  updates,
  startPeriod,
  endPeriod,
}: {
  updates: UpdateRow[];
  startPeriod?: string | null;
  endPeriod?: string | null;
}) {
  const sorted = [...updates].sort((a, b) => {
    if (a.eventDate && b.eventDate) {
      return b.eventDate.localeCompare(a.eventDate);
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
  const milestoneColor = "#f28b43";
  const progressColor = "#5aa0ff";
  return (
    <div className="timeline">
      <div className="timeline-rail" aria-hidden="true" />
      {endPeriod ? (
        <div className="timeline-edge end">
          <div className="timeline-dot" />
          <p className="timeline-edge-label">Projected end: {endPeriod}</p>
        </div>
      ) : null}
      {sorted.map((u, index) => (
        <div
          key={u.id}
          className={`timeline-item ${index % 2 === 0 ? "left" : "right"}`}
        >
          <div className="timeline-content">
            <div
              className="timeline-icon"
              style={{
                background: u.kind === "milestone" ? milestoneColor : progressColor,
              }}
            >
              {u.kind === "milestone" ? (
                <Trophy aria-hidden="true" />
              ) : (
                <Flag aria-hidden="true" />
              )}
            </div>
            <div className="timeline-text">
              <p className="timeline-date">
                {u.eventDate ?? "Update"}
                {u.kind === "milestone" ? " · Milestone" : " · Progress"}
              </p>
              <h3 className="timeline-title">{u.title}</h3>
              {u.body ? <p className="timeline-body">{u.body}</p> : null}
            </div>
          </div>
        </div>
      ))}
      {sorted.length === 0 ? (
        <p className="helper-text">No timeline updates yet.</p>
      ) : null}
      {startPeriod ? (
        <div className="timeline-edge start">
          <div className="timeline-dot" />
          <p className="timeline-edge-label">Projected start: {startPeriod}</p>
        </div>
      ) : null}
    </div>
  );
}
