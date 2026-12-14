import * as React from "react";

export function ReadinessEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-14 w-14"
    >
      <rect x="8" y="10" width="48" height="44" rx="12" fill="#E4EAF4" />
      <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
      <path
        d="M32 19a13 13 0 1 1-9.2 22.2"
        stroke="#1F3A6E"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="5" fill="#0F4C81" />
      <circle cx="47" cy="17" r="6" fill="#FEF3C7" />
      <path
        d="M47 14v6M44 17h6"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LearningEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-14 w-14"
    >
      <rect x="10" y="12" width="44" height="40" rx="10" fill="#E4EAF4" />
      <rect x="16" y="18" width="32" height="28" rx="6" fill="#FFFFFF" />
      <rect x="22" y="32" width="5" height="9" rx="2.5" fill="#E4EAF4" />
      <rect x="30" y="27" width="5" height="14" rx="2.5" fill="#0F4C81" />
      <rect x="38" y="22" width="5" height="19" rx="2.5" fill="#1F3A6E" />
      <circle cx="48" cy="16" r="6" fill="#1F3A6E" />
      <path
        d="M45.5 16l1.7 1.7 3.3-3.4"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PortfolioEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-14 w-14"
    >
      <path
        d="M10 20a6 6 0 0 1 6-6h10l4 5h18a6 6 0 0 1 6 6v21a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V20z"
        fill="#E4EAF4"
      />
      <rect x="14" y="24" width="36" height="24" rx="6" fill="#FFFFFF" />
      <rect x="20" y="30" width="16" height="3.5" rx="1.75" fill="#1F3A6E" />
      <rect x="20" y="37" width="24" height="3" rx="1.5" fill="#D6E0F0" />
      <circle cx="47" cy="43" r="6" fill="#FEF3C7" />
      <path
        d="M47 40l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3L47 40z"
        fill="#B45309"
      />
    </svg>
  );
}

export function JobEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-14 w-14"
    >
      <rect x="24" y="12" width="16" height="9" rx="4" stroke="#1F3A6E" strokeWidth="3" />
      <rect x="10" y="19" width="44" height="33" rx="9" fill="#E4EAF4" />
      <path d="M10 28h44v5a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4v-5z" fill="#1F3A6E" />
      <rect x="28" y="32" width="8" height="7" rx="2.5" fill="#FFFFFF" />
      <circle cx="48" cy="18" r="6" fill="#0F4C81" />
      <path
        d="M45.8 18h4.4M48 15.8v4.4"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
