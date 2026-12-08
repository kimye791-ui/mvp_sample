-- S3. 주간 모임 (docs/slices.md)
-- 운영자가 매주 만드는 한 번의 모임. 만들 때의 "지금 기수"(가장 최근 기수)에 들어간다 (D7).
-- starts_at은 한국 시간으로 입력받아 시각(timestamptz)으로 저장한다 (D6).

create table public.meetings (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references public.rooms (id) on delete cascade,
  cohort_id  uuid not null references public.cohorts (id) on delete cascade,
  starts_at  timestamptz not null,  -- 모임 시작 시각. 체크 가능 시간은 30분 전 ~ 그날 23:59(한국 시간)
  created_at timestamptz not null default now()
);

create index meetings_cohort_id_starts_at_idx on public.meetings (cohort_id, starts_at);
create index meetings_room_id_starts_at_idx on public.meetings (room_id, starts_at);

-- 권한: 브라우저(anon, authenticated)는 직접 접근할 수 없다. 서버 전용 비밀 키로만 읽고 쓴다.
alter table public.meetings enable row level security;
revoke all on table public.meetings from anon, authenticated;
