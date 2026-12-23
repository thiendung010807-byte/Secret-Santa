import { createClient } from '@supabase/supabase-js';
export function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Thiếu cấu hình Supabase trên máy chủ');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export function isAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const provided = req.headers.get('x-admin-password');
  return !!expected && !!provided && provided === expected;
}
