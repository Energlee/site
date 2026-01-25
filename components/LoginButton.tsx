"use client";

type LoginButtonProps = {
  returnTo?: string;
};

export default function LoginButton({ returnTo = "/dashboard" }: LoginButtonProps) {
  const href = `/auth/login?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <a className="button primary" href={href}>
      Log in
    </a>
  );
}
