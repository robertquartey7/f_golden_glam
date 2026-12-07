export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Golden Glam Wig Installs logo"
    >
      <circle cx="100" cy="100" r="94" fill="#141312" stroke="#D4AF37" strokeWidth="4" />
      <circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1"
        strokeDasharray="3,3"
      />
      <text
        x="100"
        y="112"
        fontFamily="'Playfair Display', serif"
        fontSize="64"
        fontWeight="bold"
        fill="#D4AF37"
        textAnchor="middle"
      >
        GG
      </text>
      <text
        x="100"
        y="138"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontSize="9"
        letterSpacing="4"
        fontWeight="600"
        fill="#E5C158"
        textAnchor="middle"
      >
        GOLDEN GLAM
      </text>
      <text
        x="100"
        y="152"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontSize="7"
        letterSpacing="3"
        fill="#D4AF37"
        textAnchor="middle"
      >
        WIG INSTALLS
      </text>
    </svg>
  );
}
