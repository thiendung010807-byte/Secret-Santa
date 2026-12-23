-- Chạy một lần trong Supabase SQL Editor.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'draw_sessions_status_check' AND conrelid = 'public.draw_sessions'::regclass) THEN
    ALTER TABLE public.draw_sessions DROP CONSTRAINT draw_sessions_status_check;
  END IF;
END $$;
ALTER TABLE public.draw_sessions ADD CONSTRAINT draw_sessions_status_check CHECK (status IN ('waiting', 'open', 'closed'));
ALTER TABLE public.draw_sessions ALTER COLUMN status SET DEFAULT 'waiting';
-- Các đợt cũ giữ nguyên trạng thái; đợt mới sẽ chờ admin bắt đầu.
