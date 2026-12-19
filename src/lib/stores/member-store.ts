import { create } from "zustand";

type MemberStore = {
  viewerId: string | null;
  ar: boolean;
  setMember: (member: { viewerId: string; ar: boolean }) => void;
};

// The server shares one copy of this module between requests, so only set it
// from the browser. MemberGate does that before any member page renders.
export const useMemberStore = create<MemberStore>()((set) => ({
  viewerId: null,
  ar: false,
  setMember: (member) => set(member),
}));
