"use client";
import { useState } from "react";
import { defaults, type Profile, spaces } from "@/lib/community";
import { useApp } from "@/lib/providers/member-provider";

export function usePreferences() {
  const { profile, act } = useApp();
  const [p, set] = useState<Profile>(profile || defaults);
  const [other, setOther] = useState(
    p.interests.find((i) => !spaces.includes(i)) || "",
  );
  const tags = [
    ...p.interests.filter((i) => spaces.slice(0, 6).includes(i)),
    ...(other.trim() ? [other.trim()] : []),
  ];
  const save = async (setup = false) =>
    act({
      op: "profile",
      profile: { ...p, interests: tags },
      followInterests: setup,
    });
  return { p, set, other, setOther, tags, save };
}
