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
import FollowSpace from "@/components/follow-space";
import { slug, spaces } from "@/lib/community";
import { useTranslation } from "@/lib/hooks/use-translation";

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
  const { t } = useTranslation();
  return (
    <>
      <h1>{t("spaces")}</h1>
      <p>{t("spacesIntro")}</p>
      {spaces.map((s) => {
        const Icon = icons[s] ?? BookOpen;
        return (
          <div
            key={s}
            className="flex items-center justify-between gap-3 border-b pb-4"
          >
            <Link
              href={`/spaces/${slug(s)}`}
              className="flex items-center gap-3 font-semibold hover:text-primary"
            >
              <Icon className="text-secondary-foreground" />
              {t.label(s)}
            </Link>
            <FollowSpace space={slug(s)} />
          </div>
        );
      })}
    </>
  );
}
