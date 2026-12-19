"use client";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function ContactSettings({
  preferences: { profile, update },
}: {
  preferences: Preferences;
}) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col divide-y rounded-2xl border bg-card px-5">
      <SwitchRow
        label={t("matching")}
        hint={t("matchingHint")}
        checked={profile.matching}
        onChange={(matching) => update({ matching })}
      />
      <SwitchRow
        label={t("allowRequests")}
        hint={t("requestsHint")}
        checked={!!profile.messageRequests}
        onChange={(messageRequests) => update({ messageRequests })}
      />
      <SwitchRow
        label={t("notifications")}
        checked={profile.notify}
        onChange={(notify) => update({ notify })}
      />
    </section>
  );
}

type SwitchRowProps = {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function SwitchRow({ label, hint, checked, onChange }: SwitchRowProps) {
  return (
    <div className="flex flex-col gap-2 py-4">
      <Label className="justify-between leading-normal">
        {label}
        <Switch checked={checked} onCheckedChange={onChange} />
      </Label>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
