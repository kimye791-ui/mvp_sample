import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { getRoomByCheckCode } from "@/lib/rooms";
import { findNextMeeting, findOpenMeeting } from "@/lib/meetings";
import { getMemberInRoom, hasAttended, memberCookieName } from "@/lib/attendance";
import { formatMeetingDate, formatMonthDay } from "@/lib/kst-time";
import { CheckInForm } from "./check-in-form";
import { RememberedCheckIn } from "./remembered-check-in";

// 출석 링크가 검색엔진에 남지 않게 한다.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// S4. 출석 체크 — 체크 코드를 아는 누구나 열 수 있다. 앱 설치·로그인 없음 (지킬 것 3).
// 다른 멤버의 이름·출석은 이 화면에 보여 주지 않는다.
export default function CheckInPage({ params }: PageProps<"/c/[checkCode]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <CheckIn params={params} />
      </Suspense>
    </main>
  );
}

async function CheckIn({ params }: { params: PageProps<"/c/[checkCode]">["params"] }) {
  const { checkCode } = await params;
  const room = await getRoomByCheckCode(checkCode);

  if (!room) {
    return <p className="text-lg">없는 출석 링크예요</p>;
  }

  // 현재 시각은 요청이 들어온 순간의 값을 써야 한다 (미리 만들어 두지 않음).
  await connection();
  const now = new Date();
  const openMeeting = await findOpenMeeting(room.id, now);

  if (!openMeeting) {
    const next = await findNextMeeting(room.id, now);
    return (
      <>
        <h1 className="text-xl font-bold">{room.name}</h1>
        <p className="text-lg">지금은 체크 시간이 아니에요</p>
        <p className="text-sm text-zinc-500">
          {next ? `다음 모임: ${formatMeetingDate(new Date(next.starts_at))}` : "예정된 모임이 없어요"}
        </p>
      </>
    );
  }

  // S9. 이 브라우저가 기억하는 멤버 (쿠키). 이 모임방 멤버가 아니거나 지워졌으면 처음 온 사람으로 본다.
  const rememberedId = (await cookies()).get(memberCookieName(room.id))?.value;
  const member = rememberedId ? await getMemberInRoom(rememberedId, room.id) : null;
  const startsAt = new Date(openMeeting.starts_at);
  const day = formatMonthDay(startsAt);

  return (
    <>
      <h1 className="text-xl font-bold">{room.name}</h1>
      <p>
        <span className="font-semibold">{formatMeetingDate(startsAt)}</span> 모임 출석 체크
      </p>
      {!member ? (
        <CheckInForm checkCode={checkCode} />
      ) : (await hasAttended(openMeeting.id, member.id)) ? (
        <p className="text-lg">이미 체크했어요 ({day})</p>
      ) : (
        <RememberedCheckIn checkCode={checkCode} name={member.name} day={day} />
      )}
    </>
  );
}
