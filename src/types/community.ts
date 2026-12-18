import type { Profile } from "@/lib/community";
export type Person = {
  canRequest?: boolean;
  image: string | null;
  banner: string | null;
  id: string;
  name: string;
  data: Partial<Profile>;
  spaces: string[];
};
export type Entry = {
  id: string;
  uid: string | null;
  kind: "post" | "win" | "letter" | "chat" | "dm" | "comment";
  body: string;
  space?: string;
  created: string;
  root?: string;
  parent?: string;
  shared: boolean;
  anon: boolean;
  note: string;
  day: string;
  source?: string;
  alt?: string;
  replies: number;
  hearts: number;
  hugs: number;
  mine: string;
};
export type Room = {
  id: string;
  sender: string;
  recipient: string;
  accepted: boolean;
  muted: boolean;
  friend?: string;
  friends: boolean;
};
export type Viewer = { id: string; name: string; role: string };
export type Notice = {
  entryKind: Entry["kind"] | null;
  created: string;
  name: string | null;
  room: string | null;
  target: string | null;
  preview: string | null;
  thread: string | null;
  section: string | null;
  reaction: string | null;
  id: string;
  kind: string;
  seen: boolean;
};
export type Report = {
  id: string;
  body: string;
  content: string | null;
  action: string | null;
  source?: string;
};
export type Account = {
  me: Viewer;
  profile: Profile | null;
  spaces: string[];
  notifications: Notice[];
  klipy: boolean;
};
export type Directory = { people: Person[]; suggested?: string };
