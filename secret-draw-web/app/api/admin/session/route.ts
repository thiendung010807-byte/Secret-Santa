import { NextResponse } from 'next/server';
import { db, isAdmin } from '@/lib/supabase';
function slugify(s:string) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'boc-tham'; }
function derangement(names:string[]) {
  if (names.length < 2) throw new Error('Cần ít nhất 2 thành viên');
  // Shuffle until no one receives themselves. This is suitable for ordinary group sizes.
  for (let attempt=0; attempt<10000; attempt++) {
    const targets=[...names];
    for(let i=targets.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[targets[i],targets[j]]=[targets[j],targets[i]];}
    if(names.every((n,i)=>n!==targets[i])) return targets;
  }
  throw new Error('Không tạo được lượt ghép, vui lòng thử lại');
}
export async function POST(req:Request) {
  if(!isAdmin(req)) return NextResponse.json({error:'Mật khẩu quản trị không đúng'}, {status:401});
  try {
    const {title, members} = await req.json();
    const names=[...new Set((members as string[]).map(x=>String(x).trim()).filter(Boolean))];
    if(names.length<2) return NextResponse.json({error:'Nhập ít nhất 2 tên khác nhau'}, {status:400});
    if(names.length !== (members as string[]).filter(x=>String(x).trim()).length) return NextResponse.json({error:'Danh sách có tên trùng. Hãy kiểm tra lại.'},{status:400});
    const supabase=db(); const base=slugify(title||'boc-tham'); const slug=`${base}-${Math.random().toString(36).slice(2,7)}`;
    const {data:session,error:se}=await supabase.from('draw_sessions').insert({slug,title:title||'Bốc thăm bí mật',status:'waiting'}).select().single();
    if(se||!session) throw se||new Error('Không tạo được đợt');
    const {data: inserted,error:me}=await supabase.from('draw_members').insert(names.map(name=>({session_id:session.id,name}))).select('name');
    if(me) throw me;
    const targets=derangement(names);
    const {error:ae}=await supabase.from('draw_assignments').insert(names.map((from_name,i)=>({session_id:session.id,from_name,to_name:targets[i]})));
    if(ae) throw ae;
    return NextResponse.json({slug,url:`${new URL(req.url).origin}/s/${slug}`,total:inserted?.length||names.length,status:'waiting'});
  } catch(e:any) { return NextResponse.json({error:e.message||'Lỗi máy chủ'}, {status:500}); }
}
export async function GET(req:Request) {
  if(!isAdmin(req)) return NextResponse.json({error:'Mật khẩu quản trị không đúng'}, {status:401});
  const {searchParams}=new URL(req.url); const slug=searchParams.get('slug');
  if(!slug) return NextResponse.json({error:'Thiếu mã đợt'}, {status:400});
  try {
    const supabase=db(); const {data:s}=await supabase.from('draw_sessions').select('id,title,status').eq('slug',slug).single();
    if(!s) return NextResponse.json({error:'Không tìm thấy đợt'}, {status:404});
    const {data,error}=await supabase.from('draw_assignments').select('from_name,to_name,drawn_at').eq('session_id',s.id).order('from_name');
    if(error) throw error;
    return NextResponse.json({session:s,results:data});
  } catch(e:any) { return NextResponse.json({error:e.message||'Lỗi máy chủ'}, {status:500}); }
}
