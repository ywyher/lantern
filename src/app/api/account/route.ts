import { read, write } from "@/lib/api";
import {
  eraseAccount,
  followSpace,
  markRead,
  updateProfile,
} from "@/lib/db/actions/account";
import { account } from "@/lib/db/queries/account";
export const GET = read(async (viewer) => account(viewer));
export const POST = write({
  erase: eraseAccount,
  profile: updateProfile,
  read: markRead,
  follow: followSpace,
});
