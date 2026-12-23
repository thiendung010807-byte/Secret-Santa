'use client';
import {useEffect,useState} from 'react';
export default function DrawPage({params}:{params:Promise<{slug:string}>}){
  const [slug,setSlug]=useState(''); const [data,setData]=useState<any>(null); const [name,setName]=useState('');
  const [result,setResult]=useState(''); const [already,setAlready]=useState(false); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false); const [restoring,setRestoring]=useState(true);
  useEffect(()=>{params.then(p=>setSlug(p.slug))},[params]);
  useEffect(()=>{
    if(!slug)return;
    let cancelled=false;
    (async()=>{
      try {
        const r=await fetch('/api/session/'+slug,{cache:'no-store'}); const d=await r.json();
        if(!r.ok) throw Error(d.error);
        if(cancelled)return; setData(d);
        const saved=localStorage.getItem('secret-draw:'+slug);
        if(saved){
          try {
            const previous=JSON.parse(saved);
            if(previous && typeof previous==='object' && previous.name){
              setName(previous.name);
              if(previous.result){setResult(previous.result);setAlready(true);}
            } else { setName(saved); }
          } catch { setName(saved); }
        }
      } catch(e:any){if(!cancelled)setErr(e.message||'Không tải được đợt bốc thăm');}
      finally{if(!cancelled)setRestoring(false);}
    })();
    return ()=>{cancelled=true};
  },[slug]);
  async function draw(){
    setBusy(true);setErr('');
    try{
      const r=await fetch('/api/draw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,name})});
      const d=await r.json();if(!r.ok)throw Error(d.error);
      setResult(d.result);setAlready(!!d.alreadyDrawn);localStorage.setItem('secret-draw:'+slug,JSON.stringify({name,result:d.result}));
      // Làm mới danh sách để tên vừa bốc biến mất với mọi lượt truy cập tiếp theo.
      const sr=await fetch('/api/session/'+slug,{cache:'no-store'});const sd=await sr.json();if(sr.ok)setData(sd);
    }catch(e:any){setErr(e.message||'Không thể bốc thăm');}
    finally{setBusy(false);}
  }
  return <main className="wrap participant"><header><div className="mark">🎁</div><p className="eyebrow">SECRET DRAW</p><h1>{data?.title||'Bốc thăm bí mật'}</h1><p className="sub">Chọn đúng tên của bạn, sau đó mở kết quả bí mật.</p></header><section className="panel">
    <div className="progress"><span>{data?.drawn??0} / {data?.total??'…'} người đã bốc</span><div><i style={{width:`${data?.total?data.drawn/data.total*100:0}%`}}/></div></div>
    {restoring?<p>Đang kiểm tra lượt bốc trước đó…</p>:result?<div className="result"><p className="eyebrow">KẾT QUẢ CỦA BẠN</p><div className="gift">🎉</div><h2>{result}</h2><p>Hãy giữ bí mật kết quả này nhé!</p><p className="hint">Kết quả đã được lưu. Bạn có tải lại trang cũng không bị bốc lại.</p></div>:data?.status==='closed'?<p>Đợt bốc thăm đã đóng.</p>:<>
      <label>Chọn tên của bạn<select value={name} onChange={e=>{setName(e.target.value);if(e.target.value)localStorage.setItem('secret-draw:'+slug,JSON.stringify({name:e.target.value}));else localStorage.removeItem('secret-draw:'+slug);}}><option value="">-- Chọn tên --</option>{data?.members?.map((n:string)=><option key={n} value={n}>{n}</option>)}</select></label>
      <button onClick={draw} disabled={!name||busy}>{busy?'Đang bốc thăm...':'🎲 Bốc thăm ngay'}</button><p className="hint">Tên đã bốc sẽ tự động bị ẩn khỏi danh sách. Mỗi tên chỉ được bốc một lần. Hãy chắc chắn bạn chọn đúng tên của mình.</p>
    </>}
  </section>{err&&<p className="error">{err}</p>}<footer>Chỉ người chọn tên và quản trị viên xem được kết quả tương ứng.</footer></main>
}
