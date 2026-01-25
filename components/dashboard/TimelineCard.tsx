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
  const parseEventDate = (value?: string | null) => {
    if (!value) return null;
    const raw = value.trim();
    if (!raw) return null;
    const quarterMatch = /^Q([1-4])\s*(\d{4})$/i.exec(raw);
    if (quarterMatch) {
      const quarter = Number(quarterMatch[1]);
      const year = Number(quarterMatch[2]);
      return new Date(year, (quarter - 1) * 3, 1).getTime();
    }
    const monthMatch = /^([A-Za-z]{3,})\s+(\d{4})$/.exec(raw);
    if (monthMatch) {
      const monthName = monthMatch[1].toLowerCase();
      const year = Number(monthMatch[2]);
      const longIndex = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
      ].indexOf(monthName);
      const shortIndex = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ].indexOf(monthName);
      const monthIndex = longIndex >= 0 ? longIndex : shortIndex;
      if (monthIndex >= 0) {
        return new Date(year, monthIndex, 1).getTime();
      }
    }
    return null;
  };

  const sorted = [...updates].sort((a, b) => {
    const aParsed = parseEventDate(a.eventDate);
    const bParsed = parseEventDate(b.eventDate);
    if (aParsed != null && bParsed != null) {
      if (aParsed !== bParsed) return bParsed - aParsed;
    } else if (aParsed != null) {
      return -1;
    } else if (bParsed != null) {
      return 1;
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
      {startPeriod ? (
        <div className="timeline-edge start">
          <div className="timeline-dot" />
          <p className="timeline-edge-label">Projected start: {startPeriod}</p>
        </div>
      ) : null}
    </div>
  );
}
