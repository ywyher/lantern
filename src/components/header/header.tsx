import Brand from "@/components/header/brand";
import LanguageToggle from "@/components/header/language-toggle";
import ThemeToggle from "@/components/header/theme-toggle";
import { translate } from "@/lib/locale";

export default function Header({ ar }: { ar: boolean }) {
  const t = translate(ar);
  return (
    <header className="flex items-center justify-between gap-3 border-b py-4 sm:py-5">
      <Brand name={t("brand")} />
      <div className="flex items-center gap-2">
        <LanguageToggle ar={ar} label={t("switchLanguage")} />
        <ThemeToggle label={t("theme")} />
      </div>
    </header>
  );
}
