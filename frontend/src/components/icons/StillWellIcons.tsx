import type { SVGProps } from "react";

/**
 * Shared props for all StillWell signature icons.
 * Designed on a 24×24 optical grid inspired directly by the StillWell mark:
 * - Soft rounded vessel arches with purposeful negative-space breaks
 * - The signature StillWell well-drop teardrop core
 * - Calm waterline basins and fluid wave-tide chevrons
 */
export interface StillWellIconProps extends SVGProps<SVGSVGElement> {
  /** Optional explicit square size (Tailwind h-/w- classes also work). */
  size?: number | string;
  /** Base optical stroke width calibrated to harmonize with StillWell's logo. */
  strokeWidth?: number;
  /**
   * Optional secondary accent color for icons that feature a signature
   * StillWell drop, pearl, or core mark. Defaults to currentColor.
   */
  accentColor?: string;
}

function baseProps(
  props: StillWellIconProps,
  extraClass = ""
): SVGProps<SVGSVGElement> {
  const { size, strokeWidth = 1.75, className, ...rest } = props;
  delete (rest as { accentColor?: string }).accentColor;
  const mergedClass = [extraClass, className].filter(Boolean).join(" ") || undefined;
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: size ?? 24,
    height: size ?? 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": rest["aria-label"] ? undefined : true,
    className: mergedClass,
    ...rest,
  };
}

/* ============================================================================
 * BRAND, PRIVACY & WELL CORE ICONS
 * ==========================================================================*/

/**
 * Signature StillWell twin well drops resting above a calm basin ripple.
 * Echoes the terracotta teardrop inside the official SW emblem.
 */
export function Droplets(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Primary StillWell well-drop */}
      <path
        d="M9.75 4.2 C8.15 7 5.25 9.65 5.25 12.75 C5.25 15.25 7.26 17.25 9.75 17.25 C12.24 17.25 14.25 15.25 14.25 12.75 C14.25 9.65 11.35 7 9.75 4.2 Z"
        fill={accent}
        fillOpacity={props.accentColor ? 0.92 : 0.16}
        stroke={props.accentColor ?? "currentColor"}
      />
      {/* Companion quiet pearl drop */}
      <path
        d="M17.25 6.8 C16.45 8.15 15.2 9.45 15.2 10.95 C15.2 12.08 16.12 13 17.25 13 C18.38 13 19.3 12.08 19.3 10.95 C19.3 9.45 18.05 8.15 17.25 6.8 Z"
        fill={accent}
        fillOpacity={props.accentColor ? 0.25 : 0.1}
      />
      {/* Calm curved waterline basin below */}
      <path d="M4.25 19.1 C7.4 20.95 16.6 20.95 19.75 19.1" />
    </svg>
  );
}

/**
 * Open-vessel ASP shield inspired by the broken SW arch of the logo,
 * cradling a poised rounded checkmark.
 */
export function ShieldCheck(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Vessel shield with purposeful upper-left negative-space break */}
      <path d="M12 2.9 C14.5 4.55 17.25 5.15 19.35 5.35 C19.55 12.25 17.35 17.35 12 20.85 C6.65 17.35 4.45 12.25 4.65 5.35 C5.75 5.25 7.2 5 8.75 4.45" />
      {/* Poised checkmark */}
      <path
        d="M8.75 11.95 C9.65 12.95 10.35 13.75 11.15 14.55 C12.95 12.45 14.6 10.7 16.55 9.1"
        stroke={accent}
      />
      {/* Subtle crest pearl indicating clean ASP seal */}
      <circle cx="10.7" cy="3.5" r="0.7" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Open-vessel shield with inverted teardrop alert mark.
 */
