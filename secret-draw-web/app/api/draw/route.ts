import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const {slug,name} = await req.json();
    if (!slug || !name) return NextResponse.json({error:'Vui lòng chọn tên'}, {status:400});
    const {data,error} = await db().rpc('claim_draw',{p_slug:slug,p_name:name});
    if (error) return NextResponse.json({error:error.message}, {status:400});
    return NextResponse.json({result:data?.[0]?.result_name,alreadyDrawn:data?.[0]?.already_drawn});
  } catch(e:any) { return NextResponse.json({error:e.message||'Lỗi máy chủ'}, {status:500}); }
}
