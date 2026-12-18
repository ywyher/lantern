import ky from "ky";
import { env } from "@/lib/env/server";
import { member } from "@/lib/member";
export async function GET(r: Request) {
  if (!env.KLIPY_API_KEY || !(await member(r.headers)))
    return new Response(null, { status: 404 });
  const params = new URL(r.url).searchParams,
    q = params.get("q")?.slice(0, 80) || "";
  const { data } = await ky
    .get(
      `https://api.klipy.com/api/v1/${env.KLIPY_API_KEY}/gifs/${q ? "search" : "trending"}`,
      {
        searchParams: {
          page: Number(params.get("page")) || 1,
          per_page: 20,
          q,
          customer_id: "lantern",
          content_filter: "high",
          format_filter: "gif",
          locale: "us",
        },
      },
    )
    .json<{ data: unknown }>();
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}
