import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getRoomByAdminToken } from "@/lib/rooms";
import { listCohorts } from "@/lib/cohorts";
import { COMPLETION_THRESHOLD, getCohortStatus } from "@/lib/status";
import { formatMeetingDate } from "@/lib/kst-time";

export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = PageProps<"/admin/[adminToken]/status">;

// S6. 출석 현황 — 관리 토큰이 맞는 운영자만 볼 수 있다 (D1).
// 주소의 토큰과 ?cohort= 값은 요청 때 정해지므로 Suspense 안에서 읽는다.
export default function StatusPage({ params, searchParams }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Status params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Status({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { adminToken } = await params;
  const room = await getRoomByAdminToken(adminToken);
  if (!room) return <p className="text-lg">없는 관리 링크예요</p>;

  const homeHref = `/admin/${room.admin_token}`;
  const cohorts = await listCohorts(room.id);

  // 기수 고르기: 기본은 지금 기수(가장 최근). 이 모임방의 기수가 아닌 값은 무시한다.
  const requested = (await searchParams).cohort;
  const selected = cohorts.find((c) => c.id === requested) ?? cohorts[0];
  const status = selected ? await getCohortStatus(selected.id) : null;

  return (
    <>
      <div className="flex flex-col gap-1">
        <Link href={homeHref} className="text-sm text-zinc-500 underline">
          ← 관리 홈
        </Link>
        <h1 className="text-xl font-bold">{room.name} · 출석 현황</h1>
      </div>

      {cohorts.length > 0 && (
        <nav aria-label="기수 고르기" className="flex flex-wrap gap-2 text-sm">
          {cohorts.map((c, i) => (
            <Link
              key={c.id}
              href={`${homeHref}/status?cohort=${c.id}`}
              aria-current={c.id === selected?.id ? "page" : undefined}
              className={`rounded border px-3 py-1 ${
                c.id === selected?.id ? "border-black bg-black text-white" : "border-zinc-300"
              }`}
            >
              {c.name}
              {i === 0 && " (지금 기수)"}
            </Link>
          ))}
        </nav>
      )}

      {!status || status.meetings.length === 0 ? (
        <p className="text-zinc-500">아직 모임이 없어요</p>
      ) : status.rows.length === 0 ? (
        <p className="text-zinc-500">아직 체크한 사람이 없어요</p>
      ) : (
        <div className="overflow-x-auto">
          <table data-testid="status-table" className="border-collapse text-sm">
            <thead>
              <tr>
                <th className="border border-zinc-300 px-3 py-2 text-left">이름</th>
                {status.meetings.map((m) => (
                  <th key={m.id} className="border border-zinc-300 px-3 py-2 whitespace-nowrap">
                    {formatMeetingDate(new Date(m.starts_at))}
                  </th>
                ))}
                <th className="border border-zinc-300 px-3 py-2">출석</th>
              </tr>
            </thead>
            <tbody>
              {status.rows.map((row) => (
                <tr key={row.memberId}>
                  <td className="border border-zinc-300 px-3 py-2 whitespace-nowrap">{row.name}</td>
                  {status.meetings.map((m) => (
                    <td key={m.id} className="border border-zinc-300 px-3 py-2 text-center">
                      {row.attendedMeetingIds.has(m.id) ? "○" : ""}
                    </td>
                  ))}
                  <td className="border border-zinc-300 px-3 py-2 whitespace-nowrap">
                    출석 {row.count} / {COMPLETION_THRESHOLD}
                    {row.completed && <span className="font-bold"> · 완주</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
