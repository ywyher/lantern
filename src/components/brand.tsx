"use client";
import { Languages, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
export function Brand({ ar }: { ar: boolean }) {
  return (
    <a href="/" className="brand">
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
      {ar ? "فانوس" : "Lantern"}
    </a>
  );
}
export function Tools({ ar }: { ar: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className="row tools">
      <button
        type="button"
        onClick={() => {
          // biome-ignore lint/suspicious/noDocumentCookie: SameSite language preference supports older browsers.
          document.cookie = `lang=${ar ? "en" : "ar"}; Path=/; Max-Age=31536000; SameSite=Lax`;
          location.reload();
        }}
      >
        <Languages size={18} />
        {ar ? "English" : "العربية"}
      </button>
      <button
        type="button"
        aria-label={ar ? "تبديل المظهر" : "Toggle theme"}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Moon className="moon" />
        <Sun className="sun" />
      </button>
    </div>
  );
}
export function Note({ ar }: { ar: boolean }) {
  return (
    <small>
      {ar
        ? "دعم الأقران وليس نصيحة طبية."
        : "Peer support, not medical advice."}{" "}
      <a href="/support">{ar ? "الدعم" : "Get support"}</a>
    </small>
  );
}
