import type { Profile } from "@/lib/community";
export type Person = {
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
export type State = {
  suggested?: string;
  me: { id: string; name: string; role: string };
  profile: Profile | null;
  spaces: string[];
  people: Person[];
  items: Entry[];
  rooms: Room[];
  notifications: { id: string; kind: string; seen: boolean }[];
  reports: {
    id: string;
    body: string;
    content: string;
    action: string;
    source?: string;
  }[];
  klipy: boolean;
};
