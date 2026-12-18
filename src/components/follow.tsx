"use client";
import { useApp } from "@/lib/providers/member-provider";
export function Follow({ space }: { space: string }) {
  const { spaces, t, act } = useApp(),
    on = spaces.includes(space);
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={on}
      onClick={() => act({ op: "follow", id: space, following: !on })}
    >
      {on ? t("following") : t("follow")}
    </button>
  );
}
