"use client";
import { toast } from "sonner";
import AccountSettings from "@/app/(member)/(dashboard)/settings/components/account-settings";
import AvatarPicker from "@/app/(member)/(dashboard)/settings/components/avatar-picker";
import ChangePassword from "@/app/(member)/(dashboard)/settings/components/change-password";
import ContactSettings from "@/app/(member)/(dashboard)/settings/components/contact-settings";
import VisibleFields from "@/app/(member)/(dashboard)/settings/components/visible-fields";
import EditProfileImages from "@/components/profile/edit-profile-images";
import {
  IntentFields,
  InterestFields,
  RoleField,
} from "@/components/profile/general-fields";
import { StageField, TypeFields } from "@/components/profile/hepatitis-fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { roles } from "@/lib/community";
import { useAccount } from "@/lib/hooks/use-account";
import { usePreferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function SettingsPage() {
  const { t } = useTranslation();
  const { me } = useAccount();
  const preferences = usePreferences();
  const { profile, update, save, isSaving } = preferences;
  return (
    <>
      <h1>{t("settings")}</h1>
      <h2>{me.name}</h2>
      <EditProfileImages />
      <AvatarPicker preferences={preferences} />
      <Label className="flex-col items-stretch">
        {t("bio")}
        <Textarea
          dir="auto"
          value={profile.bio}
          maxLength={220}
          onChange={(e) => update({ bio: e.target.value })}
        />
      </Label>
      <RoleField preferences={preferences} />
      {profile.role === roles[0] && (
        <>
          <TypeFields preferences={preferences} />
          <StageField preferences={preferences} />
        </>
      )}
      <InterestFields preferences={preferences} />
      <IntentFields preferences={preferences} />
      <VisibleFields preferences={preferences} />
      <ContactSettings preferences={preferences} />
      <Button
        type="button"
        className="self-start"
        disabled={isSaving}
        onClick={async () => {
          if (await save()) toast.success(t("saved"));
        }}
      >
        {t("save")}
      </Button>
      <Separator />
      <ChangePassword />
      <AccountSettings />
    </>
  );
}
