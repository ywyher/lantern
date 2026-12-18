import { useQueryState } from "nuqs";
import { useApp } from "@/lib/providers/member-provider";
export function useTabs(a: string, b: string) {
  const { t } = useApp();
  const [tab, setTab] = useQueryState("tab", { defaultValue: "" });
  const tabs = (
    <div className="tabs row">
      {[a, b].map((s, i) => (
        <button
          type="button"
          key={s}
          aria-pressed={i === Number(tab === b)}
          onClick={() => setTab(i ? b : "")}
        >
          {t.label(s)}
        </button>
      ))}
    </div>
  );
  return { tab, tabs };
}
