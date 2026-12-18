"use client";
import ky from "ky";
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
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          try {
            await ky.post("/api/auth/change-password", {
              json: {
                ...Object.fromEntries(new FormData(form)),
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
          <Input required name="currentPassword" type="password" />
        </Label>
        <Label>
          {t("newPassword")}
          <Input name="newPassword" type="password" required minLength={8} />
        </Label>
        <button type="submit" className="chip">
          {t("changePassword")}
        </button>
      </form>
      <a href="/api/account/export" download>
        {t("exportData")}
      </a>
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
