const STAR_SLOTS = [0, 1, 2];

export function Stars({ filled, size = "regular" }: { filled: number; size?: "regular" | "large" }) {
  const safeFilled = Math.max(0, Math.min(STAR_SLOTS.length, filled));
  const className = size === "large" ? "stars is-large" : "stars";
  return (
    <span className={className} aria-label={`${safeFilled} 颗星`}>
      {STAR_SLOTS.map((starIndex) => (
        <StarIcon key={starIndex} isFilled={starIndex < safeFilled} />
      ))}
    </span>
  );
}

function StarIcon({ isFilled }: { isFilled: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3.2 19.4 11l8.2.8-6.2 5.4 1.8 8L16 21.6 8.8 25.2l1.8-8L4.4 11.8 12.6 11z"
        fill={isFilled ? "#E8A317" : "none"}
        stroke="#E8A317"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
