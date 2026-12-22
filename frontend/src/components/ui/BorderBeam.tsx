"use client";

/**
 * Magic UI-inspired subtle animated border beam.
 * Renders only while `active` is true (e.g., during local Groth16 proving or ASP verification).
 */
export function BorderBeam({
  active = false,
  className = "",
}: {
  active?: boolean;
  className?: string;
}) {
  if (!active) return null;

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] p-[1.5px] ${className}`}
      style={{
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    >
      <span
        className="animate-border-spin absolute -inset-[100%]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #0d9488 300deg, #c2410c 340deg, transparent 360deg)",
        }}
      />
    </span>
  );
}
