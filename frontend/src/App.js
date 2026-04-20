import { useState, useEffect, useRef, useCallback } from 'react';

// ─── API BASE ─────────────────────────────────────────────────────────────────
const API = process.env.REACT_APP_API_URL || '';

const api = {
  get:    (url)       => fetch(`${API}${url}`).then(r => r.json()),
  post:   (url, body) => fetch(`${API}${url}`, { method:'POST',  headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) }).then(r => r.json()),
  put:    (url, body) => fetch(`${API}${url}`, { method:'PUT',   headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) }).then(r => r.json()),
  delete: (url)       => fetch(`${API}${url}`, { method:'DELETE' }).then(r => r.json()),
  upload: (url, formData) => fetch(`${API}${url}`, { method:'POST', body: formData }).then(r => r.json()),
};

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const BADGE_C = { HOT:'#ef4444', FEATURED:'#8b5cf6', RARE:'#3b82f6', NEW:'#10b981', TRENDING:'#f97316', LEGENDARY:'#f59e0b', SOLD:'#6b7280' };
const GC = { freefire:'#ff6b35', bgmi:'#00bfff' };
const GL = { freefire:'Free Fire MAX', bgmi:'BGMI' };
const BADGES = ['','HOT','FEATURED','RARE','NEW','TRENDING','LEGENDARY','SOLD'];
const ADMIN_PW = 'admin123';

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GS = `
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}
@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes glow{0%,100%{box-shadow:0 0 14px #7c3aed44}50%{box-shadow:0 0 30px #7c3aed99}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shimmer{0%{opacity:.4}50%{opacity:.8}100%{opacity:.4}}
.fu{animation:fadeUp .38s ease both}
.si{animation:scaleIn .28s ease both}
.su{animation:slideUp .32s cubic-bezier(.32,1,.23,1) both}
input::placeholder,textarea::placeholder{color:#374151!important}
input:focus,textarea:focus,select:focus{outline:none!important;border-color:#7c3aed88!important}
button{font-family:'Nunito',sans-serif;transition:opacity .18s}
button:hover{opacity:.88}
.hide-scroll{scrollbar-width:none;-ms-overflow-style:none}
.hide-scroll::-webkit-scrollbar{display:none}
::-webkit-scrollbar{width:3px;height:3px}
::-webkit-scrollbar-thumb{background:#7c3aed44;border-radius:3px}
`;

// ─── FORM STYLES ──────────────────────────────────────────────────────────────
const FS = {
  inp: { width:'100%', background:'#0c0c1e', border:'1.5px solid #1e1e38', borderRadius:10, padding:'10px 13px', color:'#e2e8f0', fontSize:13, fontFamily:"'Nunito',sans-serif" },
  sel: { width:'100%', background:'#0c0c1e', border:'1.5px solid #1e1e38', borderRadius:10, padding:'10px 13px', color:'#e2e8f0', fontSize:13, fontFamily:"'Nunito',sans-serif", cursor:'pointer' },
  ta:  { width:'100%', background:'#0c0c1e', border:'1.5px solid #1e1e38', borderRadius:10, padding:'10px 13px', color:'#e2e8f0', fontSize:13, fontFamily:"'Nunito',sans-serif", resize:'vertical', minHeight:80 },
};

// ─── ATOMS ────────────────────────────────────────────────────────────────────
function Lbl({ c }) { return <div style={{ fontSize:10, fontWeight:800, color:'#6b7280', letterSpacing:1.3, marginBottom:5, textTransform:'uppercase' }}>{c}</div>; }
function Field({ label, type='text', value, onChange, placeholder, min, max, step, style={} }) {
  return <div style={{ marginBottom:12 }}><Lbl c={label}/><input type={type} value={value} onChange={onChange} placeholder={placeholder} min={min} max={max} step={step} style={{...FS.inp,...style}}/></div>;
}
function SelField({ label, value, onChange, options }) {
  return <div style={{ marginBottom:12 }}><Lbl c={label}/><select value={value} onChange={onChange} style={FS.sel}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>;
}
function TaField({ label, value, onChange, placeholder, rows=3 }) {
  return <div style={{ marginBottom:12 }}><Lbl c={label}/><textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={FS.ta}/></div>;
}
function Tog({ value, onChange, label }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12, cursor:'pointer' }} onClick={()=>onChange(!value)}>
      <div style={{ width:42, height:24, borderRadius:12, position:'relative', flexShrink:0, background:value?'linear-gradient(90deg,#7c3aed,#a855f7)':'#1a1a30', border:'1.5px solid #ffffff0f', transition:'background .25s' }}>
        <div style={{ position:'absolute', top:3, left:value?20:3, width:16, height:16, borderRadius:'50%', background:'#fff', transition:'left .25s', boxShadow:'0 1px 4px #00000055' }}/>
      </div>
      <span style={{ fontSize:13, color:'#9ca3af', fontWeight:600, userSelect:'none' }}>{label}</span>
    </div>
  );
}
function PBtn({ children, onClick, col='purple', style={}, disabled=false }) {
  const bg = { purple:'linear-gradient(135deg,#7c3aed,#a855f7)', green:'linear-gradient(135deg,#059669,#10b981)', orange:'linear-gradient(135deg,#c2410c,#f97316)', ghost:'#ffffff0a', red:'#ef444420' };
  const tc = { purple:'#fff', green:'#fff', orange:'#fff', ghost:'#9ca3af', red:'#ef4444' };
  const bc = { ghost:'1px solid #ffffff10', red:'1px solid #ef444433' };
  return <button onClick={onClick} disabled={disabled} style={{ background:bg[col], border:bc[col]||'none', borderRadius:12, padding:'11px 20px', color:tc[col], fontWeight:800, fontSize:13, cursor:disabled?'not-allowed':'pointer', opacity:disabled?.5:1, letterSpacing:.2, ...style }}>{children}</button>;
}
function Spinner() { return <div style={{ width:20, height:20, border:'2px solid #ffffff20', borderTop:'2px solid #a855f7', borderRadius:'50%', animation:'spin .7s linear infinite', display:'inline-block', verticalAlign:'middle', marginRight:8 }}/>; }
function GameChip({ game }) { return <span style={{ background:GC[game]+'22', color:GC[game], border:`1px solid ${GC[game]}40`, fontSize:9, fontWeight:800, letterSpacing:.8, padding:'2px 7px', borderRadius:5, textTransform:'uppercase' }}>{GL[game]}</span>; }
function BadgeChip({ badge }) { if(!badge) return null; return <span style={{ background:BADGE_C[badge]||'#374151', color:'#fff', fontSize:9, fontWeight:900, letterSpacing:.8, padding:'2px 7px', borderRadius:5, textTransform:'uppercase' }}>{badge}</span>; }
function StarRow({ rating }) { const r=Math.min(5,Math.round(Number(rating)||0)); return <span style={{ color:'#fbbf24', fontSize:11 }}>{'★'.repeat(r)}{'☆'.repeat(5-r)}<span style={{ color:'#4b5563', marginLeft:3, fontSize:10 }}>{rating}</span></span>; }

