"use client";

import AddressPreview from "./AddressPreview";
import type { OnboardingFormState } from "./types";

type DeveloperFormProps = {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
};

export default function DeveloperForm({ form, onChange }: DeveloperFormProps) {
  return (
    <div className="form-grid">
      <label className="field">
        Company name
        <input
          value={form.devCompanyName}
          onChange={(event) => onChange({ devCompanyName: event.target.value })}
          placeholder="BrightGrid Energy"
        />
      </label>
      <label className="field">
        Company link
        <input
          value={form.devCompanyUrl}
          onChange={(event) => onChange({ devCompanyUrl: event.target.value })}
          placeholder="https://"
        />
      </label>
      <label className="field field-full">
        Description
        <textarea
          value={form.devDescription}
          onChange={(event) => onChange({ devDescription: event.target.value })}
          placeholder="Share what your company builds and why it matters."
          rows={4}
        />
      </label>
      <label className="field">
        HQ address (optional)
        <input
          value={form.devHqAddress}
          onChange={(event) => onChange({ devHqAddress: event.target.value })}
          placeholder="789 Grid St"
        />
      </label>
      <label className="field">
        HQ ZIP (optional)
        <input
          value={form.devHqZip}
          onChange={(event) => onChange({ devHqZip: event.target.value })}
          placeholder="94107"
        />
      </label>
      <div className="field-full">
        <AddressPreview
          address={form.devHqAddress}
          zip={form.devHqZip}
          coordinates={{ lat: form.devHqLat, lng: form.devHqLng }}
          onResolved={({ lat, lng }) => onChange({ devHqLat: lat, devHqLng: lng })}
          onAutofill={({ address, zip }) =>
            onChange({
              devHqAddress: address ?? form.devHqAddress,
              devHqZip: zip ?? form.devHqZip,
            })
          }
        />
      </div>
    </div>
  );
}