export function ShieldAlert(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M12 2.9 C14.5 4.55 17.25 5.15 19.35 5.35 C19.55 12.25 17.35 17.35 12 20.85 C6.65 17.35 4.45 12.25 4.65 5.35 C5.75 5.25 7.2 5 8.75 4.45" />
      {/* Tapered alert stem + pearl */}
      <path d="M12 8.2 V12.35" stroke={accent} strokeWidth={props.strokeWidth ?? 2} />
      <circle cx="12" cy="15.35" r="1" fill={accent} stroke="none" />
      <circle cx="10.7" cy="3.5" r="0.7" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Sanctuary key with an open-ring StillWell head holding a central drop pearl.
 */
export function KeyRound(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Centered broken-ring bow echoing the S/W arch around the drop */}
      <path d="M12.1 12.2 A4.35 4.35 0 1 1 8.65 8.55" />
      {/* Inner teardrop pearl centered inside the bow */}
      <path
        d="M7.9 11.2 C7.35 12.15 6.75 12.8 6.75 13.55 A1.15 1.15 0 1 0 9.05 13.55 C9.05 12.8 8.45 12.15 7.9 11.2 Z"
        fill={accent}
        stroke="none"
      />
      {/* Fluid diagonal shaft tapering to rounded ward notches */}
      <path d="M11.15 10.6 L19.1 5.1" />
      <path d="M15.4 7.65 L17.05 10.05" />
      <path d="M17.95 5.9 L19.3 7.85" />
    </svg>
  );
}

/**
 * Arched sanctuary lock with a rounded basin body and StillWell teardrop keyhole.
 */
export function Lock(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Soft rounded shackle with subtle right-side open break */}
      <path d="M8.1 10.35 V7.75 A3.9 3.9 0 0 1 15.9 7.75 V8.65" />
      {/* Rounded vessel body */}
      <rect
        x="4.75"
        y="10.35"
        width="14.5"
        height="10.25"
        rx="4.2"
        fill={accent}
        fillOpacity={props.accentColor ? 0.1 : 0.06}
      />
      {/* Signature teardrop keyhole */}
      <path
        d="M12 12.85 C11.2 14.1 10.35 15.05 10.35 16.05 A1.65 1.65 0 1 0 13.65 16.05 C13.65 15.05 12.8 14.1 12 12.85 Z"
        fill={accent}
        stroke="none"
      />
    </svg>
  );
}

/**
 * Parted well links separated by a quiet negative-space ripple break.
 * Symbolizes zero on-chain trace between patron and recipient.
 */
export function Unlink2(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Left open vessel arc */}
      <path d="M9.15 7.65 H7.25 A4.35 4.35 0 0 0 7.25 16.35 H9.15" />
      {/* Right open vessel arc */}
      <path d="M14.85 7.65 H16.75 A4.35 4.35 0 0 1 16.75 16.35 H14.85" />
      {/* Delicate parting ticks (the broken bridge) */}
      <path d="M12 4.6 V6.6" stroke={accent} />
      <path d="M12 17.4 V19.4" stroke={accent} />
      <circle cx="12" cy="12" r="0.95" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Ripple aperture eye with a gently parted lower rim and pearl iris.
 */
export function Eye(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Top smooth brow arc */}
      <path d="M2.65 12 C5.2 7.45 8.45 5.45 12 5.45 C15.55 5.45 18.8 7.45 21.35 12" />
      {/* Lower basin arc with subtle side breathing gap */}
      <path d="M19.9 14.3 C17.6 17.1 14.95 18.55 12 18.55 C8.45 18.55 5.2 16.55 2.65 12" />
      {/* Centered iris + pearl highlight */}
      <circle cx="12" cy="12" r="3.1" stroke={accent} />
      <circle cx="12" cy="12" r="1" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Submerged eye resting below a calm diagonal waterline wipe.
 */
export function EyeOff(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Diagonal surface wipe */}
      <path d="M3.75 4.35 L20.25 19.65" stroke={accent} />
      {/* Emergent upper arc */}
      <path d="M10.1 5.7 C10.72 5.53 11.35 5.45 12 5.45 C15.55 5.45 18.8 7.45 21.35 12 C20.72 13.12 19.98 14.12 19.16 14.98" />
      {/* Quiet lower arc */}
      <path d="M6.1 7.65 C4.8 8.75 3.64 10.22 2.65 12 C5.2 16.55 8.45 18.55 12 18.55 C13.5 18.55 14.95 18.18 16.32 17.48" />
      {/* Partially submerged iris */}
      <path d="M9.6 10.4 A3.1 3.1 0 0 0 13.65 14.4" />
    </svg>
  );
}

/**
 * Folded soft-shouldered wallet pouch with StillWell pearl clasp.
 */