// ─── IMAGE/VIDEO UPLOADER ─────────────────────────────────────────────────────
function ImageUploader({ images, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver]   = useState(false);
  const inputRef = useRef();

  const uploadFiles = async (files) => {
    if (!files.length) return;
    setUploading(true);
    const newUrls = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      if (file.size > 10 * 1024 * 1024) { alert(`${file.name} is too large (max 10MB)`); continue; }
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await api.upload('/api/upload/image', fd);
        if (res.success) newUrls.push(res.url);
        else alert(`Upload failed: ${res.error}`);
      } catch(e) { alert('Upload error: ' + e.message); }
    }
    setUploading(false);
    if (newUrls.length) onChange([...images, ...newUrls]);
  };

  const removeImage = async (url, idx) => {
    const filename = url.split('/').pop();
    try { await api.post('/api/upload/delete', { filename, folder:'images' }); } catch {}
    onChange(images.filter((_,i)=>i!==idx));
  };

  return (
    <div style={{ marginBottom:16 }}>
      <Lbl c="Product Images (max 10MB each)"/>
      {/* Drop zone */}
      <div
        onDragOver={e=>{ e.preventDefault(); setDragOver(true); }}
        onDragLeave={()=>setDragOver(false)}
        onDrop={e=>{ e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
        onClick={()=>inputRef.current?.click()}
        style={{
          border:`2px dashed ${dragOver?'#a855f7':'#1e1e38'}`,
          borderRadius:12, padding:'20px 16px', textAlign:'center',
          cursor:'pointer', background:dragOver?'#7c3aed10':'#0c0c1e',
          transition:'all .2s', marginBottom:10
        }}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple style={{ display:'none' }} onChange={e=>uploadFiles(e.target.files)}/>
        {uploading
          ? <div style={{ color:'#a855f7', fontSize:13, fontWeight:700 }}><Spinner/> Uploading...</div>
          : <div>
              <div style={{ fontSize:28, marginBottom:6 }}>📷</div>
              <div style={{ fontSize:12, fontWeight:800, color:'#6b7280' }}>Click or drag & drop images</div>
              <div style={{ fontSize:10, color:'#374151', marginTop:3 }}>PNG, JPG, WEBP · Max 10MB each</div>
            </div>
        }
      </div>

      {/* Preview grid */}
      {images.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
          {images.map((url,i)=>(
            <div key={i} style={{ position:'relative', borderRadius:8, overflow:'hidden', aspectRatio:'1', background:'#0a0a18' }}>
              <img src={url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.target.style.opacity='.3'}/>
              <button onClick={()=>removeImage(url,i)} style={{
                position:'absolute', top:3, right:3, width:20, height:20,
                background:'#ef4444cc', border:'none', borderRadius:'50%',
                color:'#fff', fontSize:11, cursor:'pointer', display:'flex',
                alignItems:'center', justifyContent:'center', fontWeight:900, padding:0
              }}>✕</button>
              {i===0 && <div style={{ position:'absolute', bottom:3, left:3, background:'#7c3aed', color:'#fff', fontSize:8, fontWeight:800, padding:'1px 5px', borderRadius:3 }}>MAIN</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── VIDEO UPLOADER ───────────────────────────────────────────────────────────
function VideoUploader({ videoUrl, telegramVideo, onVideoChange, onTelegramChange }) {
  const [uploading, setUploading] = useState(false);
  const [tab, setTab]             = useState(telegramVideo ? 'telegram' : 'upload');
  const inputRef = useRef();

  const uploadVideo = async (files) => {
    if (!files.length) return;
    const file = files[0];
    if (file.size > 100 * 1024 * 1024) { alert('Video too large (max 100MB)'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.upload('/api/upload/video', fd);
      if (res.success) { onVideoChange(res.url); }
      else alert('Upload failed: ' + res.error);
    } catch(e) { alert('Upload error: ' + e.message); }
    setUploading(false);
  };

  const removeVideo = async () => {
    if (videoUrl) {
      const filename = videoUrl.split('/').pop();
      try { await api.post('/api/upload/delete', { filename, folder:'videos' }); } catch {}
    }
    onVideoChange('');
  };

  return (
    <div style={{ marginBottom:16 }}>
      <Lbl c="Video Proof"/>
      {/* Tab toggle */}
      <div style={{ display:'flex', gap:4, background:'#0c0c1e', borderRadius:10, padding:4, marginBottom:12 }}>
        {[['upload','📁 Upload Video'],['telegram','📱 Telegram Link']].map(([id,lbl])=>(
          <button key={id} onClick={()=>setTab(id)} style={{
            flex:1, background:tab===id?'linear-gradient(135deg,#7c3aed,#a855f7)':'transparent',
            border:'none', borderRadius:8, padding:'7px 0', color:tab===id?'#fff':'#6b7280',
            fontSize:12, fontWeight:800, cursor:'pointer'
          }}>{lbl}</button>
        ))}
      </div>

      {tab === 'upload' && (
        <div>
          {videoUrl ? (
            <div style={{ background:'#0c0c1e', border:'1px solid #1e1e38', borderRadius:12, padding:14, display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ fontSize:28 }}>🎥</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:800, color:'#e2e8f0', marginBottom:3 }}>Video uploaded ✅</div>
                <div style={{ fontSize:10, color:'#4b5563', wordBreak:'break-all' }}>{videoUrl.split('/').pop()}</div>
              </div>
              <button onClick={removeVideo} style={{ background:'#ef444420', border:'1px solid #ef444435', borderRadius:8, padding:'5px 10px', color:'#ef4444', fontSize:11, cursor:'pointer' }}>Remove</button>
            </div>
          ) : (
            <div onClick={()=>inputRef.current?.click()} style={{ border:'2px dashed #1e1e38', borderRadius:12, padding:'20px 16px', textAlign:'center', cursor:'pointer', background:'#0c0c1e' }}>
              <input ref={inputRef} type="file" accept="video/*" style={{ display:'none' }} onChange={e=>uploadVideo(e.target.files)}/>
              {uploading
                ? <div style={{ color:'#a855f7', fontSize:13, fontWeight:700 }}><Spinner/> Uploading video...</div>
                : <div>
                    <div style={{ fontSize:28, marginBottom:6 }}>🎬</div>
                    <div style={{ fontSize:12, fontWeight:800, color:'#6b7280' }}>Click to upload video</div>
                    <div style={{ fontSize:10, color:'#374151', marginTop:3 }}>MP4, MOV, AVI · Max 100MB</div>
                  </div>
              }
            </div>
          )}
        </div>
      )}

      {tab === 'telegram' && (
        <div>
          <input
            value={telegramVideo} onChange={e=>onTelegramChange(e.target.value)}
            placeholder="https://t.me/yourvideo or t.me/c/..."
            style={FS.inp}
          />
          <div style={{ fontSize:10, color:'#374151', marginTop:5 }}>Paste your Telegram video link here</div>
        </div>
      )}
    </div>
  );
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function PCard({ p, onClick, delay=0 }) {
  const [hov, setHov] = useState(false);
  const disc = p.originalPrice > p.price ? Math.round((1-p.price/p.originalPrice)*100) : 0;
  const mainImg = p.images?.[0] || null;

  return (
    <div className="fu" style={{ animationDelay:`${delay}ms`, cursor:'pointer', borderRadius:16, overflow:'hidden',
      background:hov?'#13132a':'#0f0f24',
      border:`1.5px solid ${hov?GC[p.game]+'66':'#ffffff0d'}`,
      transform:hov?'translateY(-3px)':'none',
      transition:'all .22s ease',
      boxShadow:hov?`0 8px 28px ${GC[p.game]}22`:'none'
    }} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={()=>onClick(p)}>
      <div style={{ height:150, overflow:'hidden', background:'#0a0a18', position:'relative' }}>
        {mainImg
          ? <img src={mainImg} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', transform:hov?'scale(1.06)':'scale(1)', transition:'transform .35s' }} onError={e=>e.target.style.display='none'}/>
          : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:40, opacity:.3 }}>🎮</div>
        }
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,#0f0f24ee,transparent 55%)' }}/>
        <div style={{ position:'absolute', top:7, left:7, display:'flex', gap:4 }}><GameChip game={p.game}/></div>
        <div style={{ position:'absolute', top:7, right:7, display:'flex', flexDirection:'column', gap:3, alignItems:'flex-end' }}>
          {p.badge && <BadgeChip badge={p.badge}/>}
          {disc>0 && <span style={{ background:'#059669', color:'#fff', fontSize:9, fontWeight:900, padding:'2px 6px', borderRadius:4 }}>-{disc}%</span>}
        </div>
        {p.featured && <div style={{ position:'absolute', bottom:7, left:7, background:'#fbbf2422', border:'1px solid #fbbf2444', borderRadius:4, padding:'2px 6px', fontSize:8, color:'#fbbf24', fontWeight:800 }}>⭐ FEATURED</div>}
        {p.images?.length > 1 && <div style={{ position:'absolute', bottom:7, right:7, background:'#00000088', borderRadius:4, padding:'2px 6px', fontSize:9, color:'#fff' }}>📷 {p.images.length}</div>}
      </div>
      <div style={{ padding:'10px 12px 12px' }}>
        <div style={{ fontSize:12, fontWeight:800, color:'#e2e8f0', lineHeight:1.35, marginBottom:6 }}>{p.title}</div>
        {p.tags && <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginBottom:8 }}>
          {p.tags.split(',').filter(Boolean).slice(0,3).map(t=>(
            <span key={t} style={{ background:GC[p.game]+'18', color:GC[p.game], fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:4 }}>{t.trim()}</span>
          ))}
        </div>}
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:18, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", lineHeight:1 }}>₹{Number(p.price).toLocaleString()}</div>
            {disc>0 && <div style={{ fontSize:9, color:'#4b5563', textDecoration:'line-through' }}>₹{Number(p.originalPrice).toLocaleString()}</div>}
          </div>
          <span style={{ fontSize:10, color:'#374151' }}>👁 {p.views||0}</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:8, paddingTop:8, borderTop:'1px solid #ffffff08' }}>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:20, height:20, borderRadius:'50%', background:`linear-gradient(135deg,${GC[p.game]},#7c3aed)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:900, color:'#fff' }}>{(p.seller||'?')[0].toUpperCase()}</div>
            <span style={{ fontSize:10, color:'#6b7280', fontWeight:600 }}>{p.seller||'Unknown'}</span>
          </div>
          <StarRow rating={p.sellerRating}/>
        </div>
      </div>
    </div>
  );
}

// ─── DETAIL BOTTOM SHEET ──────────────────────────────────────────────────────
function DetailSheet({ p, onClose }) {
  const [imgIdx, setImgIdx] = useState(0);
  useEffect(()=>{ document.body.style.overflow='hidden'; return()=>{ document.body.style.overflow=''; }; },[]);
  const disc = p.originalPrice>p.price ? Math.round((1-p.price/p.originalPrice)*100) : 0;
  const images = p.images?.length ? p.images : [];
  const videoSrc = p.videoUrl || '';
  const tgLink   = p.telegramVideo || '';

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'#000000bb', backdropFilter:'blur(10px)', zIndex:500, display:'flex', alignItems:'flex-end', justifyContent:'center' }}>
      <div onClick={e=>e.stopPropagation()} className="su" style={{ background:'#0d0d20', borderRadius:'20px 20px 0 0', border:'1px solid #ffffff12', width:'100%', maxWidth:540, maxHeight:'94vh', overflowY:'auto' }}>
        <div style={{ width:36, height:4, background:'#ffffff18', borderRadius:2, margin:'12px auto 0' }}/>

        {/* Image gallery */}
        {images.length > 0 && (
          <div style={{ margin:'12px 16px 0', borderRadius:14, overflow:'hidden', position:'relative', height:220 }}>
            <img src={images[imgIdx]} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.target.style.opacity='.3'}/>
            {images.length > 1 && (
              <>
                <button onClick={()=>setImgIdx(i=>(i-1+images.length)%images.length)} style={{ position:'absolute', left:8, top:'50%', transform:'translateY(-50%)', background:'#000000aa', border:'none', borderRadius:'50%', width:28, height:28, color:'#fff', fontSize:14, cursor:'pointer' }}>‹</button>
                <button onClick={()=>setImgIdx(i=>(i+1)%images.length)} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', background:'#000000aa', border:'none', borderRadius:'50%', width:28, height:28, color:'#fff', fontSize:14, cursor:'pointer' }}>›</button>
                <div style={{ position:'absolute', bottom:8, left:'50%', transform:'translateX(-50%)', display:'flex', gap:5 }}>
                  {images.map((_,i)=><div key={i} onClick={()=>setImgIdx(i)} style={{ width:i===imgIdx?16:6, height:6, borderRadius:3, background:i===imgIdx?'#a855f7':'#ffffff44', cursor:'pointer', transition:'width .2s' }}/>)}
                </div>
              </>
            )}
          </div>
        )}

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="hide-scroll" style={{ display:'flex', gap:7, overflowX:'auto', padding:'10px 16px 0' }}>
            {images.map((url,i)=>(
              <div key={i} onClick={()=>setImgIdx(i)} style={{ width:52, height:40, borderRadius:7, overflow:'hidden', flexShrink:0, border:`2px solid ${i===imgIdx?'#a855f7':'transparent'}`, cursor:'pointer' }}>
                <img src={url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
              </div>
            ))}
          </div>
        )}

        <div style={{ padding:'14px 18px 32px' }}>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:10 }}>
            <GameChip game={p.game}/>
            <span style={{ background:'#ffffff0d', color:'#9ca3af', fontSize:9, fontWeight:800, padding:'2px 7px', borderRadius:4, letterSpacing:.8, textTransform:'uppercase' }}>{p.type==='id'?'Account ID':'Config/File'}</span>
            {p.badge && <BadgeChip badge={p.badge}/>}
            {p.featured && <span style={{ background:'#fbbf2418', color:'#fbbf24', fontSize:9, fontWeight:800, padding:'2px 7px', borderRadius:4 }}>⭐ Featured</span>}
          </div>
          <h2 style={{ fontSize:20, fontWeight:900, color:'#fff', marginBottom:10, lineHeight:1.25 }}>{p.title}</h2>

          {p.type==='id' && <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:7, marginBottom:14 }}>
            {[['Level',p.level||'—'],['Rank',p.rank||'—'],['Skins',p.skins?p.skins+'+':'—'],['Elite',p.elitePass?'✅':'❌']].map(([k,v])=>(
              <div key={k} style={{ background:'#ffffff07', borderRadius:10, padding:'8px 4px', textAlign:'center', border:'1px solid #ffffff0a' }}>
                <div style={{ fontSize:9, color:'#4b5563', marginBottom:2, fontWeight:700 }}>{k}</div>
                <div style={{ fontSize:12, fontWeight:800, color:'#e2e8f0' }}>{v}</div>
              </div>
            ))}
          </div>}
          {p.uid && <div style={{ fontSize:11, color:'#4b5563', marginBottom:10 }}>UID: <span style={{ color:'#6b7280' }}>{p.uid}</span>{p.server&&<span style={{ marginLeft:8 }}>Server: <span style={{ color:'#6b7280' }}>{p.server}</span></span>}</div>}
          {p.description && <p style={{ fontSize:13, color:'#94a3b8', lineHeight:1.75, marginBottom:12 }}>{p.description}</p>}
          {p.tags && <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:14 }}>
            {p.tags.split(',').filter(Boolean).map(t=><span key={t} style={{ background:GC[p.game]+'18', color:GC[p.game], fontSize:10, fontWeight:700, padding:'3px 9px', borderRadius:6 }}>{t.trim()}</span>)}
          </div>}

          {/* Video section */}
          {(videoSrc || tgLink) && (
            <div style={{ background:'#ffffff07', border:'1px solid #ffffff0a', borderRadius:12, padding:'12px 14px', marginBottom:14 }}>
              <div style={{ fontSize:9, color:'#4b5563', fontWeight:800, letterSpacing:1, marginBottom:8 }}>🎥 VIDEO PROOF</div>
              {videoSrc && (
                <video controls style={{ width:'100%', borderRadius:8, marginBottom:tgLink?8:0 }} src={videoSrc}>Your browser does not support video.</video>
              )}
              {tgLink && (
                <a href={tgLink} target="_blank" rel="noreferrer" style={{ display:'block', color:'#3b82f6', fontSize:13, fontWeight:700 }}>📱 Watch on Telegram →</a>
              )}
            </div>
          )}

          {/* Seller */}
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16, background:'#ffffff06', borderRadius:12, padding:'11px 13px', border:'1px solid #ffffff0a' }}>
            <div style={{ width:40, height:40, borderRadius:'50%', background:`linear-gradient(135deg,${GC[p.game]},#7c3aed)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:900, color:'#fff' }}>{(p.seller||'?')[0].toUpperCase()}</div>
            <div><div style={{ fontWeight:800, color:'#e2e8f0', fontSize:14 }}>{p.seller||'Unknown'}</div><StarRow rating={p.sellerRating}/></div>
            <div style={{ marginLeft:'auto' }}><span style={{ background:'#05966918', color:'#10b981', border:'1px solid #05966935', fontSize:9, fontWeight:800, padding:'3px 8px', borderRadius:5 }}>✓ Verified</span></div>
          </div>

          {/* Price + Buy */}
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div>
              <div style={{ fontSize:28, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", lineHeight:1 }}>₹{Number(p.price).toLocaleString()}</div>
              {disc>0 && <div style={{ fontSize:11, color:'#4b5563' }}><span style={{ textDecoration:'line-through' }}>₹{Number(p.originalPrice).toLocaleString()}</span><span style={{ color:'#10b981', marginLeft:5 }}>-{disc}%</span></div>}
            </div>
            <button onClick={onClose} style={{ flex:1, background:`linear-gradient(135deg,${GC[p.game]},#7c3aed)`, border:'none', borderRadius:12, padding:'14px 0', color:'#fff', fontSize:15, fontWeight:900, cursor:'pointer', boxShadow:`0 4px 18px ${GC[p.game]}44` }}>⚡ BUY NOW</button>
            <button style={{ background:'#ffffff0d', border:'1px solid #ffffff10', borderRadius:12, padding:'14px 15px', color:'#9ca3af', fontSize:15, cursor:'pointer' }}>💬</button>
          </div>
          <div style={{ display:'flex', gap:7, flexWrap:'wrap', marginTop:12 }}>
            {['🔒 Escrow','✅ Verified','⚡ Fast'].map(t=><span key={t} style={{ fontSize:10, color:'#374151', background:'#ffffff05', borderRadius:5, padding:'3px 9px' }}>{t}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PRODUCT FORM ───────────────────────────────────────────────────────
const EMPTY = { id:null, game:'freefire', type:'id', title:'', price:'', originalPrice:'', level:'', rank:'', skins:'', elitePass:false, seller:'', sellerRating:'4.5', views:'0', badge:'', images:[], videoUrl:'', telegramVideo:'', tags:'', description:'', status:'active', featured:false, server:'India', uid:'' };

function AdminForm({ init, onSave, onCancel, loading }) {
  const [f, setF] = useState({ ...EMPTY, ...init });
  const up = (k,v) => setF(x=>({...x,[k]:v}));

  const save = () => {
    if (!f.title.trim()) { alert('Title required'); return; }
    if (!f.price)        { alert('Price required'); return; }
    onSave(f);
  };

  return (
    <div>
      {/* Two column grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 22px' }}>
        {/* LEFT */}
        <div>
          <SelField label="Game" value={f.game} onChange={e=>up('game',e.target.value)} options={[['freefire','Free Fire MAX'],['bgmi','BGMI']]}/>
          <SelField label="Type" value={f.type} onChange={e=>up('type',e.target.value)} options={[['id','Account / ID'],['file','Config / File']]}/>
          <Field label="Title *" value={f.title} onChange={e=>up('title',e.target.value)} placeholder="e.g. Heroic FF MAX with Elite Pass"/>
          <Field label="Seller Name" value={f.seller} onChange={e=>up('seller',e.target.value)} placeholder="username"/>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <Field label="Price ₹ *" type="number" value={f.price} onChange={e=>up('price',e.target.value)} placeholder="1499"/>
            <Field label="Original ₹" type="number" value={f.originalPrice} onChange={e=>up('originalPrice',e.target.value)} placeholder="2500"/>
          </div>
          {f.type==='id' && <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <Field label="Level" value={f.level} onChange={e=>up('level',e.target.value)} placeholder="72"/>
              <Field label="Rank" value={f.rank} onChange={e=>up('rank',e.target.value)} placeholder="Diamond III"/>
              <Field label="Skins" value={f.skins} onChange={e=>up('skins',e.target.value)} placeholder="84"/>
              <Field label="UID" value={f.uid} onChange={e=>up('uid',e.target.value)} placeholder="123456789"/>
            </div>
            <Field label="Server" value={f.server} onChange={e=>up('server',e.target.value)} placeholder="India"/>
            <Tog value={f.elitePass} onChange={v=>up('elitePass',v)} label="Has Elite Pass / Royal Pass"/>
          </>}
          <Field label="Tags (comma separated)" value={f.tags} onChange={e=>up('tags',e.target.value)} placeholder="Heroic,Chrono,Elite Pass"/>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <Field label="Seller Rating" type="number" min="0" max="5" step="0.1" value={f.sellerRating} onChange={e=>up('sellerRating',e.target.value)} placeholder="4.8"/>
            <Field label="Views" type="number" value={f.views} onChange={e=>up('views',e.target.value)} placeholder="0"/>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <SelField label="Badge" value={f.badge} onChange={e=>up('badge',e.target.value)} options={BADGES.map(b=>[b,b||'No Badge'])}/>
            <SelField label="Status" value={f.status} onChange={e=>up('status',e.target.value)} options={[['active','Active'],['pending','Pending'],['sold','Sold'],['hidden','Hidden']]}/>
          </div>
          <TaField label="Description" value={f.description} onChange={e=>up('description',e.target.value)} placeholder="Full details — rank, skins, bundles, transfer method..." rows={4}/>
          <Tog value={f.featured} onChange={v=>up('featured',v)} label="Pin to Featured on Homepage"/>
        </div>

        {/* RIGHT — uploads */}
        <div>
          <ImageUploader images={f.images||[]} onChange={imgs=>up('images',imgs)}/>
          <VideoUploader
            videoUrl={f.videoUrl||''}
            telegramVideo={f.telegramVideo||''}
            onVideoChange={v=>up('videoUrl',v)}
            onTelegramChange={v=>up('telegramVideo',v)}
          />
        </div>
      </div>

      <div style={{ display:'flex', gap:10, marginTop:16 }}>
        <PBtn style={{ flex:2, padding:'12px 0' }} onClick={save} disabled={loading}>
          {loading ? <><Spinner/> Saving...</> : (init?.id ? '💾 Save Changes' : '➕ Create Listing')}
        </PBtn>
        <PBtn col="ghost" style={{ flex:1, padding:'12px 0' }} onClick={onCancel} disabled={loading}>Cancel</PBtn>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
function AdminPanel({ onClose }) {
  const [tab,     setTab]     = useState('listings');
  const [products,setProducts]= useState([]);
  const [stats,   setStats]   = useState({});
  const [settings,setSettings]= useState({});
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [loading, setLoading] = useState(true);
  const [q,       setQ]       = useState('');
  const [gf,      setGf]      = useState('all');
  const [sf,      setSf]      = useState('all');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pr, st, se] = await Promise.all([
        api.get('/api/products?status=all'),
        api.get('/api/stats'),
        api.get('/api/settings'),
      ]);
      if (pr.success) setProducts(pr.products);
      if (st.success) setStats(st.stats);
      if (se.success) setSettings(se.settings);
    } catch(e) { alert('Error loading data: ' + e.message); }
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const saveProduct = async (product) => {
    setSaving(true);
    try {
      const data = { ...product, price:Number(product.price)||0, originalPrice:Number(product.originalPrice)||Number(product.price)||0, views:Number(product.views)||0 };
      const res = data.id ? await api.put(`/api/products/${data.id}`, data) : await api.post('/api/products', data);
      if (res.success) {
        await loadAll();
        setEditing(null);
        if (tab==='create') setTab('listings');
      } else alert('Save failed: ' + res.error);
    } catch(e) { alert('Error: ' + e.message); }
    setSaving(false);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    await api.delete(`/api/products/${id}`);
    await loadAll();
  };

  const patchProduct = async (id, patch) => {
    const p = products.find(x=>x.id===id);
    if (!p) return;
    await api.put(`/api/products/${id}`, { ...p, ...patch });
    await loadAll();
  };

  const saveSettings = async () => {
    const res = await api.put('/api/settings', settings);
    if (res.success) alert('✅ Settings saved!');
  };

  const filtered = products.filter(p =>
    (gf==='all'||p.game===gf) &&
    (sf==='all'||p.status===sf) &&
    (!q||p.title.toLowerCase().includes(q.toLowerCase()))
  );

  const sc = { active:'#10b981', sold:'#6b7280', pending:'#fbbf24', hidden:'#374151' };

  return (
    <div style={{ position:'fixed', inset:0, background:'#07070f', zIndex:1000, display:'flex', flexDirection:'column' }}>
      {/* Header */}
      <div style={{ background:'#09091a', borderBottom:'1px solid #1e1e38', padding:'0 16px', height:54, display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
        <div style={{ fontSize:19, fontWeight:900, fontFamily:"'Teko',sans-serif", letterSpacing:2 }}>
          <span style={{ color:'#a855f7' }}>GAME</span><span style={{ color:'#fff' }}>VAULT</span>
          <span style={{ fontSize:10, color:'#f97316', marginLeft:4 }}>ADMIN</span>
        </div>
        <div className="hide-scroll" style={{ display:'flex', gap:5, flex:1, overflowX:'auto' }}>
          {[['listings','📋 Listings'],['create','➕ New'],['settings','⚙️ Settings']].map(([id,lbl])=>(
            <button key={id} onClick={()=>{ setTab(id); setEditing(null); }} style={{ background:tab===id?'#7c3aed20':'transparent', border:tab===id?'1px solid #7c3aed50':'1px solid transparent', borderRadius:8, padding:'5px 12px', color:tab===id?'#a855f7':'#6b7280', fontSize:12, fontWeight:800, cursor:'pointer', whiteSpace:'nowrap' }}>{lbl}</button>
          ))}
        </div>
        <button onClick={onClose} style={{ background:'#ef444420', border:'1px solid #ef444440', borderRadius:8, padding:'5px 14px', color:'#ef4444', fontSize:12, fontWeight:800, cursor:'pointer' }}>✕ Close</button>
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'14px 16px 20px' }}>
        {loading && <div style={{ textAlign:'center', padding:40, color:'#6b7280' }}><Spinner/> Loading...</div>}

        {!loading && <>
          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:8, marginBottom:16 }}>
            {[['Total',stats.total,'#a855f7'],['Active',stats.active,'#10b981'],['Featured',stats.featured,'#fbbf24'],['FF MAX',stats.freefire,'#ff6b35'],['BGMI',stats.bgmi,'#00bfff']].map(([l,v,c])=>(
              <div key={l} style={{ background:'#0c0c1e', border:`1px solid ${c}22`, borderRadius:10, padding:'9px 6px', textAlign:'center' }}>
                <div style={{ fontSize:20, fontWeight:900, color:c, fontFamily:"'Teko',sans-serif" }}>{v||0}</div>
                <div style={{ fontSize:9, color:'#4b5563', letterSpacing:.8, fontWeight:700 }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Inline edit form */}
          {editing && (
            <div style={{ background:'#0c0c1e', border:'1px solid #7c3aed30', borderRadius:14, padding:20, marginBottom:16 }}>
              <div style={{ fontSize:15, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:16 }}>
                {editing.id ? '✏️ EDIT LISTING' : '➕ CREATE LISTING'}
              </div>
              <AdminForm init={editing} onSave={saveProduct} onCancel={()=>setEditing(null)} loading={saving}/>
            </div>
          )}

          {/* LISTINGS TAB */}
          {tab==='listings' && !editing && (
            <div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:14 }}>
                <input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 Search..." style={{ ...FS.inp, flex:1, minWidth:130 }}/>
                <select value={gf} onChange={e=>setGf(e.target.value)} style={{ ...FS.sel, minWidth:110 }}><option value="all">All Games</option><option value="freefire">FF MAX</option><option value="bgmi">BGMI</option></select>
                <select value={sf} onChange={e=>setSf(e.target.value)} style={{ ...FS.sel, minWidth:110 }}><option value="all">All Status</option><option value="active">Active</option><option value="sold">Sold</option><option value="hidden">Hidden</option><option value="pending">Pending</option></select>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))', gap:12 }}>
                {filtered.map(p=>(
                  <div key={p.id} style={{ background:'#0c0c1e', borderRadius:14, overflow:'hidden', border:'1.5px solid #1e1e38', borderLeft:`3px solid ${sc[p.status]||'#374151'}` }}>
                    <div style={{ height:100, background:'#0a0a18', position:'relative', overflow:'hidden' }}>
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>e.target.style.display='none'}/>
                        : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, opacity:.2 }}>🎮</div>
                      }
                      <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,#0c0c1ecc,transparent 50%)' }}/>
                      <div style={{ position:'absolute', top:6, left:6, display:'flex', gap:3 }}><GameChip game={p.game}/></div>
                      {p.badge && <div style={{ position:'absolute', top:6, right:6 }}><BadgeChip badge={p.badge}/></div>}
                      {p.images?.length > 0 && <div style={{ position:'absolute', bottom:5, right:6, background:'#00000077', borderRadius:4, padding:'2px 5px', fontSize:9, color:'#fff' }}>📷 {p.images.length}</div>}
                      {(p.videoUrl||p.telegramVideo) && <div style={{ position:'absolute', bottom:5, left:6, background:'#7c3aed88', borderRadius:4, padding:'2px 5px', fontSize:9, color:'#fff' }}>🎥 Video</div>}
                    </div>
                    <div style={{ padding:'9px 11px 11px' }}>
                      <div style={{ fontSize:12, fontWeight:800, color:'#e2e8f0', lineHeight:1.3, marginBottom:5 }}>{p.title}</div>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                        <span style={{ fontSize:15, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif" }}>₹{Number(p.price).toLocaleString()}</span>
                        {p.originalPrice>p.price && <span style={{ fontSize:9, color:'#374151', textDecoration:'line-through' }}>₹{Number(p.originalPrice).toLocaleString()}</span>}
                        <span style={{ marginLeft:'auto', fontSize:9, color:'#374151' }}>👁 {p.views||0}</span>
                      </div>
                      <div style={{ display:'flex', gap:4, marginBottom:9 }}>
                        {['active','sold','hidden','pending'].map(s=>(
                          <button key={s} onClick={()=>patchProduct(p.id,{status:s})} style={{ background:p.status===s?sc[s]+'25':'#ffffff06', border:`1px solid ${p.status===s?sc[s]+'55':'#1e1e38'}`, borderRadius:5, padding:'2px 7px', cursor:'pointer', color:p.status===s?sc[s]:'#374151', fontSize:9, fontWeight:800 }}>{s}</button>
                        ))}
                      </div>
                      <div style={{ display:'flex', gap:7 }}>
                        <button onClick={()=>setEditing(p)} style={{ flex:1, background:'#3b82f618', border:'1px solid #3b82f635', borderRadius:8, padding:'6px 0', color:'#3b82f6', fontSize:11, fontWeight:800, cursor:'pointer' }}>✏️ Edit</button>
                        <button onClick={()=>patchProduct(p.id,{featured:!p.featured})} style={{ flex:1, background:p.featured?'#fbbf2418':'#ffffff06', border:`1px solid ${p.featured?'#fbbf2435':'#1e1e38'}`, borderRadius:8, padding:'6px 0', color:p.featured?'#fbbf24':'#4b5563', fontSize:11, fontWeight:800, cursor:'pointer' }}>{p.featured?'★ Unfeature':'☆ Feature'}</button>
                        <button onClick={()=>deleteProduct(p.id)} style={{ background:'#ef444418', border:'1px solid #ef444430', borderRadius:8, padding:'6px 10px', color:'#ef4444', fontSize:11, cursor:'pointer' }}>🗑</button>
                      </div>
                    </div>
                  </div>
                ))}
                <div onClick={()=>setEditing({...EMPTY})} style={{ background:'#0c0c1e', border:'2px dashed #7c3aed28', borderRadius:14, minHeight:220, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8 }}>
                  <div style={{ fontSize:32, opacity:.3 }}>➕</div>
                  <div style={{ fontSize:12, fontWeight:800, color:'#7c3aed', opacity:.6 }}>Create New</div>
                </div>
              </div>
            </div>
          )}

          {/* CREATE TAB */}
          {tab==='create' && !editing && (
            <div style={{ background:'#0c0c1e', border:'1px solid #7c3aed28', borderRadius:14, padding:20 }}>
              <div style={{ fontSize:15, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:16 }}>➕ CREATE NEW LISTING</div>
              <AdminForm init={EMPTY} onSave={saveProduct} onCancel={()=>setTab('listings')} loading={saving}/>
            </div>
          )}

          {/* SETTINGS TAB */}
          {tab==='settings' && (
            <div style={{ background:'#0c0c1e', border:'1px solid #1e1e38', borderRadius:14, padding:20, maxWidth:700 }}>
              <div style={{ fontSize:15, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:18 }}>⚙️ SITE SETTINGS</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 22px' }}>
                <div>
                  <Field label="Site Name" value={settings.siteName||''} onChange={e=>setSettings(s=>({...s,siteName:e.target.value}))} placeholder="GameVault Pro"/>
                  <TaField label="Ticker Bar Text" value={settings.ticker||''} onChange={e=>setSettings(s=>({...s,ticker:e.target.value}))} rows={2}/>
                  <Field label="Hero Subtitle" value={settings.heroSubtitle||''} onChange={e=>setSettings(s=>({...s,heroSubtitle:e.target.value}))} placeholder="India's #1 gaming marketplace"/>
                  <Field label="Footer Tagline" value={settings.footerTagline||''} onChange={e=>setSettings(s=>({...s,footerTagline:e.target.value}))} placeholder="Trusted marketplace..."/>
                </div>
                <div>
                  <Field label="Telegram Support" value={settings.telegramSupport||''} onChange={e=>setSettings(s=>({...s,telegramSupport:e.target.value}))} placeholder="https://t.me/yoursupport"/>
                  <Field label="WhatsApp Number" value={settings.whatsapp||''} onChange={e=>setSettings(s=>({...s,whatsapp:e.target.value}))} placeholder="919876543210"/>
                  <Field label="UPI ID" value={settings.upiId||''} onChange={e=>setSettings(s=>({...s,upiId:e.target.value}))} placeholder="yourname@paytm"/>
                  <Field label="USDT Wallet (TRC20)" value={settings.usdtWallet||''} onChange={e=>setSettings(s=>({...s,usdtWallet:e.target.value}))} placeholder="T..."/>
                  <PBtn col="green" onClick={saveSettings} style={{ marginTop:4 }}>💾 Save Settings</PBtn>
                </div>
              </div>
            </div>
          )}
        </>}
      </div>
    </div>
  );
}

// ─── HOME / BROWSE / OTHER PAGES (kept lean) ─────────────────────────────────
function Section({ title, accent, onMore, children }) {
  return (
    <div style={{ marginTop:22 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 18px', marginBottom:12 }}>
        <div style={{ fontSize:15, fontWeight:900, color:'#fff', paddingLeft:10, borderLeft:`3px solid ${accent}` }}>{title}</div>
        {onMore && <button onClick={onMore} style={{ background:'none', border:'none', color:accent, fontSize:12, fontWeight:800, cursor:'pointer' }}>See all →</button>}
      </div>
      {children}
    </div>
  );
}

function HRow({ children }) {
  return <div className="hide-scroll" style={{ display:'flex', gap:12, overflowX:'auto', padding:'4px 18px 6px' }}>{children}</div>;
}

function HomePage({ products, settings, onProduct, onPage }) {
  const active   = products.filter(p=>p.status==='active');
  const featured = active.filter(p=>p.featured);
  const trending = [...active].sort((a,b)=>(b.views||0)-(a.views||0)).slice(0,6);
  const ffIds    = active.filter(p=>p.game==='freefire'&&p.type==='id').slice(0,4);
  const bgIds    = active.filter(p=>p.game==='bgmi'&&p.type==='id').slice(0,4);

  return (
    <div style={{ paddingBottom:4 }}>
      <div style={{ padding:'18px 18px 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:12, color:'#6b7280', fontWeight:600 }}>Welcome back 👋</div>
          <div style={{ fontSize:22, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5 }}>{settings.siteName||'GameVault Pro'}</div>
        </div>
        <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:900, color:'#fff' }}>G</div>
      </div>

      {/* Hero */}
      <div style={{ margin:'16px 18px 0', borderRadius:22, background:'linear-gradient(135deg,#2d1b69 0%,#4c1d95 45%,#1e3a5f 100%)', padding:'22px 20px 20px', position:'relative', overflow:'hidden', border:'1px solid #7c3aed33' }}>
        <div style={{ position:'absolute', top:-40, right:-30, width:180, height:180, borderRadius:'50%', background:'#ffffff07' }}/>
        <div style={{ position:'relative' }}>
          <div style={{ fontSize:10, fontWeight:800, color:'#c4b5fd', letterSpacing:2, marginBottom:6 }}>INDIA'S #1 MARKETPLACE</div>
          <div style={{ fontSize:26, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, lineHeight:1.1, marginBottom:16 }}>
            BUY & SELL<br/><span style={{ color:'#fb923c' }}>FREE FIRE</span> · <span style={{ color:'#38bdf8' }}>BGMI</span>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={()=>onPage('ff')} style={{ background:'linear-gradient(135deg,#ea580c,#f97316)', border:'none', borderRadius:10, padding:'8px 18px', color:'#fff', fontSize:12, fontWeight:900, cursor:'pointer' }}>🔥 FF MAX</button>
            <button onClick={()=>onPage('bgmi')} style={{ background:'linear-gradient(135deg,#0284c7,#0ea5e9)', border:'none', borderRadius:10, padding:'8px 18px', color:'#fff', fontSize:12, fontWeight:900, cursor:'pointer' }}>🎯 BGMI</button>
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16 }}>
            {[['12K+','Sold'],['8.9K','Buyers'],['4.9★','Rating'],['30min','Delivery']].map(([v,l])=>(
              <div key={l} style={{ background:'#ffffff12', borderRadius:10, padding:'6px 10px', textAlign:'center', flex:1 }}>
                <div style={{ fontSize:14, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif" }}>{v}</div>
                <div style={{ fontSize:8, color:'#c4b5fd', fontWeight:700 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick tiles */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, margin:'18px 18px 0' }}>
        {[['🔥','FF IDs','ff','#ff6b35'],['📁','FF Files','fffiles','#f97316'],['🎯','BGMI IDs','bgmi','#00bfff'],['📂','BGMI Files','bgmifiles','#38bdf8']].map(([ic,lb,pg,col])=>(
          <div key={pg} onClick={()=>onPage(pg)} style={{ background:`linear-gradient(135deg,${col}20,${col}0c)`, border:`1px solid ${col}30`, borderRadius:14, padding:'13px 6px', textAlign:'center', cursor:'pointer' }}>
            <div style={{ fontSize:20, marginBottom:4 }}>{ic}</div>
            <div style={{ fontSize:11, fontWeight:800, color:col }}>{lb}</div>
          </div>
        ))}
      </div>

      {featured.length>0 && <Section title="⭐ Featured" accent="#a855f7" onMore={()=>onPage('browse')}><HRow>{featured.map((p,i)=><div key={p.id} style={{ width:192, flexShrink:0 }}><PCard p={p} onClick={onProduct} delay={i*50}/></div>)}</HRow></Section>}
      {ffIds.length>0 && <Section title="🔥 Free Fire MAX IDs" accent="#ff6b35" onMore={()=>onPage('ff')}><HRow>{ffIds.map((p,i)=><div key={p.id} style={{ width:192, flexShrink:0 }}><PCard p={p} onClick={onProduct} delay={i*50}/></div>)}</HRow></Section>}
      {bgIds.length>0 && <Section title="🎯 BGMI IDs" accent="#00bfff" onMore={()=>onPage('bgmi')}><HRow>{bgIds.map((p,i)=><div key={p.id} style={{ width:192, flexShrink:0 }}><PCard p={p} onClick={onProduct} delay={i*50}/></div>)}</HRow></Section>}

      {trending.length>0 && (
        <Section title="🔥 Trending" accent="#f97316" onMore={()=>onPage('browse')}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, padding:'0 18px' }}>
            {trending.slice(0,4).map((p,i)=><PCard key={p.id} p={p} onClick={onProduct} delay={i*50}/>)}
          </div>
        </Section>
      )}

      <div style={{ margin:'22px 18px 0', background:'linear-gradient(135deg,#1e1b4b,#1a2a3a)', borderRadius:18, padding:'18px 16px', border:'1px solid #ffffff08' }}>
        <div style={{ fontSize:14, fontWeight:900, color:'#fff', marginBottom:12 }}>🛡️ Why GameVault?</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {[['🔒','Escrow Protected','Funds held until delivery'],['✅','Admin Verified','All listings reviewed'],['🎥','Video Proof','Telegram proof required'],['⚡','Fast Delivery','30 min avg transfer']].map(([ic,t,d])=>(
            <div key={t} style={{ background:'#ffffff06', borderRadius:12, padding:'12px 10px' }}>
              <div style={{ fontSize:20, marginBottom:5 }}>{ic}</div>
              <div style={{ fontSize:12, fontWeight:800, color:'#e2e8f0', marginBottom:2 }}>{t}</div>
              <div style={{ fontSize:10, color:'#4b5563', lineHeight:1.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BrowsePage({ products, filter, onProduct }) {
  const [q,setQ]=useState(''); const [gf,setGf]=useState('all'); const [tf,setTf]=useState('all');
  const FN = { ff:p=>p.game==='freefire'&&p.type==='id', bgmi:p=>p.game==='bgmi'&&p.type==='id', fffiles:p=>p.game==='freefire'&&p.type==='file', bgmifiles:p=>p.game==='bgmi'&&p.type==='file', browse:()=>true };
  const TITLES = { ff:'🔥 FF MAX IDs', bgmi:'🎯 BGMI IDs', fffiles:'📁 FF Files', bgmifiles:'📂 BGMI Files', browse:'🎮 All Listings' };
  const list = products.filter(p=>p.status==='active').filter(FN[filter]||FN.browse).filter(p=>gf==='all'||p.game===gf).filter(p=>tf==='all'||p.type===tf).filter(p=>!q||p.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div style={{ padding:'18px 18px 12px' }}>
        <div style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:2 }}>{TITLES[filter]||'Browse'}</div>
        <div style={{ fontSize:11, color:'#4b5563' }}>{list.length} listings</div>
      </div>
      <div style={{ padding:'0 18px 14px', display:'flex', flexDirection:'column', gap:8 }}>
        <div style={{ position:'relative' }}>
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#4b5563', pointerEvents:'none' }}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search listings..." style={{ ...FS.inp, paddingLeft:36 }}/>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <select value={gf} onChange={e=>setGf(e.target.value)} style={{ ...FS.sel, flex:1 }}><option value="all">All Games</option><option value="freefire">FF MAX</option><option value="bgmi">BGMI</option></select>
          <select value={tf} onChange={e=>setTf(e.target.value)} style={{ ...FS.sel, flex:1 }}><option value="all">All Types</option><option value="id">IDs</option><option value="file">Files</option></select>
        </div>
      </div>
      {list.length===0
        ? <div style={{ textAlign:'center', padding:'60px 20px', color:'#374151' }}><div style={{ fontSize:44, marginBottom:10 }}>🎮</div><div style={{ fontSize:15, fontWeight:800, color:'#4b5563' }}>No listings found</div></div>
        : <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, padding:'0 18px' }}>{list.map((p,i)=><PCard key={p.id} p={p} onClick={onProduct} delay={i*40}/>)}</div>
      }
      <div style={{ height:12 }}/>
    </div>
  );
}

function BottomNav({ active, onChange }) {
  const TABS = [
    { id:'home',    label:'Home',    icon:(a)=><svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M3 12L12 3l9 9" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 10v9a1 1 0 001 1h4v-4h4v4h4a1 1 0 001-1v-9" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
    { id:'browse',  label:'Browse',  icon:(a)=><svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/><rect x="14" y="3" width="7" height="7" rx="2" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/><rect x="3" y="14" width="7" height="7" rx="2" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/><rect x="14" y="14" width="7" height="7" rx="2" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/></svg> },
    { id:'sell',    label:'Sell',    special:true, icon:()=><svg width="22" height="22" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="#fff" strokeWidth="2.2"/><path d="M12 7v10M7 12h10" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/></svg> },
    { id:'orders',  label:'Orders',  icon:(a)=><svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2" strokeLinecap="round"/><rect x="9" y="3" width="6" height="4" rx="1" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/><path d="M9 12h6M9 16h4" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2" strokeLinecap="round"/></svg> },
    { id:'profile', label:'Profile', icon:(a)=><svg width="22" height="22" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={a?'#a855f7':'#4b5563'} strokeWidth="2.2" strokeLinecap="round"/></svg> },
  ];
  const browseG = ['ff','bgmi','fffiles','bgmifiles','browse'];
  return (
    <div style={{ position:'fixed', bottom:0, left:'50%', transform:'translateX(-50%)', width:'100%', maxWidth:540, background:'#09091acc', backdropFilter:'blur(24px) saturate(180%)', borderTop:'1px solid #ffffff0e', display:'flex', alignItems:'center', padding:'6px 8px 14px', zIndex:200 }}>
      {TABS.map(t=>{
        const isActive = t.id==='sell' ? false : t.id==='browse' ? browseG.includes(active) : active===t.id;
        return (
          <div key={t.id} onClick={()=>onChange(t.id)} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:2, cursor:'pointer', position:'relative', padding:'4px 0' }}>
            {t.special
              ? <div style={{ width:50, height:50, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', marginTop:-26, boxShadow:'0 4px 22px #7c3aed77', border:'3px solid #09091a', animation:'glow 2.5s infinite' }}>{t.icon()}</div>
              : <div style={{ width:40, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', background:isActive?'#a855f715':'transparent', transition:'background .2s' }}>{t.icon(isActive)}</div>
            }
            <span style={{ fontSize:10, fontWeight:800, color:isActive||t.special?'#a855f7':'#4b5563', letterSpacing:.2 }}>{t.label}</span>
            {isActive && !t.special && <div style={{ position:'absolute', bottom:0, width:16, height:2.5, borderRadius:2, background:'#a855f7' }}/>}
          </div>
        );
      })}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({ siteName:'GameVault Pro', ticker:'🔥 Loading...' });
  const [page,     setPage]     = useState('home');
  const [selected, setSelected] = useState(null);
  const [adminOpen,setAdminOpen]= useState(false);
  const [pwPrompt, setPwPrompt] = useState(false);
  const [pwVal,    setPwVal]    = useState('');
  const [loading,  setLoading]  = useState(true);
  const [tickIdx,  setTickIdx]  = useState(0);

  // Load initial data from API
  useEffect(() => {
    const load = async () => {
      try {
        const [pr, se] = await Promise.all([
          api.get('/api/products?status=active'),
          api.get('/api/settings'),
        ]);
        if (pr.success) setProducts(pr.products);
        if (se.success) setSettings(se.settings);
      } catch(e) { console.error('API error:', e); }
      setLoading(false);
    };
    load();
  }, []);

  useEffect(()=>{ const t=setInterval(()=>setTickIdx(i=>(i+1)%Math.max(1,products.length)),4000); return()=>clearInterval(t); },[products.length]);

  const browseG = ['ff','bgmi','fffiles','bgmifiles','browse'];
  const navActive = browseG.includes(page) ? 'browse' : page;

  const handleNav = (id) => setPage(id==='browse' ? 'browse' : id);
  const openAdmin = () => setPwPrompt(true);

  const ticker = products.length > 0
    ? `🔥 ${products[tickIdx%products.length]?.title} · ₹${Number(products[tickIdx%products.length]?.price||0).toLocaleString()}  ·  ${settings.ticker||''}`
    : settings.ticker || '🔥 GameVault Pro';

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#07070f', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <style>{GS}</style>
      <div style={{ width:48, height:48, border:'3px solid #1e1e38', borderTop:'3px solid #a855f7', borderRadius:'50%', animation:'spin .8s linear infinite' }}/>
      <div style={{ fontSize:14, color:'#6b7280', fontWeight:700 }}>Loading GameVault...</div>
    </div>
  );

  return (
    <div style={{ background:'#07070f', minHeight:'100vh', maxWidth:540, margin:'0 auto', position:'relative', color:'#e2e8f0', fontFamily:"'Nunito',sans-serif" }}>
      <style>{GS}</style>

      {/* Ticker */}
      <div style={{ background:'linear-gradient(90deg,#4c1d95,#5b21b6,#1d4ed8)', padding:'5px 0', fontSize:10, fontWeight:800, color:'#c4b5fd', letterSpacing:.7, overflow:'hidden', textAlign:'center', whiteSpace:'nowrap' }}>
        {ticker}&nbsp;&nbsp;&nbsp;&nbsp;{ticker}
      </div>

      {/* Top bar */}
      <div style={{ background:'#09091a', borderBottom:'1px solid #1e1e38', padding:'0 16px', height:54, display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
        <div style={{ fontSize:21, fontWeight:900, fontFamily:"'Teko',sans-serif", letterSpacing:2, cursor:'pointer' }} onClick={()=>setPage('home')}>
          <span style={{ color:'#a855f7' }}>GAME</span><span style={{ color:'#fff' }}>VAULT</span><span style={{ fontSize:10, color:'#f97316', marginLeft:4, letterSpacing:1 }}>PRO</span>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <button onClick={()=>setPage('browse')} style={{ background:'#ffffff0a', border:'1px solid #1e1e38', borderRadius:9, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#6b7280' }}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
          <div onClick={openAdmin} style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:900, color:'#fff', cursor:'pointer' }}>G</div>
        </div>
      </div>

      {/* Pages */}
      <div style={{ paddingBottom:78 }}>
        {page==='home'    && <HomePage products={products} settings={settings} onProduct={setSelected} onPage={setPage}/>}
        {browseG.includes(page) && <BrowsePage products={products} filter={page} onProduct={setSelected}/>}
        {page==='sell'    && <SellPage/>}
        {page==='orders'  && <OrdersPage/>}
        {page==='profile' && <ProfilePage onAdminOpen={openAdmin}/>}
      </div>

      <BottomNav active={navActive} onChange={handleNav}/>

      {selected  && <DetailSheet p={selected} onClose={()=>setSelected(null)}/>}
      {adminOpen && <AdminPanel onClose={()=>{ setAdminOpen(false); api.get('/api/products?status=active').then(r=>{ if(r.success) setProducts(r.products); }); }}/>}

      {pwPrompt && (
        <div onClick={()=>setPwPrompt(false)} style={{ position:'fixed', inset:0, background:'#000000bb', backdropFilter:'blur(12px)', zIndex:900, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div onClick={e=>e.stopPropagation()} className="si" style={{ background:'#0d0d22', border:'1px solid #7c3aed40', borderRadius:20, padding:28, maxWidth:320, width:'100%' }}>
            <div style={{ textAlign:'center', marginBottom:20 }}>
              <div style={{ fontSize:44, marginBottom:8 }}>🔐</div>
              <div style={{ fontSize:19, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:2 }}>ADMIN ACCESS</div>
            </div>
            <Field label="Password" type="password" value={pwVal} onChange={e=>setPwVal(e.target.value)} placeholder="Enter admin password"/>
            <div style={{ fontSize:10, color:'#374151', textAlign:'center', marginBottom:14 }}>Default: <span style={{ color:'#6b7280' }}>admin123</span></div>
            <div style={{ display:'flex', gap:10 }}>
              <PBtn style={{ flex:2 }} onClick={()=>{ if(pwVal===ADMIN_PW){setAdminOpen(true);setPwPrompt(false);setPwVal('');}else alert('Wrong password'); }}>Enter Admin</PBtn>
              <PBtn col="ghost" style={{ flex:1 }} onClick={()=>{ setPwPrompt(false); setPwVal(''); }}>Cancel</PBtn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SellPage() {
  const [step,setStep]=useState(1); const [f,setF]=useState({game:'freefire',type:'id',title:'',price:'',desc:'',tg:''});
  const up=(k,v)=>setF(x=>({...x,[k]:v}));
  return (
    <div style={{ padding:'18px 18px 20px' }}>
      <div style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:4 }}>📤 Sell Your ID</div>
      <div style={{ fontSize:12, color:'#6b7280', marginBottom:20 }}>Admin reviewed within 24h · Escrow protected</div>
      <div style={{ display:'flex', gap:5, marginBottom:18 }}>{[1,2,3].map(s=><div key={s} style={{ flex:1, height:4, borderRadius:2, background:step>=s?'linear-gradient(90deg,#7c3aed,#a855f7)':'#1a1a30', transition:'background .3s' }}/>)}</div>
      {step===1&&<div className="fu">
        <Lbl c="Select Game"/>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
          {[['freefire','🔥 Free Fire MAX','#ff6b35'],['bgmi','🎯 BGMI','#00bfff']].map(([val,lbl,col])=>(
            <div key={val} onClick={()=>up('game',val)} style={{ background:f.game===val?col+'20':'#0f0f22', border:`2px solid ${f.game===val?col:'#1e1e38'}`, borderRadius:14, padding:'16px 12px', cursor:'pointer', textAlign:'center', color:f.game===val?col:'#6b7280', fontWeight:900, fontSize:13 }}>{lbl}</div>
          ))}
        </div>
        <Lbl c="Type"/>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:24 }}>
          {[['id','🆔 Account ID','#a855f7'],['file','📁 Config/File','#10b981']].map(([val,lbl,col])=>(
            <div key={val} onClick={()=>up('type',val)} style={{ background:f.type===val?col+'20':'#0f0f22', border:`2px solid ${f.type===val?col:'#1e1e38'}`, borderRadius:14, padding:'16px 12px', cursor:'pointer', textAlign:'center', color:f.type===val?col:'#6b7280', fontWeight:900, fontSize:13 }}>{lbl}</div>
          ))}
        </div>
        <PBtn onClick={()=>setStep(2)} style={{ width:'100%', padding:'13px 0' }}>Next →</PBtn>
      </div>}
      {step===2&&<div className="fu">
        <Field label="Title *" value={f.title} onChange={e=>up('title',e.target.value)} placeholder="e.g. Heroic FF MAX with Elite Pass"/>
        <Field label="Price (₹) *" type="number" value={f.price} onChange={e=>up('price',e.target.value)} placeholder="1999"/>
        <TaField label="Description" value={f.desc} onChange={e=>up('desc',e.target.value)} placeholder="Rank, skins, level, bundles, server..." rows={4}/>
        <div style={{ border:'2px dashed #1e1e38', borderRadius:12, padding:'20px 16px', textAlign:'center', color:'#374151', fontSize:13, marginBottom:16, cursor:'pointer' }}>📷 Upload Screenshots</div>
        <div style={{ display:'flex', gap:10 }}><PBtn col="ghost" style={{ flex:1 }} onClick={()=>setStep(1)}>← Back</PBtn><PBtn style={{ flex:2 }} onClick={()=>setStep(3)}>Next →</PBtn></div>
      </div>}
      {step===3&&<div className="fu">
        <Field label="Telegram Video Link" value={f.tg} onChange={e=>up('tg',e.target.value)} placeholder="https://t.me/..."/>
        <div style={{ background:'#7c3aed12', border:'1px solid #7c3aed28', borderRadius:12, padding:'12px 14px', marginBottom:20 }}>
          <div style={{ fontSize:10, color:'#a855f7', fontWeight:800, marginBottom:3 }}>🔒 ESCROW PROTECTION</div>
          <div style={{ fontSize:11, color:'#6b7280', lineHeight:1.6 }}>Payment held until buyer confirms delivery.</div>
        </div>
        <div style={{ display:'flex', gap:10 }}><PBtn col="ghost" style={{ flex:1 }} onClick={()=>setStep(2)}>← Back</PBtn><PBtn col="green" style={{ flex:2 }} onClick={()=>setStep(1)}>✅ Submit</PBtn></div>
      </div>}
    </div>
  );
}

function OrdersPage() {
  return <div style={{ padding:'18px 18px 20px' }}><div style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Teko',sans-serif", letterSpacing:1.5, marginBottom:4 }}>📋 My Orders</div><div style={{ textAlign:'center', padding:'60px 20px' }}><div style={{ fontSize:52 }}>🛒</div><div style={{ fontSize:15, fontWeight:800, color:'#4b5563', marginTop:12 }}>No orders yet</div></div></div>;
}

function ProfilePage({ onAdminOpen }) {
  return (
    <div style={{ padding:'18px 18px 20px' }}>
      <div style={{ background:'linear-gradient(135deg,#2d1b69,#1e3a5f)', borderRadius:20, padding:'24px 20px', textAlign:'center', marginBottom:18, border:'1px solid #ffffff0a' }}>
        <div style={{ width:68, height:68, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:900, color:'#fff', margin:'0 auto 10px' }}>G</div>
        <div style={{ fontSize:18, fontWeight:900, color:'#fff' }}>Guest User</div>
        <div style={{ fontSize:12, color:'#9ca3af', marginBottom:16 }}>guest@gamevault.in</div>
        <PBtn style={{ padding:'9px 24px' }}>Edit Profile</PBtn>
      </div>
      {[['🛒','My Orders','View purchase history'],['📤','My Listings','Manage your listings'],['💬','Support','Contact on Telegram'],['⭐','Reviews','Your ratings']].map(([ic,t,d])=>(
        <div key={t} style={{ display:'flex', alignItems:'center', gap:14, background:'#0f0f22', border:'1px solid #1e1e38', borderRadius:14, padding:'14px 16px', marginBottom:10, cursor:'pointer' }}>
          <div style={{ fontSize:22 }}>{ic}</div>
          <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:800, color:'#e2e8f0' }}>{t}</div><div style={{ fontSize:11, color:'#4b5563' }}>{d}</div></div>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" stroke="#374151" strokeWidth="2" strokeLinecap="round"/></svg>
        </div>
      ))}
      <div onClick={onAdminOpen} style={{ display:'flex', alignItems:'center', gap:14, background:'#7c3aed12', border:'1px solid #7c3aed28', borderRadius:14, padding:'14px 16px', cursor:'pointer', marginTop:4 }}>
        <div style={{ fontSize:22 }}>⚙️</div>
        <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:800, color:'#a855f7' }}>Admin Panel</div><div style={{ fontSize:11, color:'#6b7280' }}>Manage all listings & settings</div></div>
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round"/></svg>
      </div>
    </div>
  );
}
