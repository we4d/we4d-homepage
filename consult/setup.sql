-- 홈페이지 상담 신청을 저장하는 표 (Supabase → SQL Editor 에 붙여넣고 Run 한 번)
create table if not exists public.consults (
  id          bigserial primary key,
  created_at  timestamptz not null default now(),
  name        text not null,
  phone       text not null,
  age         text,
  track       text,
  fields      text,
  time_pref   text,
  msg         text
);

alter table public.consults enable row level security;

-- 로그인한 선생님만 목록을 볼 수 있다 (홈페이지 방문자는 못 읽는다)
drop policy if exists "staff read consults" on public.consults;
create policy "staff read consults" on public.consults for select to authenticated using (true);

-- 홈페이지 신청은 이 함수로만 들어온다
create or replace function public.consult_apply(p jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.consults (name, phone, age, track, fields, time_pref, msg)
  values (p->>'name', p->>'phone', p->>'age', p->>'track', p->>'fields', p->>'time', p->>'msg');
$$;

grant execute on function public.consult_apply(jsonb) to anon, authenticated;
