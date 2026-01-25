"use client";

import AddressPreview from "./AddressPreview";
import type { OnboardingFormState } from "./types";

type CommunityFormProps = {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
};

const interestOptions = [
  "Local renewable projects",
  "Saving money",
  "Local policy & advocacy",
  "Sustainability tips",
  "EV charging",
  "Home electrification",
  "Community rebates",
  "Grid reliability",
  "Air quality",
  "Green jobs",
];

export default function CommunityForm({ form, onChange }: CommunityFormProps) {
  const toggleInterest = (interest: string) => {
    const current = new Set(form.communityInterests);
    if (current.has(interest)) {
      current.delete(interest);
    } else {
      current.add(interest);
    }
    onChange({ communityInterests: Array.from(current) });
  };

  return (
    <div className="form-grid">
      <label className="field">
        Address
        <input
          value={form.communityAddress}
          onChange={(event) =>
            onChange({ communityAddress: event.target.value })
          }
          placeholder="456 Solar Ave"
        />
      </label>
      <label className="field">
        ZIP code
        <input
          value={form.communityZip}
          onChange={(event) => onChange({ communityZip: event.target.value })}
          placeholder="94016"
        />
      </label>
      <div className="field-full">
        <AddressPreview
          address={form.communityAddress}
          zip={form.communityZip}
          coordinates={{ lat: form.communityLat, lng: form.communityLng }}
          onResolved={({ lat, lng }) =>
            onChange({ communityLat: lat, communityLng: lng })
          }
          onAutofill={({ address, zip }) =>
            onChange({
              communityAddress: address ?? form.communityAddress,
              communityZip: zip ?? form.communityZip,
            })
          }
        />
      </div>
      <div className="field-full">
        <div className="field">
          <span>What are you most interested in?</span>
          <div className="pill-row" style={{ marginTop: "0.6rem" }}>
            {interestOptions.map((interest) => {
              const selected = form.communityInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  className={`status-pill ${selected ? "active" : ""}`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
