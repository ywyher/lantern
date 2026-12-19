"use client";
import ky from "ky";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/confirm-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/providers/member-provider";
export function AccountSettings() {
  const { act, t } = useApp();
  return (
    <>
      <hr />
      <h2>{t("changePassword")}</h2>
      <form
        noValidate
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = Object.fromEntries(new FormData(form));
          if (!data.currentPassword || String(data.newPassword).length < 4) {
            toast.error(t("passwordHint"));
            return;
          }
          try {
            await ky.post("/api/auth/change-password", {
              json: {
                ...data,
                revokeOtherSessions: true,
              },
            });
            form.reset();
            toast.success(t("saved"));
          } catch {
            toast.error(t("passwordError"));
          }
        }}
      >
        <Label>
          {t("currentPassword")}
          <Input
            autoComplete="current-password"
            required
            name="currentPassword"
            type="password"
          />
        </Label>
        <Label>
          {t("newPassword")}
          <Input
            autoComplete="new-password"
            name="newPassword"
            type="password"
            required
            minLength={4}
          />
        </Label>
        <button type="submit" className="chip">
          {t("changePassword")}
        </button>
      </form>
      <Link href="/api/account/export" prefetch={false} download>
        {t("exportData")}
      </Link>
      <ConfirmButton
        label={t("eraseAccount")}
        question={t("eraseConfirm")}
        className="danger"
        onAccept={async () => {
          if (await act({ op: "erase" })) location.replace("/");
        }}
      />
    </>
  );
}
