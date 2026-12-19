"use server";

import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { collect } from "@/lib/actions/file";
import {
  ensureAuthenticated,
  entryTables,
  findEntry,
  mutate,
  requireValue,
} from "@/lib/db/mutations";
import { listReports } from "@/lib/db/queries/reports";
import { reports, session, user } from "@/lib/db/schema";
import { bodySchema, idSchema } from "@/lib/schemas";

const reportSchema = z.object({ id: idSchema, body: bodySchema });
const reviewSchema = z.object({
  id: idSchema,
  decision: z.enum(["moderate", "suspend", "dismiss"]),
});

export async function getReports() {
  const viewer = await ensureAuthenticated();
  if (viewer.role !== "admin") throw new Error("Not allowed");
  return listReports(viewer);
}

export async function reportEntry(input: z.input<typeof reportSchema>) {
  return mutate(
    { name: "reportEntry", schema: reportSchema, input },
    async ({ tx, viewer, data: { id, body } }) => {
      const entry = await findEntry(tx, viewer.id, id);
      requireValue(entry.uid);
      await tx
        .insert(reports)
        .values({ uid: viewer.id, body, target: id, author: entry.uid });
    },
  );
}

export async function reviewReport(input: z.input<typeof reviewSchema>) {
  const result = await mutate(
    { name: "reviewReport", schema: reviewSchema, input },
    async ({ tx, viewer, data: { id, decision } }) => {
      requireValue(viewer.role === "admin");
      const [report] = await tx
        .update(reports)
        .set({ action: decision, reviewer: viewer.id })
        .where(sql`id=${id} and action is null`)
        .returning();
      requireValue(report);
      if (decision === "moderate")
        for (const table of Object.values(entryTables))
          await tx.execute(
            sql`delete from ${sql.identifier(table)} where id=${report.target}`,
          );
      if (decision === "suspend") {
        requireValue(report.author !== viewer.id);
        await tx
          .update(user)
          .set({ banned: true })
          .where(eq(user.id, report.author));
        await tx.delete(session).where(eq(session.userId, report.author));
      }
    },
  );
  if (!result.error) await collect();
  return result;
}
