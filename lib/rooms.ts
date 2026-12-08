import "server-only";

import { randomBytes, randomInt } from "node:crypto";
import { getServerSupabase } from "./supabase-server";

export const ROOM_NAME_MAX = 50;

export type Room = {
  id: string;
  name: string;
  admin_token: string;
  check_code: string;
};

// 관리 토큰: 추측할 수 없는 긴 무작위 문자열 (32바이트 → 43글자)
function makeAdminToken() {
  return randomBytes(32).toString("base64url");
}

// 체크 코드: 멤버가 받는 짧은 코드. 헷갈리는 글자(0/O, 1/l/I)는 뺐다.
const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
function makeCheckCode() {
  let code = "";
  for (let i = 0; i < 8; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return code;
}

export async function createRoom(name: string): Promise<Room> {
  const supabase = getServerSupabase();

  // 드물게 코드가 겹치면(유일 조건 위반) 새 코드로 다시 시도한다.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase
      .from("rooms")
      .insert({ name, admin_token: makeAdminToken(), check_code: makeCheckCode() })
      .select("id, name, admin_token, check_code")
      .single();

    if (!error) return data;
    if (error.code !== "23505") throw new Error(`모임방 저장 실패: ${error.message}`);
  }
  throw new Error("모임방 저장 실패: 코드를 만들지 못했어요");
}

export async function getRoomByAdminToken(adminToken: string): Promise<Room | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("rooms")
    .select("id, name, admin_token, check_code")
    .eq("admin_token", adminToken)
    .maybeSingle();

  if (error) throw new Error(`모임방 조회 실패: ${error.message}`);
  return data;
}

// 출석 링크용: 체크 코드로 모임방을 찾는다.
// 멤버 화면에 쓰이므로 관리 토큰은 절대 가져오지 않는다 (id와 이름만).
export async function getRoomByCheckCode(
  checkCode: string,
): Promise<{ id: string; name: string } | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("check_code", checkCode)
    .maybeSingle();

  if (error) throw new Error(`모임방 조회 실패: ${error.message}`);
  return data;
}
