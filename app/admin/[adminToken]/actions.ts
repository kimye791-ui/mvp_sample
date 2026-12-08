"use server";

import { refresh } from "next/cache";
import { getRoomByAdminToken } from "@/lib/rooms";
import { createCohort, COHORT_NAME_MAX } from "@/lib/cohorts";

export type FormState = { message: string };

// 기수 만들기 (S2). 관리 토큰이 맞는 운영자만 만들 수 있다 (D1).
// 서버 함수는 화면을 거치지 않고도 불릴 수 있으므로, 여기서 매번 토큰을 확인한다.
export async function createCohortAction(
  adminToken: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const room = await getRoomByAdminToken(adminToken);
  if (!room) return { message: "없는 관리 링크예요" };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { message: "기수 이름을 적어 주세요" };
  if (name.length > COHORT_NAME_MAX) {
    return { message: `기수 이름은 ${COHORT_NAME_MAX}자 안으로 적어 주세요` };
  }

  try {
    await createCohort(room.id, name);
  } catch (e) {
    console.error(e);
    return { message: "기수를 만들지 못했어요. 잠시 뒤 다시 시도해 주세요" };
  }

  refresh();
  return { message: "" };
}
