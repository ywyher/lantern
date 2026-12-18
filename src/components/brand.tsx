"use client";
import { Languages, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { translate } from "@/lib/locale";
export function Brand({ ar }: { ar: boolean }) {
  const t = translate(ar);
  return (
    <Link href="/" className="brand">
      <svg
        width="33"
        height="40"
        viewBox="0 0 34 42"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      >
        <path d="M10 14C-1 -1 35 -1 24 14M8 14L5 35H29L26 14ZM4 35H30V39H4Z" />
        <path fill="var(--accent)" d="M4 15L12 8H22L30 15Z" />
        <path
          fill="var(--accent)"
          stroke="none"
          d="M16 32Q6 30 17 18Q28 31 16 32"
        />
      </svg>
      {t("brand")}
    </Link>
  );
}
export function Tools({ ar }: { ar: boolean }) {
  const t = translate(ar);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className="row tools">
      <button
        type="button"
        onClick={() => {
          // biome-ignore lint/suspicious/noDocumentCookie: SameSite language preference supports older browsers.
          document.cookie = `lang=${ar ? "en" : "ar"}; Path=/; Max-Age=31536000; SameSite=Lax`;
          router.refresh();
        }}
      >
        <Languages size={18} />
        {t("switchLanguage")}
      </button>
      <button
        type="button"
        aria-label={t("theme")}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Moon className="moon" />
        <Sun className="sun" />
      </button>
    </div>
  );
}
export function Note({ ar }: { ar: boolean }) {
  const t = translate(ar);
  return (
    <small>
      {t("peerNote")} <Link href="/support">{t("getSupport")}</Link>
    </small>
  );
}
