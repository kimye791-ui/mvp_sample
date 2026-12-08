"use server";

import { redirect } from "next/navigation";
import { createRoom, ROOM_NAME_MAX } from "@/lib/rooms";

export type CreateRoomState = { message: string };

// 모임방 만들기 (S1). 로그인이 없으므로 누구나 만들 수 있다 (D1).
export async function createRoomAction(
  _prevState: CreateRoomState,
  formData: FormData,
): Promise<CreateRoomState> {
  const name = String(formData.get("name") ?? "").trim();

  if (!name) return { message: "이름을 적어 주세요" };
  if (name.length > ROOM_NAME_MAX) {
    return { message: `이름은 ${ROOM_NAME_MAX}자 안으로 적어 주세요` };
  }

  let adminToken: string;
  try {
    const room = await createRoom(name);
    adminToken = room.admin_token;
  } catch (e) {
    console.error(e);
    return { message: "모임방을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요" };
  }

  redirect(`/admin/${adminToken}`);
}
