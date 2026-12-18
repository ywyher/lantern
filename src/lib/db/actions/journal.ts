import * as s from "../schema";
import { type Action, requireValue } from "./shared";
export const sendChat: Action<"chat"> = async ({ tx, viewer: me, input }) => {
  const uid = me.id;
  const { space, body } = input;
  requireValue(body && space && body.length <= 2000);
  await tx.insert(s.spaceMessages).values({ uid, body, space });
};
export const writeLetter: Action<"letter"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { shared, anon, body } = input;
  requireValue(body);
  await tx.insert(s.letters).values({ uid, body, shared, anon });
};
export const recordWin: Action<"win"> = async ({ tx, viewer: me, input }) => {
  const uid = me.id;
  const { shared, body } = input;
  requireValue(body && body.length <= 300);
  await tx
    .insert(s.wins)
    .values({ uid, body, shared, note: input.note, day: input.date });
};
