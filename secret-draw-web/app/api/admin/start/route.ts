import { NextResponse } from 'next/server';
import { db, isAdmin } from '@/lib/supabase';
export async function POST(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Mật khẩu quản trị không đúng' }, { status: 401 });
  try {
    const { slug } = await req.json();
    if (!slug) return NextResponse.json({ error: 'Thiếu mã đợt bốc thăm' }, { status: 400 });
    const supabase = db();
    const { data: session, error: se } = await supabase.from('draw_sessions').select('id,status').eq('slug', slug).single();
    if (se || !session) return NextResponse.json({ error: 'Không tìm thấy đợt bốc thăm' }, { status: 404 });
    if (session.status === 'open') return NextResponse.json({ ok: true, status: 'open' });
    if (session.status === 'closed') return NextResponse.json({ error: 'Đợt bốc thăm đã đóng' }, { status: 409 });
    const { error } = await supabase.from('draw_sessions').update({ status: 'open' }).eq('id', session.id).eq('status', 'waiting');
    if (error) throw error;
    return NextResponse.json({ ok: true, status: 'open' });
  } catch (e: any) { return NextResponse.json({ error: e.message || 'Không thể bắt đầu bốc thăm' }, { status: 500 }); }
}
