import { useMemo } from "react";
import { translate } from "@/lib/locale";
import { useMemberStore } from "@/lib/stores/member-store";

export function useTranslation() {
  const ar = useMemberStore((state) => state.ar);
  const t = useMemo(() => translate(ar), [ar]);
  return { t, ar, locale: ar ? "ar" : "en", dir: ar ? "rtl" : "ltr" } as const;
}
