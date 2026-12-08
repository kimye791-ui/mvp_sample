import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { getRoomByAdminToken } from "@/lib/rooms";
import { listCohorts } from "@/lib/cohorts";
import { listMeetingsInCohort } from "@/lib/meetings";
import { formatCheckWindow, formatMeetingDate } from "@/lib/kst-time";
import { CohortForm } from "./cohort-form";
import { MeetingForm } from "./meeting-form";

// 관리 링크가 검색엔진에 남지 않게 한다.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// S1. 관리 홈 — 관리 토큰을 아는 운영자만 볼 수 있다 (D1).
// 주소의 토큰(params)은 요청 때 정해지는 값이라 Suspense 안에서 읽는다.
export default function AdminPage({ params }: PageProps<"/admin/[adminToken]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <AdminHome params={params} />
      </Suspense>
    </main>
  );
}

async function AdminHome({ params }: { params: PageProps<"/admin/[adminToken]">["params"] }) {
  const { adminToken } = await params;
  const room = await getRoomByAdminToken(adminToken);

  if (!room) {
    return <p className="text-lg">없는 관리 링크예요</p>;
  }

  const cohorts = await listCohorts(room.id);
  const currentCohort = cohorts[0];
  const meetings = currentCohort ? await listMeetingsInCohort(currentCohort.id) : [];

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;

  const adminUrl = `${origin}/admin/${room.admin_token}`;
  const checkUrl = `${origin}/c/${room.check_code}`;

  return (
    <>
      <h1 className="text-xl font-bold">{room.name}</h1>

      {/* S6. 출석 현황으로 가는 링크 */}
      <Link
        href={`/admin/${room.admin_token}/status`}
        className="self-start rounded bg-black px-4 py-2 text-white"
      >
        출석 현황 보기
      </Link>

      <section className="flex flex-col gap-1">
        <h2 className="font-semibold">관리 링크</h2>
        <p className="text-sm text-zinc-500">
          운영진끼리만 나눠 가지세요. 이 링크를 아는 사람은 누구나 출석을 고칠 수 있어요.
        </p>
        <code data-testid="admin-url" className="break-all rounded bg-zinc-100 p-2 text-sm text-black">
          {adminUrl}
        </code>
      </section>

      <section className="flex flex-col gap-1">
        <h2 className="font-semibold">출석 링크</h2>
        <p className="text-sm text-zinc-500">멤버에게 공지할 때 이 링크를 함께 알려 주세요.</p>
        <code data-testid="check-url" className="break-all rounded bg-zinc-100 p-2 text-sm text-black">
          {checkUrl}
        </code>
      </section>

      {/* S2. 기수 — 최근에 만든 기수가 맨 위, "지금 기수" (D7) */}
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">기수</h2>
        {cohorts.length === 0 ? (
          <p className="text-sm text-zinc-500">아직 기수가 없어요</p>
        ) : (
          <ul data-testid="cohort-list" className="flex flex-col gap-1">
            {cohorts.map((cohort, i) => (
              <li key={cohort.id} className="rounded border border-zinc-200 px-3 py-2">
                {cohort.name}
                {i === 0 && <span className="ml-1 font-semibold">(지금 기수)</span>}
              </li>
            ))}
          </ul>
        )}
        <CohortForm adminToken={room.admin_token} />
      </section>

      {/* S3. 모임 — 지금 기수의 모임만 날짜순으로 보여 준다 (D6, D7) */}
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">
          모임{currentCohort && <span className="font-normal"> · {currentCohort.name}</span>}
        </h2>
        {!currentCohort ? (
          <p className="text-sm text-zinc-500">먼저 기수를 만들어 주세요</p>
        ) : (
          <>
            {meetings.length === 0 ? (
              <p className="text-sm text-zinc-500">아직 모임이 없어요</p>
            ) : (
              <ul data-testid="meeting-list" className="flex flex-col gap-1">
                {meetings.map((meeting) => {
                  const startsAt = new Date(meeting.starts_at);
                  return (
                    <li key={meeting.id} className="rounded border border-zinc-200 px-3 py-2">
                      {formatMeetingDate(startsAt)} · {formatCheckWindow(startsAt)}
                    </li>
                  );
                })}
              </ul>
            )}
            <MeetingForm adminToken={room.admin_token} />
          </>
        )}
      </section>
    </>
  );
}
