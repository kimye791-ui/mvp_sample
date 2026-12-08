import "server-only";

import { getServerSupabase } from "./supabase-server";

export type Meeting = {
  id: string;
  starts_at: string;
};

// 한 기수의 모임 목록. 날짜순(빠른 것이 먼저).
export async function listMeetingsInCohort(cohortId: string): Promise<Meeting[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("meetings")
    .select("id, starts_at")
    .eq("cohort_id", cohortId)
    .order("starts_at", { ascending: true });

  if (error) throw new Error(`모임 조회 실패: ${error.message}`);
  return data;
}

export async function createMeeting(roomId: string, cohortId: string, startsAt: Date): Promise<void> {
  const supabase = getServerSupabase();
  const { error } = await supabase
    .from("meetings")
    .insert({ room_id: roomId, cohort_id: cohortId, starts_at: startsAt.toISOString() });
  if (error) throw new Error(`모임 저장 실패: ${error.message}`);
}
