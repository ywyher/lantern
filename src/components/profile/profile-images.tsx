"use client";
import Image from "next/image";
import Pfp from "@/components/user/pfp";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/utils/media";
import type { Person } from "@/types/community";

export function ProfileBanner({ banner }: { banner: string | null }) {
  if (!banner)
    return (
      <span className="block aspect-3/1 w-full rounded-2xl border bg-secondary" />
    );
  return (
    <Image
      alt=""
      width={1200}
      height={400}
      unoptimized
      className="block aspect-3/1 w-full rounded-2xl object-cover"
      src={mediaUrl(banner)}
    />
  );
}

export function ProfilePhoto({ person }: { person: Person }) {
  return (
    <Pfp
      avatar={person.data.avatar}
      image={person.image}
      className="size-20 border-4 border-background sm:size-25"
    />
  );
}

export default function ProfileImages({ person }: { person: Person }) {
  return (
    <div>
      {person.banner && <ProfileBanner banner={person.banner} />}
      <div className={cn("w-fit", person.banner && "relative ms-4 -mt-10")}>
        <ProfilePhoto person={person} />
      </div>
    </div>
  );
}
