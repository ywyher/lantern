"use client";
import Image from "next/image";
import Link from "next/link";
import { useDirectory } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
import { mediaUrl } from "@/lib/utils/media";
export function Avatar({
  n = 0,
  image,
}: {
  n?: number;
  image?: string | null;
}) {
  if (image)
    return (
      <Image
        unoptimized
        className="avatar photo"
        src={mediaUrl(image)}
        alt=""
        width={41}
        height={41}
      />
    );
  return (
    <svg
      width="41"
      height="41"
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="avatar"
    >
      <circle
        cx="20"
        cy="20"
        r="20"
        fill={
          ["#39625a", "#b7532f", "#755038", "#777847", "#8b453f", "#34555e"][n]
        }
      />
      <g transform={`rotate(${n * 23} 20 20)`} fill="#ffe2a1">
        {Array.from({ length: n + 4 }, (_, i) => (360 * i) / (n + 4)).map(
          (r) => (
            <ellipse
              key={r}
              cx="20"
              cy="12"
              rx={n % 2 ? 4 : 5}
              ry="7"
              transform={`rotate(${r} 20 20)`}
            />
          ),
        )}
        <circle cx="20" cy="20" r="5" fill="#e79843" />
      </g>
    </svg>
  );
}
export function By({ id }: { id: string | null }) {
  const { t } = useApp();
  const { people } = useDirectory();
  const p = people.find((p) => p.id === id);
  return p ? (
    <Link prefetch={false} href={`/user/${encodeURIComponent(p.name)}`}>
      <Avatar n={p.data.avatar} image={p.image} />
      <bdi>{p.name}</bdi>
    </Link>
  ) : (
    <strong>{t("anonymous")}</strong>
  );
}
