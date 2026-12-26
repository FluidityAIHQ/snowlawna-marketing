import { useId } from "react";
import { blade, letters, ridge, sweep, tile } from "@/lib/brand-art";

// Each track reveals its filled outline, then the mask opens completely.
// The resting artwork stays identical with or without motion.
const tracks = [
  "M408 86H194C131 86 100 124 100 163C100 197 127 214 169 221L272 184",
  "M194 263L298 227C344 241 370 264 370 292C370 344 321 362 266 362H48",
];

function AnimatedGlyph() {
  const id = useId();
  return (
    <>
      <defs>
        {tracks.map((d, i) => (
          <mask key={d} id={id + "-" + i} maskUnits="userSpaceOnUse" x="0" y="0" width="456" height="456">
            <path className={i ? "trace-ice" : "trace-snow"} d={d} stroke="white" strokeWidth="144" pathLength="1" />
            <rect className="trace-finish" fill="white" width="456" height="456" />
          </mask>
        ))}
      </defs>
      <g className="snow-ridge">
        <path {...ridge} mask={`url(#${id}-0)`} />
      </g>
      <g className="ice-sweep">
        <path {...sweep} mask={`url(#${id}-1)`} />
        <path className="lawn-blade" {...blade} />
      </g>
      <g className="snow-spray" fill="#fff" opacity="0">
        <circle cx="55" cy="86" r="12" />
        <circle cx="109" cy="55" r="9" />
        <circle cx="37" cy="140" r="7" />
      </g>
    </>
  );
}

type LogoProps = { className?: string; title?: string };

export function Wordmark({ className, title = "SnowLawna" }: LogoProps) {
  return (
    <svg viewBox="0 0 1870 354" className={className} role="img" aria-label={title} fill="none">
      <g transform="translate(6 6.055) scale(.74976)">
        <path {...tile} />
        <AnimatedGlyph />
      </g>
      <g className="signature-name" fill="currentColor" fillRule="evenodd">
        <g transform="translate(413.89 81.5) translate(-7 198) scale(.05 -.05)">
          {letters.map((d) => <path key={d} d={d} />)}
        </g>
      </g>
    </svg>
  );
}

export function Mark({ className, tile: showTile = true, title }: LogoProps & { tile?: boolean }) {
  return (
    <svg
      viewBox="0 0 456 456"
      className={className}
      fill="none"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      {showTile && <path {...tile} />}
      <path {...ridge} />
      <path {...sweep} />
      <path {...blade} />
    </svg>
  );
}
