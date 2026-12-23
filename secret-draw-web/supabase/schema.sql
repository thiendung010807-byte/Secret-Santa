create extension if not exists pgcrypto;

create table if not exists public.draw_sessions (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null default 'Bốc thăm bí mật',
  status text not null default 'waiting' check (status in ('waiting','open','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.draw_members (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.draw_sessions(id) on delete cascade,
  name text not null,
  unique(session_id, name)
);

create table if not exists public.draw_assignments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.draw_sessions(id) on delete cascade,
  from_name text not null,
  to_name text not null,
  drawn_at timestamptz,
  unique(session_id, from_name),
  unique(session_id, to_name),
  check (from_name <> to_name)
);

alter table public.draw_sessions enable row level security;
alter table public.draw_members enable row level security;
alter table public.draw_assignments enable row level security;

-- Không cấp quyền đọc trực tiếp bảng cho anon/authenticated.
revoke all on public.draw_sessions, public.draw_members, public.draw_assignments from anon, authenticated;

-- API server dùng service role để tạo đợt và xem bảng tổng.
-- RPC này chỉ trả kết quả của tên được gửi lên. Vì xác nhận chỉ bằng tên,
-- người khác vẫn có thể giả mạo tên; muốn chống triệt để cần PIN/tài khoản.
create or replace function public.claim_draw(p_slug text, p_name text)
returns table(result_name text, already_drawn boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session_id uuid;
  v_to_name text;
  v_drawn_at timestamptz;
begin
  select id into v_session_id from draw_sessions where slug = p_slug and status = 'open';
  if v_session_id is null then raise exception 'Đợt bốc thăm không tồn tại hoặc đã đóng'; end if;

  select a.to_name, a.drawn_at into v_to_name, v_drawn_at
  from draw_assignments a
  where a.session_id = v_session_id and a.from_name = p_name
  for update;

  if v_to_name is null then raise exception 'Tên không có trong danh sách'; end if;

  if v_drawn_at is null then
    update draw_assignments set drawn_at = now()
    where session_id = v_session_id and from_name = p_name;
    return query select v_to_name, false;
  else
    return query select v_to_name, true;
  end if;
end;
$$;
revoke all on function public.claim_draw(text,text) from public;
grant execute on function public.claim_draw(text,text) to anon, authenticated;
