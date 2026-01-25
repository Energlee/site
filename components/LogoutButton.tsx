"use client";

type LogoutButtonProps = {
  returnTo?: string;
};

export default function LogoutButton({ returnTo = "/login" }: LogoutButtonProps) {
  const publicBaseUrl = process.env.NEXT_PUBLIC_APP_BASE_URL;

  const href = (() => {
    if (returnTo.startsWith("http")) {
      return `/auth/logout?returnTo=${encodeURIComponent(returnTo)}`;
    }

    if (publicBaseUrl) {
      const path = returnTo.startsWith("/") ? returnTo : `/${returnTo}`;
      const absolute = `${publicBaseUrl}${path}`;
      return `/auth/logout?returnTo=${encodeURIComponent(absolute)}`;
    }

    return "/auth/logout";
  })();

  return (
    <a className="button ghost" href={href}>
      Log out
    </a>
  );
}
