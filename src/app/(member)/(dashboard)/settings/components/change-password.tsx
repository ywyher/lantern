"use client";
import ky from "ky";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function ChangePassword() {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 4) {
      toast.error(t("passwordHint"));
      return;
    }
    setIsSaving(true);
    try {
      // Better Auth only rate limits requests that go through its own route.
      await ky.post("/api/auth/change-password", {
        json: { currentPassword, newPassword, revokeOtherSessions: true },
      });
      setCurrentPassword("");
      setNewPassword("");
      toast.success(t("saved"));
    } catch {
      toast.error(t("passwordError"));
    } finally {
      setIsSaving(false);
    }
  }
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <h2>{t("changePassword")}</h2>
      <Label className="flex-col items-stretch">
        {t("currentPassword")}
        <Input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
      </Label>
      <Label className="flex-col items-stretch">
        {t("newPassword")}
        <Input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </Label>
      <Button
        type="submit"
        variant="outline"
        className="self-start"
        disabled={isSaving}
      >
        {t("changePassword")}
      </Button>
    </form>
  );
}
