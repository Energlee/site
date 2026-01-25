"use client";

export default function BackButton({ label = "← Back" }: { label?: string }) {
  return (
    <button className="button ghost" type="button" onClick={() => window.history.back()}>
      {label}
    </button>
  );
}
