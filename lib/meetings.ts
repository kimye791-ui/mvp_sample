import "server-only";

import { getServerSupabase } from "./supabase-server";
import { checkWindow } from "./kst-time";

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

// 지금 체크할 수 있는 모임 (시작 30분 전 ~ 모임 날 23:59, 한국 시간) (D6).
// 여러 개가 열려 있으면 가장 늦게 시작하는 모임을 고른다.
export async function findOpenMeeting(roomId: string, now: Date): Promise<Meeting | null> {
  const supabase = getServerSupabase();
  const from = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const to = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("meetings")
    .select("id, starts_at")
    .eq("room_id", roomId)
    .gte("starts_at", from)
    .lte("starts_at", to)
    .order("starts_at", { ascending: false });

  if (error) throw new Error(`모임 조회 실패: ${error.message}`);

  return (
    data.find((m) => {
      const { opensAt, closesAt } = checkWindow(new Date(m.starts_at));
      return opensAt <= now && now <= closesAt;
    }) ?? null
  );
}

// 아직 시작하지 않은 가장 가까운 모임 ("지금은 체크 시간이 아니에요" 화면용)
export async function findNextMeeting(roomId: string, now: Date): Promise<Meeting | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("meetings")
    .select("id, starts_at")
    .eq("room_id", roomId)
    .gt("starts_at", now.toISOString())
    .order("starts_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`모임 조회 실패: ${error.message}`);
  return data;
}
