import React from 'react';

export function EntityMark({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer precision diamond */}
      <path
        d="M14 2L26 14L14 26L2 14L14 2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.45"
      />
      {/* Entity claw / sacrificial fractures */}
      <path
        d="M14 5.5L21.5 14L14 22.5L6.5 14L14 5.5Z"
        fill="#A61B26"
        fillOpacity="0.22"
        stroke="#CE2835"
        strokeWidth="1.4"
      />
      <path
        d="M14 8.5V19.5M9.5 14H18.5"
        stroke="#E8E8EC"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
      <circle cx="14" cy="14" r="1.75" fill="#CE2835" />
    </svg>
  );
}
