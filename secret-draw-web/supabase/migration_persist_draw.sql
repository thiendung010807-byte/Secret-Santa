-- Chạy trong Supabase SQL Editor sau khi đã cài schema.sql.
-- Cho phép người đã bốc lấy lại đúng kết quả cũ kể cả khi đợt bốc thăm đã đóng.
create or replace function public.claim_draw(p_slug text, p_name text)
returns table(result_name text, already_drawn boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session_id uuid;
  v_status text;
  v_to_name text;
  v_drawn_at timestamptz;
begin
  select id, status into v_session_id, v_status
  from public.draw_sessions
  where slug = p_slug;

  if v_session_id is null then
    raise exception 'Đợt bốc thăm không tồn tại';
  end if;

  select a.to_name, a.drawn_at into v_to_name, v_drawn_at
  from public.draw_assignments a
  where a.session_id = v_session_id and a.from_name = p_name
  for update;

  if v_to_name is null then
    raise exception 'Tên không có trong danh sách';
  end if;

  -- Đã bốc rồi: luôn trả về đúng kết quả cũ, không bốc lại.
  if v_drawn_at is not null then
    return query select v_to_name, true;
    return;
  end if;

  if v_status <> 'open' then
    raise exception 'Đợt bốc thăm đã đóng';
  end if;

  update public.draw_assignments
  set drawn_at = now()
  where session_id = v_session_id and from_name = p_name;

  return query select v_to_name, false;
end;
$$;

revoke all on function public.claim_draw(text,text) from public, anon, authenticated;
grant execute on function public.claim_draw(text,text) to service_role;
