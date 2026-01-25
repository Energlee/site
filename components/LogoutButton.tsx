"use client";

type LogoutButtonProps = {
  returnTo?: string;
};

export default function LogoutButton({ returnTo = "/login" }: LogoutButtonProps) {
  const href = `/auth/logout?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <a className="button ghost" href={href}>
      Log out
    </a>
  );
}
