"use client";

import { useEffect, useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
};

export default function RichTextEditor({ value, onChange, placeholder, minHeight = 120 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
  }, [value]);

  return (
    <div
      ref={ref}
      className="rich-editor"
      contentEditable
      data-placeholder={placeholder ?? ""}
      style={{ minHeight }}
      onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
      suppressContentEditableWarning
    />
  );
}
