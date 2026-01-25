"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

type DashboardUserProps = {
  user: {
    name?: string | null;
    email?: string | null;
    picture?: string | null;
  };
  returnTo?: string;
};

export default function DashboardUser({ user, returnTo }: DashboardUserProps) {
  const displayName = user.name ?? "Energlee Member";
  const initials = useMemo(() => {
    const trimmed = displayName.trim();
    if (!trimmed) return "E";
    const parts = trimmed.split(" ").filter(Boolean).slice(0, 2);
    const letters = parts.map((part) => part[0]).join("");
    return letters ? letters.toUpperCase() : "E";
  }, [displayName]);
  const [showImage, setShowImage] = useState(Boolean(user.picture));

  return (
    <div className="dashboard-user">
      <Link className="dashboard-user-meta" href="/profile">
        {showImage && user.picture ? (
          <Image
            src={user.picture}
            alt={displayName}
            width={48}
            height={48}
            className="dashboard-user-avatar"
            unoptimized
            onError={() => setShowImage(false)}
          />
        ) : null}
        {!showImage ? (
          <div className="dashboard-user-avatar fallback" aria-hidden="true">
            {initials}
          </div>
        ) : null}
          <div>
            <p className="dashboard-user-name">{displayName}</p>
            <p className="dashboard-user-email">{user.email ?? "Signed in"}</p>
          </div>
        </Link>
      <LogoutButton returnTo={returnTo} />
    </div>
  );
}
