"use client";
import {
  BookOpen,
  Footprints,
  Gamepad2,
  HeartHandshake,
  Music,
  Palette,
  Sunrise,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { Follow } from "@/components/follow";
import { slug, spaces } from "@/lib/community";
import { useApp } from "@/lib/providers/member-provider";

const icons = [
  Utensils,
  Music,
  Gamepad2,
  BookOpen,
  Footprints,
  Palette,
  Sunrise,
  HeartHandshake,
];
export default function SpacesPage() {
  const { t } = useApp();
  return (
    <>
      <h1>{t("spaces")}</h1>
      <p>{t("spacesIntro")}</p>
      {spaces.map((s, i) => {
        const Icon = icons[i];
        return (
          <div key={s} className="between line">
            <Link href={`/spaces/${slug(s)}`}>
              <Icon />
              {t.label(s)}
            </Link>
            <Follow space={slug(s)} />
          </div>
        );
      })}
    </>
  );
}
