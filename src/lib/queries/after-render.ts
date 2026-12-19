/**
 * Suspense queries start while React renders, but calling a server action
 * updates the Next.js router, which React forbids mid-render. Waiting one
 * microtask lets the render finish first.
 */
export async function afterRender<T>(action: () => Promise<T>) {
  await Promise.resolve();
  return action();
}
