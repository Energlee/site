"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProfileDetails from "./ProfileDetails";
import CommunityEducationChat from "./CommunityEducationChat";

type ActionItem = {
  title: string;
  description: string;
  type?: string;
  link?: string | null;
};

type ActionPlan = {
  actions: ActionItem[];
};

type CommunityProfileTabsProps = {
  name: string;
  summary?: string | null;
  contact: string;
  interests: string[];
  initialActionPlan?: ActionPlan | null;
  actionPlanUpdatedAt?: number | null;
  impact: {
    projectsContributed: number;
    questionsAsked: number;
    pollsAnswered: number;
  };
  initialTab?: string | null;
};

export default function CommunityProfileTabs({
  name,
  summary,
  contact,
  interests,
  initialActionPlan,
  actionPlanUpdatedAt,
  impact,
  initialTab,
}: CommunityProfileTabsProps) {
  const normalizedTab = useMemo(() => {
    const allowed = new Set(["profile", "actions", "education", "impact"]);
    return initialTab && allowed.has(initialTab) ? initialTab : "profile";
  }, [initialTab]);

  const [tab, setTab] = useState(normalizedTab);
  const [actionPlan, setActionPlan] = useState<ActionPlan | null>(
    initialActionPlan ?? null
  );
  const [actionUpdatedAt, setActionUpdatedAt] = useState<number | null>(
    actionPlanUpdatedAt ?? null
  );
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setTab(normalizedTab);
  }, [normalizedTab]);

  const generateActionPlan = useCallback(async () => {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/community/action-plan", { method: "POST" });
      const data = (await res.json()) as {
        plan?: ActionPlan | null;
        updatedAt?: number | null;
        error?: string;
      };
      if (!res.ok || !data.plan) {
        setActionError(data.error ?? "Unable to generate actions right now.");
      } else {
        setActionPlan(data.plan);
        setActionUpdatedAt(data.updatedAt ?? Date.now());
      }
    } catch {
      setActionError("Unable to generate actions right now.");
    } finally {
      setActionLoading(false);
    }
  }, []);

  return (
    <div>
      <div className="tabs">
        {[
          ["profile", "Profile"],
          ["actions", "Actions"],
          ["education", "Education"],
          ["impact", "Impact"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={`tab-button ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "profile" ? (
        <div className="profile-tab-grid">
          <ProfileDetails
            name={name}
            summary={summary}
            contact={contact}
            canEdit
          />
          <div className="info-card">
            <h2 className="card-title">Interests</h2>
            <div className="pill-row">
              {interests.length ? (
                interests.map((interest) => (
                  <span key={interest} className="status-pill">
                    {interest}
                  </span>
                ))
              ) : (
                <p className="helper-text">No interests selected yet.</p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "actions" ? (
        <div className="info-card">
          <div className="action-plan-header">
            <div>
              <h2 className="card-title">Action plan</h2>
              <p className="helper-text">
                Personalized ways to get involved based on your interests.
              </p>
              {actionUpdatedAt ? (
                <p className="helper-text">
                  Updated {new Date(actionUpdatedAt).toLocaleDateString()}.
                </p>
              ) : null}
            </div>
            <button
              className="button primary"
              type="button"
              onClick={generateActionPlan}
              disabled={actionLoading}
            >
              {actionLoading ? "Generating..." : "Generate actions"}
            </button>
          </div>
          {actionError ? <p className="error-text">{actionError}</p> : null}
          {actionPlan?.actions?.length ? (
            <div className="action-plan-list">
              {actionPlan.actions.map((action, index) => (
                <div key={`${action.title}-${index}`} className="action-plan-card">
                  <div>
                    <h3 className="action-plan-title">{action.title}</h3>
                    <p className="body-text">{action.description}</p>
                  </div>
                  {action.link ? (
                    <Link className="button ghost" href={action.link}>
                      Open
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="helper-text">Generate a plan to see your next steps.</p>
          )}
        </div>
      ) : null}

      {tab === "education" ? <CommunityEducationChat /> : null}

      {tab === "impact" ? (
        <div className="info-card impact-card">
          <h2 className="card-title">Your impact</h2>
          <div className="impact-grid">
            <div className="impact-item">
              <p className="impact-label">Projects engaged</p>
              <p className="impact-value">{impact.projectsContributed}</p>
            </div>
            <div className="impact-item">
              <p className="impact-label">Questions asked</p>
              <p className="impact-value">{impact.questionsAsked}</p>
            </div>
            <div className="impact-item">
              <p className="impact-label">Polls answered</p>
              <p className="impact-value">{impact.pollsAnswered}</p>
            </div>
          </div>
          <p className="helper-text" style={{ marginTop: "1rem" }}>
            Keep asking questions and voting to shape community energy decisions.
          </p>
        </div>
      ) : null}
    </div>
  );
}
