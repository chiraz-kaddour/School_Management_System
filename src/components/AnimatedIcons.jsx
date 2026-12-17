import React from "react";

/**
 * Crossfade Icon with Blur:
 * Smoothly crossfades between `iconA` (default) and `iconB` (active)
 * with a blur + scale transition.
 */
export function BlurCrossfadeIcon({
  active,
  iconA: IconA,
  iconB: IconB,
  className = "w-4 h-4",
  strokeWidth = 2,
}) {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <span
        className={`absolute inset-0 flex items-center justify-center blur-icon-swap ${
          active
            ? "opacity-0 blur-[5px] scale-75 pointer-events-none"
            : "opacity-100 blur-0 scale-100"
        }`}
      >
        <IconA className="w-full h-full" strokeWidth={strokeWidth} />
      </span>
      <span
        className={`absolute inset-0 flex items-center justify-center blur-icon-swap ${
          active
            ? "opacity-100 blur-0 scale-100"
            : "opacity-0 blur-[5px] scale-75 pointer-events-none"
        }`}
      >
        <IconB className="w-full h-full" strokeWidth={strokeWidth} />
      </span>
    </span>
  );
}

/**
 * Icon Morphing:
 * Morphs SVG strokes smoothly between two states.
 * Supports `variant`: "plus-check" | "sliders-close"
 */
export function MorphIcon({ active, variant = "sliders-close", className = "w-4 h-4" }) {
  if (variant === "plus-check") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${className} transition-transform duration-300 ease-out ${
          active ? "scale-110" : "scale-100"
        }`}
      >
        <path
          d={active ? "M5 13l4 4L19 7" : "M12 5v14M5 12h14"}
          className="transition-all duration-300 ease-out"
        />
      </svg>
    );
  }

  // Default: "sliders-close" (3 horizontal bars morphing into an X)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line
        x1="4"
        y1="7"
        x2="20"
        y2="7"
        className="origin-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{
          transform: active ? "translateY(5px) rotate(45deg)" : "translateY(0) rotate(0deg)",
        }}
      />
      <line
        x1="4"
        y1="12"
        x2="20"
        y2="12"
        className="origin-center transition-all duration-200 ease-out"
        style={{
          opacity: active ? 0 : 1,
          transform: active ? "scaleX(0)" : "scaleX(1)",
        }}
      />
      <line
        x1="4"
        y1="17"
        x2="20"
        y2="17"
        className="origin-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{
          transform: active ? "translateY(-5px) rotate(-45deg)" : "translateY(0) rotate(0deg)",
        }}
      />
    </svg>
  );
}