export function Wallet(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Soft top edge peeking above main vessel */}
      <path d="M6.4 6.65 C7.5 4.95 9.25 4.35 11.75 4.35 H16.65" />
      {/* Main vessel with open right pocket cutout */}
      <path d="M19.85 10.65 V9.55 C19.85 7.95 18.6 6.65 17 6.65 H6.35 C4.7 6.65 3.4 7.95 3.4 9.55 V16.45 C3.4 18.2 4.85 19.6 6.6 19.6 H16.9 C18.55 19.6 19.85 18.3 19.85 16.65 V15.55" />
      {/* Rounded clasp flap */}
      <path d="M20.6 10.85 H16.65 A2.2 2.2 0 0 0 16.65 15.25 H20.6 Z" />
      {/* Signature clasp pearl */}
      <circle cx="16.85" cy="13.05" r="0.95" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Quiet gliding release dart launching away from a subtle ripple arc.
 */
export function Send(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Sculpted curved-shoulder glider */}
      <path
        d="M20.35 4.15 L3.95 10.55 C3.35 10.78 3.38 11.64 4 11.83 L10.05 13.7 L12.08 19.78 C12.28 20.38 13.12 20.41 13.36 19.82 L20.35 4.15 Z"
        fill={accent}
        fillOpacity={props.accentColor ? 0.14 : 0.06}
      />
      {/* Clean inner flight crease */}
      <path d="M10.15 13.6 L15.4 8.7" stroke={accent} />
      {/* Soft trailing pearl dot */}
      <circle cx="6.25" cy="17.85" r="0.85" fill={accent} stroke="none" />
    </svg>
  );
}

/* ============================================================================
 * POOL FLOW & TRANSFER ICONS
 * ==========================================================================*/

/**
 * Descending droplet-arrow entering the open StillWell curved basin.
 */
export function Download(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.85 V14.15" stroke={accent} />
      <path
        d="M8.1 10.75 C9.45 12.1 10.7 13.35 12 14.55 C13.3 13.35 14.55 12.1 15.9 10.75"
        stroke={accent}
      />
      {/* Open curved StillWell basin */}
      <path d="M4.2 15.2 C4.2 18.25 6.85 19.95 12 19.95 C17.15 19.95 19.8 18.25 19.8 15.2" />
    </svg>
  );
}

/**
 * Ascending arrow lifting smoothly out of the open StillWell curved basin.
 */
export function Upload(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M12 14.35 V4.05" stroke={accent} />
      <path
        d="M8.1 7.45 C9.45 6.1 10.7 4.85 12 3.65 C13.3 4.85 14.55 6.1 15.9 7.45"
        stroke={accent}
      />
      {/* Open curved StillWell basin */}
      <path d="M4.2 15.2 C4.2 18.25 6.85 19.95 12 19.95 C17.15 19.95 19.8 18.25 19.8 15.2" />
    </svg>
  );
}

/**
 * Two counter-sweeping open ripple arcs representing pool sync & renewal.
 */
export function RefreshCw(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Upper sweeping ripple */}
      <path d="M5.15 9.85 A7.4 7.4 0 0 1 17.85 7.4 L19.25 8.85" />
      <path d="M19.35 5.2 V8.95 H15.6" stroke={accent} />
      {/* Lower sweeping ripple */}
      <path d="M18.85 14.15 A7.4 7.4 0 0 1 6.15 16.6 L4.75 15.15" />
      <path d="M4.65 18.8 V15.05 H8.4" stroke={accent} />
    </svg>
  );
}

/**
 * Dual surface currents drifting in opposite directions.
 */
export function ArrowRightLeft(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Upper current right */}
      <path d="M4.25 8.65 H18.85" stroke={accent} />
      <path d="M15.45 5.35 C16.75 6.65 17.9 7.75 19.25 8.65 C17.9 9.55 16.75 10.65 15.45 11.95" stroke={accent} />
      {/* Lower current left */}
      <path d="M19.75 15.35 H5.15" />
      <path d="M8.55 12.05 C7.25 13.35 6.1 14.45 4.75 15.35 C6.1 16.25 7.25 17.35 8.55 18.65" />
    </svg>
  );
}

/* ============================================================================
 * DIRECTIONAL & WAVE-TIDE CHEVRON ICONS
 * ==========================================================================*/

export function ArrowLeft(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M19.25 12 H5.25" />
      <path d="M10.45 6.85 C8.65 8.95 6.85 10.65 4.85 12 C6.85 13.35 8.65 15.05 10.45 17.15" />
    </svg>
  );
}

