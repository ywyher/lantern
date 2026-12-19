import { parseAsStringLiteral, useQueryState } from "nuqs";

/** Keeps the open tab in the URL. The first option is the default. */
export function useTabs<const Tab extends string>(options: readonly Tab[]) {
  return useQueryState(
    "tab",
    parseAsStringLiteral(options).withDefault(options[0] as NonNullable<Tab>),
  );
}
