import { read, write } from "@/lib/api";
import { reportEntry, reviewReport } from "@/lib/db/actions/reports";
import { listReports } from "@/lib/db/queries/reports";
export const GET = read(async (viewer) =>
  viewer.role === "admin"
    ? listReports(viewer)
    : Promise.resolve(new Response(null, { status: 403 })),
);
export const POST = write({
  report: reportEntry,
  moderate: reviewReport,
  suspend: reviewReport,
  dismiss: reviewReport,
});
