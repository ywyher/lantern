import { read, write } from "@/lib/api";
import {
  eraseAccount,
  followSpace,
  markRead,
  updateProfile,
} from "@/lib/db/actions/account";
import { account } from "@/lib/db/queries/account";
export const GET = read(async (viewer) => account(viewer));

import { setProfileMedia } from "@/lib/db/actions/profile-media";
export const POST = write({
  profileMedia: setProfileMedia,
  erase: eraseAccount,
  profile: updateProfile,
  read: markRead,
  follow: followSpace,
});
