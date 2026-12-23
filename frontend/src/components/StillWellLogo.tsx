import Image from "next/image";
import stillwellLockup from "../../public/brand/stillwell-lockup.png";
import stillwellMark from "../../public/brand/stillwell-mark.png";

export function StillWellLogo({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <Image
          src={stillwellMark}
          alt="StillWell"
          width={28}
          height={28}
          priority
          className="h-7 w-7 shrink-0 object-contain"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src={stillwellLockup}
        alt="StillWell"
        priority
        className="h-8 w-auto shrink-0 object-contain"
      />
    </span>
  );
}