export function ArrowRight(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.75 12 H18.75" />
      <path d="M13.55 6.85 C15.35 8.95 17.15 10.65 19.15 12 C17.15 13.35 15.35 15.05 13.55 17.15" />
    </svg>
  );
}

export function ArrowUp(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 19.25 V5.25" />
      <path d="M6.85 10.45 C8.95 8.65 10.65 6.85 12 4.85 C13.35 6.85 15.05 8.65 17.15 10.45" />
    </svg>
  );
}

export function ArrowDown(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4.75 V18.75" />
      <path d="M6.85 13.55 C8.95 15.35 10.65 17.15 12 19.15 C13.35 17.15 15.05 15.35 17.15 13.55" />
    </svg>
  );
}

export function ArrowUpRight(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.35 17.65 L17.35 6.65" />
      <path d="M9.45 6.35 C12.4 6.55 15.15 6.45 17.55 6.45 C17.55 8.85 17.45 11.6 17.65 14.55" />
    </svg>
  );
}

export function ChevronDown(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5.75 9.25 C8 11.45 10.1 13.75 12 15.4 C13.9 13.75 16 11.45 18.25 9.25" />
    </svg>
  );
}

export function ChevronUp(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5.75 14.75 C8 12.55 10.1 10.25 12 8.6 C13.9 10.25 16 12.55 18.25 14.75" />
    </svg>
  );
}

export function ChevronRight(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9.25 5.75 C11.45 8 13.75 10.1 15.4 12 C13.75 13.9 11.45 16 9.25 18.25" />
    </svg>
  );
}

/* ============================================================================
 * STATUS, FEEDBACK & PROOF STEPPER ICONS
 * ==========================================================================*/

export function Check(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.85 12.65 C6.75 14.45 8.15 16 9.55 17.5 C12.45 13.7 15.4 10.25 19.15 6.65" />
    </svg>
  );
}

/**
 * Open-ring verified seal mirroring StillWell's broken arch motif.
 */
export function CheckCircle2(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Signature broken vessel ring */}
      <path d="M20.25 12 A8.25 8.25 0 1 1 15.6 4.55" />
      <path d="M8.35 12.15 C9.45 13.3 10.3 14.2 11.2 15.15 C13.55 12.2 16.05 9.45 19.65 6.15" stroke={accent} />
    </svg>
  );
}

/**
 * Open well ring used for pending / idle ZK proof stages.
 */
export function Circle(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.85 A8.15 8.15 0 1 1 5.6 6.95" />
      <circle cx="8.6" cy="4.6" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Rippling orbit spinner with an orbiting pearl bead.
 */
export function Loader2(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.6 A8.4 8.4 0 1 1 4.1 14.95" />
      <path d="M7.2 6.8 A5.2 5.2 0 0 1 12 4.8" strokeOpacity="0.4" />
      <circle cx="5.25" cy="9.35" r="1.25" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Soft river-stone cairn warning triangle with a gentle open base cut.
 */
export function AlertTriangle(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Rounded river-stone triangle with refined lower-left gap */}
      <path d="M10.25 4.45 C11.05 3.1 12.95 3.1 13.75 4.45 L20.45 16.15 C21.25 17.5 20.25 19.2 18.7 19.2 H8.85" />
      <path d="M5.75 19.2 H5.3 C3.75 19.2 2.75 17.5 3.55 16.15 L7.95 8.5" />
      {/* Alert stem & pearl */}
      <path d="M12 9.15 V13.15" stroke={accent} strokeWidth={props.strokeWidth ?? 1.9} />
      <circle cx="12" cy="16.05" r="1" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Open-ring alert badge with teardrop exclamation stem & pearl.
 */
export function AlertCircle(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M19.85 9.4 A8.25 8.25 0 1 1 14.6 4.15" />
      <circle cx="18.1" cy="5.85" r="0.8" fill={accent} stroke="none" />
      <path d="M12 7.85 V12.35" stroke={accent} strokeWidth={props.strokeWidth ?? 1.9} />
      <circle cx="12" cy="15.7" r="1.05" fill={accent} stroke="none" />
    </svg>
  );
}

/**
 * Open-ring info badge carrying a floating StillWell teardrop dot above its stem.
 */
export function Info(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      <path d="M19.85 9.4 A8.25 8.25 0 1 1 14.6 4.15" />
      {/* Tiny teardrop dot */}
      <path
        d="M12 6.85 C11.5 7.7 10.9 8.35 10.9 9 A1.1 1.1 0 1 0 13.1 9 C13.1 8.35 12.5 7.7 12 6.85 Z"
        fill={accent}
        stroke="none"
      />
      <path d="M12 12.1 V16.45" stroke={accent} strokeWidth={props.strokeWidth ?? 1.9} />
    </svg>
  );
}

