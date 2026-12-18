"use client";
import ky from "ky";
import { toast } from "sonner";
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
        <label>
          {t("currentPassword")}
          <input required name="currentPassword" type="password" />
        </label>
        <label>
          {t("newPassword")}
          <input name="newPassword" type="password" required minLength={8} />
        </label>
        <button type="submit" className="chip">
          {t("changePassword")}
        </button>
      </form>
      <a href="/api/account/export" download>
        {t("exportData")}
      </a>
      <button
        className="danger"
        type="button"
        onClick={async () => {
          if (confirm(t("eraseConfirm")) && (await act({ op: "erase" })))
            location.replace("/");
        }}
      >
        {t("eraseAccount")}
      </button>
    </>
  );
}
