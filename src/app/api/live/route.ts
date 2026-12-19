import { subscribeLive } from "@/lib/live";
import { member } from "@/lib/member";

export const dynamic = "force-dynamic";
// Vercel stops a function at this limit, so the stream ends itself first and
// the browser opens a new one.
export const maxDuration = 300;
const STREAM_DURATION = (maxDuration - 20) * 1000;

// A server action cannot hold a stream open, so live updates need a route.
export async function GET(request: Request) {
  const viewer = await member(request.headers);
  if (!viewer) return new Response(null, { status: 401 });

  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream({
    start(controller) {
      let isOpen = true;
      const write = (text: string) => {
        if (isOpen) controller.enqueue(encoder.encode(text));
      };
      write("retry: 1000\n\n");
      const unsubscribe = subscribeLive({
        uid: viewer.id,
        send: (event) => write(`data: ${JSON.stringify(event)}\n\n`),
        ready: () => write("event: ready\ndata:\n\n"),
      });
      const heartbeat = setInterval(() => write(": ping\n\n"), 25000);
      const finish = () => {
        stop();
        controller.close();
      };
      const timeout = setTimeout(finish, STREAM_DURATION);
      stop = () => {
        isOpen = false;
        clearInterval(heartbeat);
        clearTimeout(timeout);
        request.signal.removeEventListener("abort", finish);
        unsubscribe();
      };
      request.signal.addEventListener("abort", finish);
    },
    cancel: () => stop(),
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
