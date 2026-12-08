import "server-only";

import { getServerSupabase } from "./supabase-server";

export const COHORT_NAME_MAX = 50;

export type Cohort = {
  id: string;
  name: string;
  created_at: string;
};

// 그 모임방의 기수 목록. 최근에 만든 것이 맨 앞이고, 맨 앞이 "지금 기수"다 (D7).
export async function listCohorts(roomId: string): Promise<Cohort[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("cohorts")
    .select("id, name, created_at")
    .eq("room_id", roomId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`기수 조회 실패: ${error.message}`);
  return data;
}

export async function createCohort(roomId: string, name: string): Promise<void> {
  const supabase = getServerSupabase();
  const { error } = await supabase.from("cohorts").insert({ room_id: roomId, name });
  if (error) throw new Error(`기수 저장 실패: ${error.message}`);
}
