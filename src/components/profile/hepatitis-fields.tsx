"use client";
import OptionGroup from "@/components/profile/option-group";
import { courses, stages, types } from "@/lib/community";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

type FieldProps = { preferences: Preferences };

export function TypeFields({ preferences: { profile, update } }: FieldProps) {
  const { t } = useTranslation();
  return (
    <>
      <OptionGroup
        title={t("typeQuestion")}
        options={types}
        selected={[profile.type]}
        onSelect={(type) => update({ type } as Partial<typeof profile>)}
      />
      <OptionGroup
        title={t("courseQuestion")}
        options={courses}
        selected={[profile.course]}
        onSelect={(course) => update({ course } as Partial<typeof profile>)}
      />
    </>
  );
}

export function StageField({ preferences: { profile, update } }: FieldProps) {
  const { t } = useTranslation();
  return (
    <OptionGroup
      title={t("stageQuestion")}
      options={stages}
      selected={[profile.stage]}
      onSelect={(stage) => update({ stage } as Partial<typeof profile>)}
    />
  );
}
