"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import type { OnboardingFormState, OnboardingRole } from "./types";
import LogoutButton from "@/components/LogoutButton";
import RoleSelect from "./RoleSelect";
import OrganizationForm from "./OrganizationForm";
import CommunityForm from "./CommunityForm";
import DeveloperForm from "./DeveloperForm";
import { dashboardPathForRole } from "@/lib/routes";

type OnboardingFlowProps = {
  user: { name: string; email: string };
};

const defaultState: OnboardingFormState = {
  role: null,
  orgName: "",
  orgScale: "",
  orgAddress: "",
  orgZip: "",
  orgLat: null,
  orgLng: null,
  orgDescription: "",
  communityAddress: "",
  communityZip: "",
  communityLat: null,
  communityLng: null,
  communityInterests: [],
  devCompanyName: "",
  devCompanyUrl: "",
  devDescription: "",
  devHqAddress: "",
  devHqZip: "",
  devHqLat: null,
  devHqLng: null,
};

export default function OnboardingFlow({ user }: OnboardingFlowProps) {
  const router = useRouter();
  const [form, setForm] = useState<OnboardingFormState>(defaultState);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const role = form.role;

  const stepLabels = ["Choose role", "Add details", "Review & finish"];

  const requiredStatus = useMemo(() => {
    if (!role) {
      return { ready: false, message: "Pick a role to continue." };
    }

    if (role === "organization") {
      if (!form.orgName || !form.orgScale) {
        return { ready: false, message: "Complete all organization fields." };
      }
      if (!form.orgAddress && !form.orgZip) {
        return { ready: false, message: "Add an address or ZIP code." };
      }
      if (!form.orgLat || !form.orgLng) {
        return { ready: false, message: "Select a location from suggestions." };
      }
    }

    if (role === "community") {
      if (!form.communityAddress && !form.communityZip) {
        return { ready: false, message: "Add your community address or ZIP." };
      }
      if (!form.communityLat || !form.communityLng) {
        return { ready: false, message: "Select a location from suggestions." };
      }
    }

    if (role === "developer") {
      if (!form.devCompanyName || !form.devDescription) {
        return { ready: false, message: "Share your company details." };
      }
      if ((form.devHqAddress || form.devHqZip) && (!form.devHqLat || !form.devHqLng)) {
        return { ready: false, message: "Select a headquarters location." };
      }
    }

    return { ready: true, message: "" };
  }, [form, role]);

  const handleSelectRole = (selected: OnboardingRole) => {
    setForm((prev) => ({ ...prev, role: selected }));
  };

  const handleChange = (patch: Partial<OnboardingFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleSubmit = async () => {
    if (!role) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          orgName: form.orgName,
          orgScale: form.orgScale,
          orgAddress: form.orgAddress,
          orgZip: form.orgZip,
          orgLat: form.orgLat,
          orgLng: form.orgLng,
          orgDescription: form.orgDescription,
          communityAddress: form.communityAddress,
          communityZip: form.communityZip,
          communityLat: form.communityLat,
          communityLng: form.communityLng,
          communityInterests: form.communityInterests,
          devCompanyName: form.devCompanyName,
          devCompanyUrl: form.devCompanyUrl,
          devDescription: form.devDescription,
          devHqAddress: form.devHqAddress,
          devHqZip: form.devHqZip,
          devHqLat: form.devHqLat,
          devHqLng: form.devHqLng,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save onboarding details.");
      }

      router.push(dashboardPathForRole(role));
    } catch (err) {
      setError("We could not save your onboarding details. Try again.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="glass-panel onboarding-panel">
        <div className="panel-header">
          <div>
            <p className="brand-kicker">Energlee onboarding</p>
            <h1 className="brand-title">Welcome, {user.name || "friend"}.</h1>
            <p className="body-text subdued">
              Let’s set up your role so we can personalize your dashboard.
            </p>
          </div>
          <LogoutButton returnTo="/login" />
        </div>

        <div className="step-bar">
          {stepLabels.map((label, index) => (
            <div key={label} className={`step-pill ${index <= step ? "active" : ""}`}>
              {label}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`step-${step}`}
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.4 }}
            className="onboarding-step"
          >
            {step === 0 ? (
              <RoleSelect selected={role} onSelect={handleSelectRole} />
            ) : null}

            {step === 1 ? (
              <>
                {role === "organization" ? (
                  <OrganizationForm form={form} onChange={handleChange} />
                ) : null}
                {role === "community" ? (
                  <CommunityForm form={form} onChange={handleChange} />
                ) : null}
                {role === "developer" ? (
                  <DeveloperForm form={form} onChange={handleChange} />
                ) : null}
              </>
            ) : null}

            {step === 2 ? (
              <div className="review-card">
                <h3>Review</h3>
                <p className="body-text">
                  Role: <strong>{role}</strong>
                </p>
                {role === "organization" ? (
                  <ul className="review-list">
                    <li>{form.orgName}</li>
                    <li>{form.orgScale} members</li>
                    <li>{form.orgAddress}</li>
                    <li>{form.orgZip}</li>
                  </ul>
                ) : null}
                {role === "community" ? (
                  <ul className="review-list">
                    <li>{form.communityAddress}</li>
                    <li>{form.communityZip}</li>
                    <li>
                      Interests:{" "}
                      {form.communityInterests.length
                        ? form.communityInterests.join(", ")
                        : "None selected"}
                    </li>
                  </ul>
                ) : null}
                {role === "developer" ? (
                  <ul className="review-list">
                    <li>{form.devCompanyName}</li>
                    <li>{form.devCompanyUrl || "No company link"}</li>
                    <li>{form.devDescription}</li>
                  </ul>
                ) : null}
                {error ? <p className="error-text">{error}</p> : null}
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="action-row onboarding-actions">
          <button
            type="button"
            className="button ghost"
            onClick={() => setStep((prev) => Math.max(prev - 1, 0))}
            disabled={step === 0}
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              className="button primary"
              onClick={() => setStep((prev) => Math.min(prev + 1, 2))}
              disabled={step === 0 ? !role : !requiredStatus.ready}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              className="button primary"
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? "Saving..." : "Finish onboarding"}
            </button>
          )}
        </div>
        {!requiredStatus.ready && step === 1 ? (
          <p className="helper-text">{requiredStatus.message}</p>
        ) : null}
      </div>
    </div>
  );
}
