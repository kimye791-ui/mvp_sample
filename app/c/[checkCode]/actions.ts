"use server";

import { cookies } from "next/headers";
import { getRoomByCheckCode } from "@/lib/rooms";
import { findOpenMeeting } from "@/lib/meetings";
import {
  checkInExistingMember,
  checkInNewMember,
  getMemberInRoom,
  memberCookieName,
  MEMBER_NAME_MAX,
} from "@/lib/attendance";
import { formatMonthDay } from "@/lib/kst-time";

export type CheckInState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "done"; name: string; day: string }
  | { status: "already"; day: string };

const MEMBER_COOKIE_MAX_AGE = 400 * 24 * 60 * 60; // 400일 (브라우저가 허용하는 최대)

// 처음 온 멤버의 출석 체크 (S4).
// 서버 함수는 화면을 거치지 않고도 불릴 수 있으므로, 체크 가능 시간을 여기서 다시 확인한다 (D6).
export async function checkInAction(
  checkCode: string,
  _prevState: CheckInState,
  formData: FormData,
): Promise<CheckInState> {
  const room = await getRoomByCheckCode(checkCode);
  if (!room) return { status: "error", message: "없는 출석 링크예요" };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { status: "error", message: "이름을 적어 주세요" };
  if (name.length > MEMBER_NAME_MAX) {
    return { status: "error", message: `이름은 ${MEMBER_NAME_MAX}자 안으로 적어 주세요` };
  }

  try {
    const meeting = await findOpenMeeting(room.id, new Date());
    if (!meeting) return { status: "error", message: "지금은 체크 시간이 아니에요" };

    const result = await checkInNewMember(room.id, meeting.id, name);
    if (!result.ok) {
      return {
        status: "error",
        message: "이미 있는 이름이에요. 다른 분과 구별되게 적어 주세요(예: 김민지B)",
      };
    }

    (await cookies()).set(memberCookieName(room.id), result.memberId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: MEMBER_COOKIE_MAX_AGE,
    });

    return { status: "done", name, day: formatMonthDay(new Date(meeting.starts_at)) };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "체크하지 못했어요. 잠시 뒤 다시 시도해 주세요" };
  }
}

// 기억된 멤버의 출석 체크 (S9): 이름 입력 없이 버튼 한 번 (지킬 것 1).
// 쿠키의 멤버가 이 모임방 멤버인지, 지금 체크 시간인지 서버에서 다시 확인한다.
export async function checkInRememberedAction(checkCode: string): Promise<CheckInState> {
  const room = await getRoomByCheckCode(checkCode);
  if (!room) return { status: "error", message: "없는 출석 링크예요" };

  const memberId = (await cookies()).get(memberCookieName(room.id))?.value;

  try {
    const member = memberId ? await getMemberInRoom(memberId, room.id) : null;
    if (!member) return { status: "error", message: "기억된 이름이 없어요. 새로고침해 주세요" };

    const meeting = await findOpenMeeting(room.id, new Date());
    if (!meeting) return { status: "error", message: "지금은 체크 시간이 아니에요" };

    const day = formatMonthDay(new Date(meeting.starts_at));
    const result = await checkInExistingMember(meeting.id, member.id);
    return result === "saved"
      ? { status: "done", name: member.name, day }
      : { status: "already", day };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "체크하지 못했어요. 잠시 뒤 다시 시도해 주세요" };
  }
}
