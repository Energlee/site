import { projectUpdates } from "@/lib/db/schema";
import type { InferSelectModel } from "drizzle-orm";

export type UpdateRow = InferSelectModel<typeof projectUpdates>;

export default function TimelineCard({ updates }: { updates: UpdateRow[] }) {
  const milestones = updates.filter((u) => u.kind === "milestone");
  const progress = updates.filter((u) => u.kind !== "milestone");
  return (
    <div className="info-card">
      <h2 className="card-title">Timeline</h2>
      <p className="detail-label">Milestones</p>
      <ul className="review-list">
        {milestones.map((u) => (
          <li key={u.id}>
            {u.title} {u.eventDate ? `(${u.eventDate})` : ""}
          </li>
        ))}
      </ul>
      <p className="detail-label" style={{ marginTop: "0.8rem" }}>
        Progress
      </p>
      <ul className="review-list">
        {progress.map((u) => (
          <li key={u.id}>
            {u.title} {u.eventDate ? `(${u.eventDate})` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
