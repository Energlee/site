"use client";

import AddressPreview from "./AddressPreview";
import type { OnboardingFormState } from "./types";

type CommunityFormProps = {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
};

export default function CommunityForm({ form, onChange }: CommunityFormProps) {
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
    </div>
  );
}
