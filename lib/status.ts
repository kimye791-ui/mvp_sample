import "server-only";

import { getServerSupabase } from "./supabase-server";
import { listMeetingsInCohort, type Meeting } from "./meetings";

// 완주 기준: 기수 안에서 3번 이상 출석 (D8, 모든 기수 고정)
export const COMPLETION_THRESHOLD = 3;

export type StatusRow = {
  memberId: string;
  name: string;
  attendedMeetingIds: Set<string>;
  count: number;
  completed: boolean;
};

export type CohortStatus = {
  meetings: Meeting[]; // 날짜순
  rows: StatusRow[]; // 이 기수에 한 번이라도 체크한 멤버, 이름순
};

// 출석 현황 (S6). 운영자가 직접 세지 않아도 멤버별 횟수와 완주 여부가 나온다 (지킬 것 2).
export async function getCohortStatus(cohortId: string): Promise<CohortStatus> {
  const meetings = await listMeetingsInCohort(cohortId);
  if (meetings.length === 0) return { meetings, rows: [] };

  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("attendances")
    .select("meeting_id, member_id, members(name)")
    .in(
      "meeting_id",
      meetings.map((m) => m.id),
    );

  if (error) throw new Error(`출석 조회 실패: ${error.message}`);

  const byMember = new Map<string, StatusRow>();
  for (const a of data) {
    const member = a.members as unknown as { name: string } | null;
    if (!member) continue;
    let row = byMember.get(a.member_id);
    if (!row) {
      row = { memberId: a.member_id, name: member.name, attendedMeetingIds: new Set(), count: 0, completed: false };
      byMember.set(a.member_id, row);
    }
    row.attendedMeetingIds.add(a.meeting_id);
  }

  const rows = [...byMember.values()]
    .map((row) => {
      const count = row.attendedMeetingIds.size;
      return { ...row, count, completed: count >= COMPLETION_THRESHOLD };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "ko"));

  return { meetings, rows };
}
