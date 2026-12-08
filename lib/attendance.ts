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

// 쿠키에 기억된 멤버가 이 모임방의 멤버인지 확인한다 (S9). 아니면 null.
export async function getMemberInRoom(
  memberId: string,
  roomId: string,
): Promise<{ id: string; name: string } | null> {
  // 쿠키 값은 바뀔 수 있으므로 uuid 모양이 아니면 DB에 묻지 않는다.
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return null;

  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("members")
    .select("id, name")
    .eq("id", memberId)
    .eq("room_id", roomId)
    .maybeSingle();

  if (error) throw new Error(`멤버 조회 실패: ${error.message}`);
  return data;
}

export async function hasAttended(meetingId: string, memberId: string): Promise<boolean> {
  const supabase = getServerSupabase();
  const { count, error } = await supabase
    .from("attendances")
    .select("id", { count: "exact", head: true })
    .eq("meeting_id", meetingId)
    .eq("member_id", memberId);

  if (error) throw new Error(`출석 조회 실패: ${error.message}`);
  return (count ?? 0) > 0;
}

// 기억된 멤버의 출석 저장 (S9). 같은 모임에 이미 있으면 저장하지 않는다.
export async function checkInExistingMember(
  meetingId: string,
  memberId: string,
): Promise<"saved" | "already"> {
  const supabase = getServerSupabase();
  const { error } = await supabase
    .from("attendances")
    .insert({ meeting_id: meetingId, member_id: memberId, created_by: "member" });

  if (!error) return "saved";
  if (error.code === "23505") return "already";
  throw new Error(`출석 저장 실패: ${error.message}`);
}

// 이 모임방 멤버 이름 목록 (S10, 가나다순). 이름만 보내고 출석 기록은 보내지 않는다 (D2 예외).
export async function listMemberNames(roomId: string): Promise<{ id: string; name: string }[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase.from("members").select("id, name").eq("room_id", roomId);

  if (error) throw new Error(`멤버 조회 실패: ${error.message}`);
  return data.sort((a, b) => a.name.localeCompare(b.name, "ko"));
}
