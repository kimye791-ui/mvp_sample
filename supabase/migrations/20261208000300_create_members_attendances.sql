-- S4. 멤버와 출석 (docs/slices.md)
-- 멤버는 기수가 아니라 모임방에 속한다 (D2). 이름만 저장한다 (D11).
-- 같은 모임방 안에서 이름은 겹치지 않는다 (D5).

create table public.members (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references public.rooms (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 30),
  created_at timestamptz not null default now(),
  unique (room_id, name)
);

-- 출석: 누가 어느 모임에 왔나. 같은 모임에 같은 멤버는 한 번만 저장된다.
create table public.attendances (
  id         uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings (id) on delete cascade,
  member_id  uuid not null references public.members (id) on delete cascade,
  created_by text not null check (created_by in ('member', 'admin')),  -- 멤버가 직접 체크 / 운영자가 고침(S7)
  created_at timestamptz not null default now(),
  unique (meeting_id, member_id)
);

create index attendances_member_id_idx on public.attendances (member_id);

-- 권한: 브라우저(anon, authenticated)는 직접 접근할 수 없다. 서버 전용 비밀 키로만 읽고 쓴다.
alter table public.members enable row level security;
revoke all on table public.members from anon, authenticated;

alter table public.attendances enable row level security;
revoke all on table public.attendances from anon, authenticated;
