"use client";

import AddressPreview from "./AddressPreview";
import type { OnboardingFormState } from "./types";

type OrganizationFormProps = {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
};

export default function OrganizationForm({ form, onChange }: OrganizationFormProps) {
  return (
    <div className="form-grid">
      <label className="field">
        Organization title
        <input
          value={form.orgName}
          onChange={(event) => onChange({ orgName: event.target.value })}
          placeholder="Sunset Ridge HOA"
        />
      </label>
      <label className="field">
        Member scale
        <select
          value={form.orgScale}
          onChange={(event) => onChange({ orgScale: event.target.value })}
        >
          <option value="">Select range</option>
          <option value="1-50">1-50</option>
          <option value="51-200">51-200</option>
          <option value="201-500">201-500</option>
          <option value="500+">500+</option>
        </select>
      </label>
      <label className="field">
        Address
        <input
          value={form.orgAddress}
          onChange={(event) => onChange({ orgAddress: event.target.value })}
          placeholder="123 Greenway Blvd"
        />
      </label>
      <label className="field">
        ZIP code
        <input
          value={form.orgZip}
          onChange={(event) => onChange({ orgZip: event.target.value })}
          placeholder="94110"
        />
      </label>
      <label className="field field-full">
        Description
        <textarea
          value={form.orgDescription}
          onChange={(event) => onChange({ orgDescription: event.target.value })}
          placeholder="Tell us about the organization and what matters most."
          rows={4}
        />
      </label>
      <div className="field-full">
        <AddressPreview
          address={form.orgAddress}
          zip={form.orgZip}
          coordinates={{ lat: form.orgLat, lng: form.orgLng }}
          onResolved={({ lat, lng }) => onChange({ orgLat: lat, orgLng: lng })}
          onAutofill={({ address, zip }) =>
            onChange({
              orgAddress: address ?? form.orgAddress,
              orgZip: zip ?? form.orgZip,
            })
          }
        />
      </div>
    </div>
  );
}
