"use client";
import ky from "ky";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function NavFooter() {
  const { t } = useTranslation();
  async function handleSignOut() {
    await ky.post("/api/auth/sign-out", { json: {} });
    // A fresh document drops everything held for the previous member.
    location.replace("/");
  }
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="h-auto justify-start gap-3 px-3.5 py-2.5 text-[17px] font-semibold"
        onClick={handleSignOut}
      >
        <LogOut className="size-[19px]" />
        {t("logOut")}
      </Button>
      <div className="flex gap-4 px-3.5 py-3 text-sm text-muted-foreground">
        <Link href="/support" className="hover:text-primary">
          {t("support")}
        </Link>
        <Link href="/rules" className="hover:text-primary">
          {t("rules")}
        </Link>
      </div>
    </>
  );
}
