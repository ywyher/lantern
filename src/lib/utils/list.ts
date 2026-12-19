export function toggleItem<T>(list: T[], item: T) {
  return list.includes(item)
    ? list.filter((other) => other !== item)
    : [...list, item];
}
