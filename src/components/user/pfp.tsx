import Image from "next/image";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/utils/media";

const colors = [
  "#39625a",
  "#b7532f",
  "#755038",
  "#777847",
  "#8b453f",
  "#34555e",
];

/** Shows the member's photo, or one of six drawn flowers without one. */
export default function Pfp({
  avatar = 0,
  image,
  className,
}: {
  avatar?: number;
  image?: string | null;
  className?: string;
}) {
  const classes = cn("size-10 shrink-0 rounded-full object-cover", className);
  if (image)
    return (
      <Image
        unoptimized
        className={classes}
        src={mediaUrl(image)}
        alt=""
        width={100}
        height={100}
      />
    );
  const petals = avatar + 4;
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={classes}>
      <circle cx="20" cy="20" r="20" fill={colors[avatar]} />
      <g transform={`rotate(${avatar * 23} 20 20)`} fill="#ffe2a1">
        {Array.from({ length: petals }, (_, i) => (360 * i) / petals).map(
          (angle) => (
            <ellipse
              key={angle}
              cx="20"
              cy="12"
              rx={avatar % 2 ? 4 : 5}
              ry="7"
              transform={`rotate(${angle} 20 20)`}
            />
          ),
        )}
        <circle cx="20" cy="20" r="5" fill="#e79843" />
      </g>
    </svg>
  );
}
