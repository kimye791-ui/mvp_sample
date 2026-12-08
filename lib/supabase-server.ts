import "server-only";

import { createClient } from "@supabase/supabase-js";

// 서버 전용 Supabase 연결.
// 비밀 키(SUPABASE_SECRET_KEY)는 .env.local / Vercel 환경 변수에서만 읽는다.
// NEXT_PUBLIC_ 이 붙지 않아서 브라우저로 보내지지 않는다.
export function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Supabase 설정이 없어요. .env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY를 넣어 주세요.",
    );
  }

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
