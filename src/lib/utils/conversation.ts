import type { Room } from "@/types/community";

export function otherMember(room: Room, viewerId: string) {
  return room.sender === viewerId ? room.recipient : room.sender;
}
