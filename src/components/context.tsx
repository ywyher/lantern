"use client";
import { createContext, useContext } from "react";
import type { Command } from "@/lib/community";
import type { translate } from "@/lib/locale";
import type { State } from "@/types/community";
export type App = State & {
  ar: boolean;
  t: ReturnType<typeof translate>;
  act: (c: Command) => Promise<boolean>;
  path: string;
};
export const Context = createContext<App | null>(null);
export function useApp() {
  const ctx = useContext(Context);
  if (!ctx) throw Error();
  return ctx;
}
export function Avatar({ n = 0 }: { n?: number }) {
  return (
    <svg
      width="41"
      height="41"
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="avatar"
    >
      <circle
        cx="20"
        cy="20"
        r="20"
        fill={
          ["#39625a", "#b7532f", "#755038", "#777847", "#8b453f", "#34555e"][n]
        }
      />
      <g transform={`rotate(${n * 23} 20 20)`} fill="#ffe2a1">
        {Array.from({ length: n + 4 }, (_, i) => (360 * i) / (n + 4)).map(
          (r) => (
            <ellipse
              key={r}
              cx="20"
              cy="12"
              rx={n % 2 ? 4 : 5}
              ry="7"
              transform={`rotate(${r} 20 20)`}
            />
          ),
        )}
        <circle cx="20" cy="20" r="5" fill="#e79843" />
      </g>
    </svg>
  );
}
export function By({ id }: { id: string | null }) {
  const { people, t } = useApp();
  const p = people.find((p) => p.id === id);
  return p ? (
    <a href={`/user/${encodeURIComponent(p.name)}`}>
      <Avatar n={p.data.avatar} />
      <bdi>{p.name}</bdi>
    </a>
  ) : (
    <strong>{t("Anonymous")}</strong>
  );
}
