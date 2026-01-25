"use client";

import { useState } from "react";
import CreatePollForm from "@/components/dashboard/CreatePollForm";

export default function OrgPollModal({ orgSub }: { orgSub: string }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      <button className="button primary" type="button" onClick={() => setShowModal(true)}>
        Create org poll
      </button>
      {showModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <CreatePollForm
              orgSub={orgSub}
              defaultScope="org"
              onClose={() => setShowModal(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
