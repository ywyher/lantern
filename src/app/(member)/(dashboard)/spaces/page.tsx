"use client";
import {
  BookOpen,
  Footprints,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  type LucideIcon,
  Music,
  Palette,
  Sunrise,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { Follow } from "@/components/follow";
import { slug, spaces } from "@/lib/community";
import { useApp } from "@/lib/providers/member-provider";

const icons: Record<string, LucideIcon> = {
  Studying: GraduationCap,
  Cooking: Utensils,
  Music: Music,
  Gaming: Gamepad2,
  Books: BookOpen,
  Fitness: Footprints,
  Art: Palette,
  "Newly Diagnosed": Sunrise,
  "Family & Caregivers": HeartHandshake,
};

export default function SpacesPage() {
  const { t } = useApp();
  return (
    <>
      <h1>{t("spaces")}</h1>
      <p>{t("spacesIntro")}</p>
      {spaces.map((s) => {
        const Icon = icons[s] ?? BookOpen;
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
