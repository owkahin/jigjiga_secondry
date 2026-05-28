import type { ReactNode } from "react";

export function PageHero({
  children,
  className = "",
  bleed = true,
}: {
  children: ReactNode;
  className?: string;
  bleed?: boolean;
}) {
  return (
    <div
      className={`edu-gradient-header rounded-b-3xl px-5 md:rounded-3xl ${
        bleed ? "edu-hero-bleed" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
