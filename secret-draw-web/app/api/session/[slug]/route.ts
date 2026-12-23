import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: Promise<{slug:string}> }) {
  try {
    const {slug} = await params; const supabase = db();
    const {data: session, error} = await supabase.from('draw_sessions').select('id,title,status').eq('slug',slug).single();
    if (error || !session) return NextResponse.json({error:'Không tìm thấy đợt bốc thăm'}, {status:404});
    const [{data: members, error: me}, {data: assignments, error: ae}] = await Promise.all([
      supabase.from('draw_members').select('name').eq('session_id',session.id).order('name'),
      supabase.from('draw_assignments').select('from_name,drawn_at').eq('session_id',session.id)
    ]);
    if (me || ae) throw new Error('Không tải được danh sách');
    return NextResponse.json({title:session.title,status:session.status,members:members?.map(x=>x.name)||[],drawn:assignments?.filter(x=>x.drawn_at).length||0,total:assignments?.length||0});
  } catch(e:any) { return NextResponse.json({error:e.message||'Lỗi máy chủ'}, {status:500}); }
}
