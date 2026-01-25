"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

type DashboardHeaderProps = {
  user: {
    name?: string | null;
    email?: string | null;
    picture?: string | null;
  };
};

export default function DashboardHeader({ user }: DashboardHeaderProps) {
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
    <header className="dashboard-header">
      <div>
        <p className="brand-kicker">Energlee</p>
        <p className="header-title">Dashboard</p>
      </div>
      <div className="dashboard-user">
        <div className="dashboard-user-meta">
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
        </div>
        <LogoutButton returnTo="/login" />
      </div>
    </header>
  );
}