/* ============================================================================
 * UTILITY, ACTION & CHROME ICONS
 * ==========================================================================*/

/**
 * Nested commitment notes: rounded front slip overlapping an open back arc.
 */
export function Copy(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Front commitment note */}
      <rect x="8.85" y="8.6" width="10.9" height="11.2" rx="3.1" />
      {/* Subtle StillWell pearl notch inside note */}
      <circle cx="14.3" cy="14.2" r="1.15" fill={accent} fillOpacity="0.35" stroke="none" />
      {/* Back nested note with open shoulder */}
      <path d="M5.45 15.1 C4.65 14.65 4.25 13.9 4.25 12.85 V7.25 C4.25 5.45 5.7 4 7.5 4 H13.1 C14.15 4 14.9 4.45 15.35 5.2" />
    </svg>
  );
}

/**
 * Open portal vessel whose upper-right quadrant opens cleanly for an editorial arrow.
 */
export function ExternalLink(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Soft rounded portal with open upper-right exit */}
      <path d="M11.6 4.75 H7.85 C5.75 4.75 4.25 6.25 4.25 8.35 V16.15 C4.25 18.25 5.75 19.75 7.85 19.75 H15.65 C17.75 19.75 19.25 18.25 19.25 16.15 V12.4" />
      {/* Diagonal exit arrow */}
      <path d="M10.75 13.25 L19.25 4.75" stroke={accent} />
      <path d="M13.65 4.55 C15.8 4.65 17.7 4.55 19.45 4.55 C19.45 6.3 19.35 8.2 19.45 10.35" stroke={accent} />
    </svg>
  );
}

/**
 * Curved left vessel bracket with a smooth exit arrow stepping out past a gap.
 */
export function LogOut(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Curved left well bracket */}
      <path d="M9.75 4.35 H7.65 C5.65 4.35 4.25 5.85 4.25 7.95 V16.05 C4.25 18.15 5.65 19.65 7.65 19.65 H9.75" />
      {/* Exiting glide arrow */}
      <path d="M10.1 12 H19.65" stroke={accent} />
      <path d="M15.6 7.85 C17.05 9.45 18.45 10.8 19.9 12 C18.45 13.2 17.05 14.55 15.6 16.15" stroke={accent} />
    </svg>
  );
}

/**
 * Three staggered calm waterline strokes representing StillWell's menu.
 */
export function Menu(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.25 7.1 C8 6.65 11.8 6.65 19.75 7.1" />
      <path d="M6.45 12 C10.4 11.55 14.1 12.45 19.75 12" />
      <path d="M4.25 16.9 C9 17.3 13 17.3 17.55 16.9" />
    </svg>
  );
}

/**
 * Signature parted cross with a calm negative-space breathing center.
 */
export function X(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.1 6.1 L9.55 9.55" />
      <path d="M14.45 14.45 L17.9 17.9" />
      <path d="M17.9 6.1 L6.1 17.9" />
    </svg>
  );
}

/**
 * Signature plus with a negative-space halo break echoing the SW logo cuts.
 */
export function Plus(props: StillWellIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4.6 V8.95" />
      <path d="M12 15.05 V19.4" />
      <path d="M4.6 12 H19.4" />
    </svg>
  );
}

/**
 * Two calm waterline levels fitted with StillWell open-ring / pearl sliders.
 */
export function SlidersHorizontal(props: StillWellIconProps) {
  const accent = props.accentColor ?? "currentColor";
  return (
    <svg {...baseProps(props)}>
      {/* Top waterline */}
      <path d="M4 8.25 H7.15" />
      <path d="M12.65 8.25 H20" />
      <circle cx="9.9" cy="8.25" r="2.65" stroke={accent} />
      {/* Bottom waterline */}
      <path d="M4 15.75 H11.35" />
      <path d="M16.85 15.75 H20" />
      <circle cx="14.1" cy="15.75" r="2.65" fill={accent} fillOpacity="0.18" stroke={accent} />
    </svg>
  );
}
