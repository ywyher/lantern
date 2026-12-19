import { useState } from "react";
import { updateProfile } from "@/lib/actions/account";
import { defaults, type Profile, spaces } from "@/lib/community";
import { useAccount } from "@/lib/hooks/use-account";
import { useAction } from "@/lib/hooks/use-action";
import { accountQueries } from "@/lib/queries/account";
import { memberQueries } from "@/lib/queries/members";

/** A draft of the member's profile that is only stored by `save`. */
export function usePreferences() {
  const account = useAccount();
  const [profile, setProfile] = useState<Profile>(account.profile ?? defaults);
  const [otherInterest, setOtherInterest] = useState(
    profile.interests.find((interest) => !spaces.includes(interest)) ?? "",
  );
  const { run, isPending } = useAction(updateProfile, {
    refresh: [accountQueries._def, memberQueries._def],
  });
  const interests = [
    ...profile.interests.filter((i) => spaces.slice(0, 6).includes(i)),
    ...(otherInterest.trim() ? [otherInterest.trim()] : []),
  ];
  return {
    profile,
    update: (changes: Partial<Profile>) =>
      setProfile((current) => ({ ...current, ...changes })),
    otherInterest,
    setOtherInterest,
    interests,
    isSaving: isPending,
    save: ({ followInterests = false } = {}) =>
      run({ profile: { ...profile, interests }, followInterests }),
  };
}
export type Preferences = ReturnType<typeof usePreferences>;
