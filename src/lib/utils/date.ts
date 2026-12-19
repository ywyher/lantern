export function formatDateTime(value: string, locale: string) {
  return new Date(value).toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDay(value: string | Date, locale: string) {
  // Midday keeps a plain date on the same day in every time zone.
  const date =
    typeof value === "string"
      ? new Date(`${value.slice(0, 10)}T12:00:00`)
      : value;
  return date.toLocaleDateString(locale, { dateStyle: "medium" });
}
