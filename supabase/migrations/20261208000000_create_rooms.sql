-- S1. 모임방 (docs/slices.md)
-- 운영자가 만드는 모임방. 관리 토큰(운영자용 비밀 링크)과 체크 코드(멤버용 출석 링크)를 가진다.

create table public.rooms (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 50),
  admin_token text not null unique,  -- 관리 링크에 들어가는 긴 무작위 문자열 (D1)
  check_code  text not null unique,  -- 출석 링크에 들어가는 짧은 코드 (D3)
  created_at  timestamptz not null default now()
);

-- 권한: 브라우저(anon, authenticated)는 이 표에 직접 접근할 수 없다.
-- RLS를 켜고 허용 규칙(policy)을 하나도 만들지 않으면, 서버 전용 비밀 키로만 읽고 쓸 수 있다.
alter table public.rooms enable row level security;
revoke all on table public.rooms from anon, authenticated;
