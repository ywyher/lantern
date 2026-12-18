import { ar } from "./locales/ar";
import { en } from "./locales/en";
import { labels } from "./locales/labels";
export type MessageKey = keyof typeof en;
export function translate(arabic: boolean) {
  const messages = arabic ? ar : en;
  function t(key: MessageKey) {
    return messages[key];
  }
  t.label = (value: string) =>
    Object.hasOwn(labels, value) ? messages[labels[value]] : value;
  return t;
}
