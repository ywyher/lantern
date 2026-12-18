import { read, write } from "@/lib/api";
import { blockMember, requestMatch } from "@/lib/db/actions/connections";
import { directory } from "@/lib/db/queries/directory";
export const GET = read(async (viewer) => directory(viewer.id));
export const POST = write({ block: blockMember, request: requestMatch });
