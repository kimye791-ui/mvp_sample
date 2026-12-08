-- S2. 기수 (docs/slices.md)
-- 완주를 판정하는 기간. 한 모임방에 여러 기수가 있고, 가장 최근에 만든 기수가 "지금 기수"다 (D7).

create table public.cohorts (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references public.rooms (id) on delete cascade,  -- 모임방이 지워지면 기수도 지워진다
  name       text not null check (char_length(btrim(name)) between 1 and 50),
  created_at timestamptz not null default now()
);

create index cohorts_room_id_created_at_idx on public.cohorts (room_id, created_at desc);

-- 권한: 브라우저(anon, authenticated)는 직접 접근할 수 없다. 서버 전용 비밀 키로만 읽고 쓴다.
alter table public.cohorts enable row level security;
revoke all on table public.cohorts from anon, authenticated;
