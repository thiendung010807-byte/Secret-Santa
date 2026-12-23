'use client';
import {useEffect,useState} from 'react';
export default function DrawPage({params}:{params:Promise<{slug:string}>}){
  const [slug,setSlug]=useState(''); const [data,setData]=useState<any>(null); const [name,setName]=useState('');
  const [result,setResult]=useState(''); const [already,setAlready]=useState(false); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false); const [restoring,setRestoring]=useState(true);
  useEffect(()=>{params.then(p=>setSlug(p.slug))},[params]);
  async function refresh(){if(!slug)return;const r=await fetch('/api/session/'+slug,{cache:'no-store'});const d=await r.json();if(!r.ok)throw Error(d.error);setData(d);return d;}
  useEffect(()=>{if(!slug)return;let cancelled=false;(async()=>{try{await refresh();if(cancelled)return;const saved=localStorage.getItem('secret-draw:'+slug);if(saved){try{const previous=JSON.parse(saved);if(previous&&typeof previous==='object'&&previous.name){setName(previous.name);if(previous.result){setResult(previous.result);setAlready(true);}}else setName(saved);}catch{setName(saved);}}}catch(e:any){if(!cancelled)setErr(e.message||'Không tải được đợt bốc thăm');}finally{if(!cancelled)setRestoring(false);}})();const timer=setInterval(()=>{refresh().catch(()=>{});},2000);return()=>{cancelled=true;clearInterval(timer)};},[slug]);
  async function draw(){setBusy(true);setErr('');try{const r=await fetch('/api/draw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,name})});const d=await r.json();if(!r.ok)throw Error(d.error);setResult(d.result);setAlready(!!d.alreadyDrawn);localStorage.setItem('secret-draw:'+slug,JSON.stringify({name,result:d.result}));await refresh();}catch(e:any){setErr(e.message||'Không thể bốc thăm');}finally{setBusy(false);}}
  const pct=data?.total?data.drawn/data.total*100:0;
  return <main className="wrap participant"><header><div className="mark">🎁</div><p className="eyebrow">SECRET DRAW</p><h1>{data?.title||'Bốc thăm bí mật'}</h1><p className="sub">Chọn đúng tên của bạn và chờ hiệu lệnh bắt đầu.</p></header><section className="panel">
    <div className="progress"><div className="progress-label"><b>{data?.drawn??0} / {data?.total??'…'} người đã bốc</b><span>{Math.round(pct)}%</span></div><div><i style={{width:`${pct}%`}}/></div><p className="live"><span/> Tiến độ tự cập nhật trực tiếp</p></div>
    {restoring?<p>Đang kiểm tra lượt bốc trước đó…</p>:result?<div className="result"><p className="eyebrow">KẾT QUẢ CỦA BẠN</p><div className="gift">🎉</div><h2>{result}</h2><p>Hãy giữ bí mật kết quả này nhé!</p><p className="hint">Kết quả đã được lưu cố định. Tải lại trang sẽ không làm bạn bốc lại.</p></div>:data?.status==='closed'?<p>Đợt bốc thăm đã đóng.</p>:<>
      <label>Chọn tên của bạn<select value={name} onChange={e=>{setName(e.target.value);if(e.target.value)localStorage.setItem('secret-draw:'+slug,JSON.stringify({name:e.target.value}));else localStorage.removeItem('secret-draw:'+slug);}}><option value="">-- Chọn tên --</option>{data?.members?.map((n:string)=><option key={n} value={n}>{n}</option>)}</select></label>
      {data?.status==='waiting'?<div className="waiting"><div className="waiting-icon">⏳</div><b>Đang chờ quản trị viên bắt đầu</b><p>Bạn có thể chọn tên trước. Nút bốc thăm sẽ xuất hiện khi admin nhấn “Bắt đầu bốc thăm”.</p></div>:<button onClick={draw} disabled={!name||busy}>{busy?'Đang bốc thăm...':'🎲 Bốc thăm ngay'}</button>}
      <p className="hint">Tên đã được người khác chọn sẽ tự động biến mất khỏi danh sách. Mỗi tên chỉ được chọn một lần.</p>
    </>}
  </section>{err&&<p className="error">{err}</p>}<footer>Chỉ người chọn tên và quản trị viên xem được kết quả tương ứng.</footer></main>
}
