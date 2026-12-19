"use client";
import OptionGroup from "@/components/profile/option-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { intents, roles, spaces } from "@/lib/community";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";
import { toggleItem } from "@/lib/utils/list";

type FieldProps = { preferences: Preferences };

export function RoleField({ preferences: { profile, update } }: FieldProps) {
  const { t } = useTranslation();
  return (
    <OptionGroup
      title={t("roleQuestion")}
      options={roles}
      selected={[profile.role]}
      onSelect={(role) => update({ role } as Partial<typeof profile>)}
    />
  );
}

export function InterestFields({ preferences }: FieldProps) {
  const { t } = useTranslation();
  const { profile, update, otherInterest, setOtherInterest } = preferences;
  return (
    <>
      <OptionGroup
        title={t("interestsQuestion")}
        options={spaces.slice(0, 6)}
        selected={profile.interests}
        onSelect={(interest) =>
          update({ interests: toggleItem(profile.interests, interest) })
        }
      />
      <Label className="flex-col items-stretch">
        {t("otherInterest")}
        <Input
          maxLength={40}
          value={otherInterest}
          onChange={(e) => setOtherInterest(e.target.value)}
        />
      </Label>
    </>
  );
}

export function IntentFields({ preferences: { profile, update } }: FieldProps) {
  const { t } = useTranslation();
  return (
    <OptionGroup
      title={t("goalsQuestion")}
      options={intents}
      selected={profile.intents}
      onSelect={(intent) =>
        update({
          intents: toggleItem<string>(profile.intents, intent),
        } as Partial<typeof profile>)
      }
    />
  );
}
