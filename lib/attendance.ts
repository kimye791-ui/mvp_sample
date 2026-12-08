import "server-only";

import { getServerSupabase } from "./supabase-server";

export const MEMBER_NAME_MAX = 30;

// 브라우저가 이 모임방의 멤버를 기억하는 쿠키 이름 (D4). 쿠키를 읽는 화면은 S9에서 만든다.
export const memberCookieName = (roomId: string) => `member_${roomId}`;

export type NewMemberCheckIn =
  | { ok: true; memberId: string }
  | { ok: false; reason: "duplicate_name" };

// 처음 온 멤버: 이름을 저장하고 이번 모임 출석을 저장한다 (S4).
// 같은 모임방에 같은 이름이 있으면 저장하지 않는다 (D5).
export async function checkInNewMember(
  roomId: string,
  meetingId: string,
  name: string,
): Promise<NewMemberCheckIn> {
  const supabase = getServerSupabase();

  const { data: member, error: memberError } = await supabase
    .from("members")
    .insert({ room_id: roomId, name })
    .select("id")
    .single();

  if (memberError) {
    if (memberError.code === "23505") return { ok: false, reason: "duplicate_name" };
    throw new Error(`멤버 저장 실패: ${memberError.message}`);
  }

  const { error: attendanceError } = await supabase
    .from("attendances")
    .insert({ meeting_id: meetingId, member_id: member.id, created_by: "member" });

  if (attendanceError) {
    // 출석 저장이 실패하면 방금 만든 멤버를 지워, 이름만 남는 반쪽 기록을 막는다.
    await supabase.from("members").delete().eq("id", member.id);
    throw new Error(`출석 저장 실패: ${attendanceError.message}`);
  }

  return { ok: true, memberId: member.id };
}
