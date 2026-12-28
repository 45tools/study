/* 小学校：漢字。KAN＝[[字,学年,[小学校の読み],[中学校以上の読み],[例文]],…] は tools/build.py が src/kan から作る。日本語だけ。
   問題ID：kw-字（書き）、kr-字-番号（読み）。公開後に変えない（学習記録のキーになる） */
const ELE=(()=>{
const LG=(()=>{ let l=null; try{ l=JSON.parse(localStorage.getItem("s_lang")); }catch(e){} if(!l) l=(navigator.language||"ja").toLowerCase().startsWith("ja")?"ja":"en"; return l; })();
const ES=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const RB=/([一-龥々]+)\(([ぁ-ん]+)\)/g, ruby=s=>ES(s).replace(RB,"<ruby>$1<rt>$2</rt></ruby>"), bare=s=>s.replace(RB,"$1");
const K={}, L=[1,2,3,4,5,6].map(()=>[]);
if(LG==="ja") for(const [c,g,ys,cs,ps] of KAN){ const ph=ps.map((p,i)=>{ const [s,ban]=p.replace(/^\*/,"").split("!"), m=/^(.*?)\[(.+?)\](.*)$/.exec(s); return {a:m[1],y:m[2],b:m[3],on:/[ァ-ヶ]/.test(ys[i]),main:p[0]==="*",ban}; });
  K[c]={c,g,ys,all:[...ys,...cs].map(hira),ph,main:ph.find(p=>p.main)}; L[g-1].push(c); }
const show=(p,x)=>`${ruby(p.a)}<b class="kt">${ES(x)}</b>${ruby(p.b)}`, text=(p,c)=>bare(p.a)+c+bare(p.b);
/* にごる音・つまる音に変わった読みも同じ読みとみなす */
const DK={か:"が",き:"ぎ",く:"ぐ",け:"げ",こ:"ご",さ:"ざ",し:"じ",す:"ず",せ:"ぜ",そ:"ぞ",た:"だ",ち:"ぢ",つ:"づ",て:"で",と:"ど",は:"ば",ひ:"び",ふ:"ぶ",へ:"べ",ほ:"ぼ"}, HP={は:"ぱ",ひ:"ぴ",ふ:"ぷ",へ:"ぺ",ほ:"ぽ"};
const vars=y=>{ const o=[y,(DK[y[0]]||y[0])+y.slice(1),(HP[y[0]]||y[0])+y.slice(1)]; return o.concat(o.filter(x=>x.length>1&&/[つちくき]$/.test(x)).map(x=>x.slice(0,-1)+"っ")); };
const own=(k,w)=>k.all.some(y=>vars(y).some(v=>v===w||v.startsWith(w)));
/* 読みの問題：まちがいの選択肢は「同じ字の別の読み」と「同じ学年の別の字の読み」。訓どうしは両方正しいことがあるので同じ字からは出さない */
function make(o){ const k=K[o.c], P=k.ph[o.i], ws=[], seen=new Set([P.y]); const add=(v,why)=>{ if(!seen.has(v)){ seen.add(v); ws.push({v,why}); } };
  for(const q of shuf(k.ph)){ if(ws.length>=2) break; if(q===P||(!q.on&&!P.on)||q.y===P.ban) continue; add(q.y,`「${q.y}」は「${ES(text(q,k.c))}」のときの読み方です。`); }
  const ok=P.b[0]&&/[ぁ-ん]/.test(P.b[0])&&!P.on?P.b[0]:"", pool=[];
  for(let g=Math.max(1,k.g-1);g<=Math.max(2,k.g);g++) for(const c of L[g-1]) if(c!==k.c) for(const q of K[c].ph) if(q.on===P.on&&!own(k,q.y)&&q.y!==P.ban) pool.push([q,c,(ok&&q.b[0]===ok?0:2)+Math.abs(q.y.length-P.y.length)+Math.random()*2.5]);
  for(const [q,c] of pool.sort((x,y)=>x[2]-y[2])){ if(ws.length>=3) break; add(q.y,`「${q.y}」は「${ES(text(q,c))}」の「${c}」の読み方です。`); }
  return {q:show(P,k.c),ans:P.y,wrongs:ws,exp:yomi(k),tf:v=>`${show(P,k.c)}<br><small>「${k.c}」の読みは</small> ${v}`,kind:"yomi"}; }
const yomi=k=>`「${k.c}」の読み：${k.ys.join("・")}`;

/* 単元：学年ごとに 書き・読み・カルタ。1つのPartは10字くらい */
const units=[], cut=(a,n)=>Array.from({length:n},(_,i)=>a.slice(Math.round(a.length*i/n),Math.round(a.length*(i+1)/n)));
if(LG==="ja") L.forEach((cs,gi)=>{ const g=gi+1, mk=(m,nm,n,x)=>{ const ch=cut(cs,n), id=`ek${g}${m}`, u={id,s:"ekan",lv:"es",g:"ekan",gr:String(g),k:"kan",m,n:{ja:`小${g} ${nm}`},parts:ch.map((_,i)=>i+1),pn:{},it:{},...x}; ch.forEach((a,i)=>{ const p=i+1; u.pn[p]=a.join(""); u.it[p]=m==="w"?a.map(c=>({id:"kw-"+c,k:"kan",m,u:id,p,c})):m==="r"?a.flatMap(c=>K[c].ph.map((_,j)=>({id:`kr-${c}-${j}`,k:"kan",m,u:id,p,c,i:j}))):[]; if(u.pairs) u.pairs[p]=a.map(c=>{ const P=K[c].main; return [`${bare(P.a)}「${P.y}」${bare(P.b)}`,c,""]; }); }); units.push(u); };
  const n=Math.round(cs.length/10); mk("w","漢字の書き",n); mk("r","漢字の読み",n); mk("k","漢字カルタ",Math.round(n/2),{kar:true,pairs:{}}); });
/* まだやっていない問題を先に出す */
const fresh=(a,n)=>shuf(a).map(o=>[o,(REC.it[o.id]||[0])[0]]).sort((x,y)=>x[1]-y[1]).slice(0,n).map(x=>x[0]);
const pick=(u,p)=>{ const a=unitItems(u,p); return u.m==="w"&&p!=null?shuf(a):fresh(a,10); };
const got=a=>a.filter(o=>{ const r=REC.it[o.id]; return r&&r[1]>0&&!r[2]; }).length;

/* ===== 書き取り ===== */
let W=null, KD=null, kp=null; const SELF=()=>store.get("s_self",false);
const AB=(()=>{ let s=""; for(let i=33;i<127;i++) if(!"\"\\<`'".includes(String.fromCharCode(i))) s+=String.fromCharCode(i); return s; })();
function load(){ return kp||(kp=new Promise((ok,ng)=>{ const s=document.createElement("script"); s.src="kanst.js?v="+APP_VER; s.onload=()=>{ const m={}; [...AB].forEach((c,i)=>m[c]=i*109/88); KD={}; for(const c in KST){ const v=KST[c],a=[]; for(let i=0;i<v.length;i+=32) a.push([...v.slice(i,i+32)].map(x=>m[x])); KD[c]=a; } ok(); }; s.onerror=()=>{ kp=null; s.remove(); ng(); }; document.head.append(s); })); }
/* お手本の線をなめらかにする（角は残す） */
function smooth(p){ for(let r=0;r<3;r++) p=p.map((q,i)=>{ const a=p[i-1],b=p[i+1]; if(!a||!b) return q; const d=Math.abs(Math.atan2(q.y-a.y,q.x-a.x)-Math.atan2(b.y-q.y,b.x-q.x)); return Math.min(d,Math.PI*2-d)>.9?q:{x:(a.x+2*q.x+b.x)/4,y:(a.y+2*q.y+b.y)/4}; }); return p; }
const css=n=>getComputedStyle(document.body).getPropertyValue(n).trim();
function askW(q){ const k=K[q.o.c]; const w=W={q,k,S:[],cur:null,pid:null,res:null,anim:0}; const bar=$("#qTbar i"); bar.style.transition="none"; bar.style.transform="scaleX(1)";
  $("#qBody").innerHTML=`<div class="qcard"><div class="qk">${esc(t("qkKaki"))}</div><div class="qm st wd">${show(k.main,k.main.y)}</div></div><div class="wr"><canvas id="kc"></canvas></div><div class="wm" id="kMsg"></div>`;
  const cv=w.cv=$("#kc"); w.cx=cv.getContext("2d"); w.ro=new ResizeObserver(()=>{ if(!cv.isConnected){ w.ro.disconnect(); return; } size(w); }); w.ro.observe(cv);
  const pt=e=>{ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*109,y:(e.clientY-r.top)/r.height*109}; };
  cv.onpointerdown=e=>{ if(w.res||w.pid!==null) return; w.pid=e.pointerId; try{ cv.setPointerCapture(w.pid); }catch(_){} w.S.push(w.cur=[pt(e)]); e.preventDefault(); };
  cv.onpointermove=e=>{ if(e.pointerId!==w.pid) return; for(const x of (e.getCoalescedEvents?.()||[]).concat(e)) w.cur.push(pt(x)); draw(w); };
  cv.onpointerup=cv.onpointercancel=e=>{ if(e.pointerId!==w.pid) return; w.pid=null; let d=0; for(let j=1;j<w.cur.length;j++) d+=Math.hypot(w.cur[j].x-w.cur[j-1].x,w.cur[j].y-w.cur[j-1].y); if(d<2.5) w.S.pop(); w.cur=null; draw(w); dock(w); };
  cv.addEventListener("touchmove",e=>e.preventDefault(),{passive:false}); size(w); dock(w); load().catch(()=>{}); }
function size(w){ const r=w.cv.getBoundingClientRect(), D=w.D=Math.min(3,devicePixelRatio||1), n=Math.round(r.width*D); if(!n) return; if(w.cv.width!==n) w.cv.width=w.cv.height=n; draw(w); }
function line(w,s,c,wd,f=1){ if(!s.length) return; const x=w.cx,k=w.cv.width/109,m=Math.max(1,Math.ceil((s.length-1)*f)); x.strokeStyle=c; x.lineWidth=wd*k; x.lineCap=x.lineJoin="round"; x.beginPath(); x.moveTo(s[0].x*k,s[0].y*k); for(let j=1;j<=m&&j<s.length;j++) x.lineTo(s[j].x*k,s[j].y*k); x.stroke(); }
function draw(w,tm){ const x=w.cx,n=w.cv.width,D=w.D; x.clearRect(0,0,n,n); x.strokeStyle=css("--line"); x.lineWidth=D; x.setLineDash([5*D,5*D]); x.beginPath(); x.moveTo(n/2,0); x.lineTo(n/2,n); x.moveTo(0,n/2); x.lineTo(n,n/2); x.stroke(); x.setLineDash([]);
  if(!w.res){ w.S.forEach(s=>line(w,s,css("--ink"),4)); return; }
  w.S.forEach(s=>line(w,s,css("--h0"),4)); const r=w.res;
  if(!KD){ x.fillStyle=css("--accent"); x.font=`${n*.8}px "Hiragino Mincho ProN",serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(w.k.c,n/2,n/2); return; }
  const bad=new Set([...(r.miss||[]),...(r.bad||[]),...(r.rev||[]),...(r.order||[]).map((j,i)=>j!==i?j:-1)]);
  KD[w.k.c].forEach((s,i)=>{ const f=tm===undefined?1:Math.min(1,Math.max(0,tm-i)); if(f<=0) return; let p=[]; for(let j=0;j<32;j+=2) p.push({x:s[j],y:s[j+1]}); p=smooth(p); line(w,p,bad.has(i)?css("--danger"):css("--accent"),2.6,f); const k=n/109; x.fillStyle=css("--ink"); x.font=`700 ${5.5*k}px sans-serif`; x.textAlign="start"; x.textBaseline="alphabetic"; x.fillText(i+1,Math.max(0,(p[0].x-5)*k),Math.max(5.5*k,(p[0].y-1)*k)); }); }
function model(w){ cancelAnimationFrame(w.anim); if(!KD) return draw(w); const n=KD[w.k.c].length,t0=performance.now(),per=n>12?260:420; const f=now=>{ if(!w.cv.isConnected) return; const x=(now-t0)/per; draw(w,Math.min(n,x)); if(x<n) w.anim=requestAnimationFrame(f); }; w.anim=requestAnimationFrame(f); }
function btns(a){ $("#qDock").innerHTML=a.map(([id,l,c,off])=>`<button class="btn ${c||""}" id="${id}"${off?" disabled":""}>${l}</button>`).join(""); }
function dock(w){ if(w.res||!w.cv.isConnected) return; const off=!w.S.length; $("#kMsg").innerHTML=`<label class="kself"><input type="checkbox" id="kSelf"${SELF()?" checked":""}>いつも自分で○×をつける</label><small>1画ずつ指をはなそう。とめ・はね・はらいは見ていません</small>`; $("#kSelf").onchange=e=>store.set("s_self",e.target.checked);
  btns([["kUn","もどす","",off],["kCl","消す","",off],["kNo","わからない"],["kOk","できた","primary",off]]);
  $("#kUn").onclick=()=>{ w.S.pop(); draw(w); dock(w); }; $("#kCl").onclick=()=>{ w.S=[]; draw(w); dock(w); }; $("#kNo").onclick=()=>done(w,{v:"skip"}); $("#kOk").onclick=()=>done(w); }
const TX={ok:["ok","○ 正しく書けました！"],order:["mid","△ 形は合っています。書き順がちがいます"],dir:["mid","△ 形は合っています。線の向きがちがいます"],count:["ng","× 画の数がちがいます"],other:["ng","× 別の字に見えます"],shape:["ng","× 形がちがいます"],skip:["ng","お手本を見ておぼえよう"],self:["mid","お手本とくらべてね"],"?":["mid","機械では決められませんでした"]};
async function done(w,res){ if(w.res||w.busy) return; w.busy=true; w.pid=null; try{ await load(); }catch(e){ if(!res) res={v:"self"}; } if(W!==w||!Z||Z.q!==w.q) return;
  w.res=res||(SELF()?{v:"self"}:KAKI.judge(w.S,KD[w.k.c],KD,w.k.c)); if(w.res.v==="none") w.res={v:"shape"}; const v=w.res.v, [c,tx]=TX[v], r=w.res; model(w);
  const msg=(h,s)=>$("#kMsg").innerHTML=`<b class="${h}">${s[0]}</b><span>${s[1]}</span>`;
  if(v==="self"||v==="?"){ msg(c,[tx,"お手本とくらべて、自分で○×をつけよう"]); btns([["kRe","お手本"],["kN","× ちがった"],["kY","○ 書けた","primary"]]); $("#kY").onclick=()=>{ commit(w,true); next(w,true); }; $("#kN").onclick=()=>{ commit(w,false,"自分で×"); next(w,false); }; $("#kRe").onclick=()=>model(w); return; }
  const ok=v==="ok"; const sub=ok?yomi(w.k):(v==="count"?`正しくは${r.n}画、書いたのは${r.got}画。`:v==="other"&&r.near?`「${r.near.k}」に近い形です。`:v==="skip"?"":"赤い線がちがうところです。")+"復習に入れました"; msg(c,[tx,esc(sub)]);
  commit(w,ok,{order:"△ 書き順",dir:"△ 線の向き"}[v]||"×"); const last=Z.mode==="inf"?!ok:Z.i>=Z.items.length-1;
  btns([["kRe","お手本"],...(ok||v==="skip"?[]:[["kY","○にする"]]),["qNext",esc(t(last?"seeResult":"next")),"primary"]]); $("#kRe").onclick=()=>model(w); $("#qNext").onclick=()=>next(w,ok);
  const y=$("#kY"); if(y) y.onclick=()=>{ if(w.over) return; w.over=true; w.before?REC.it[w.q.o.id]=w.before:delete REC.it[w.q.o.id]; Z.marks.pop(); Z.miss.pop(); commit(w,true); next(w,true); }; }
function commit(w,ok,note){ const o=w.q.o; w.q.done=true; w.before=REC.it[o.id]?REC.it[o.id].slice():null; ok?sfx.ok():sfx.ng(); REC.mark(o,ok); Z.marks.push(ok?1:0); if(!ok) Z.miss.push({k:"mq",h:show(w.k.main,w.k.main.y),ans:`${w.k.c}（${note}）`}); REC.save(); headQ(); }
function next(w,ok){ if(!Z||Z.q!==w.q) return; if(Z.mode==="inf"?!ok:Z.i>=Z.items.length-1) finish(); else { Z.i++; ask(); } }

/* ===== 単元の画面・総復習 ===== */
function renderUnit(u){ if(u.k==="sou") return renderSou(); document.body.dataset.g="ekan"; const s=unitStat(u), r=u.m==="r", mm=MM(); $("#uBody").classList.toggle("kar",!!u.kar);
  $("#uBody").innerHTML=`<div class="uhead"><p>学年別漢字配当表 小${u.gr}・${L[u.gr-1].length}字</p><p>${u.m==="w"?"指で漢字を書きます。書き順がちがうときは△になり、まちがい復習に入ります。":r?"色のついた漢字の読みを答えます。まちがえると、その読みを使うことばが出ます。":"読み札に合う漢字の札をとります。"}</p></div>
    <div class="urec"><span>${esc(t("acc"))} <b class="num">${s.acc&&s.acc.n>=3?s.acc.p+"%":"—"}</b></span><span>★ <b class="num">${s.st}/${s.of}</b></span><span>∞ ${esc(t("best"))} <b class="num">${REC.inf[u.id]||"—"}</b></span></div>
    ${r?`<div class="mode" id="mMode"><button data-m="mc" class="${mm==="mc"?"on":""}">${esc(t("modeMc"))}</button><button data-m="tf" class="${mm==="tf"?"on":""}">${esc(t("modeTf"))}</button></div>`:""}
    <div class="ubtns"><button class="btn primary" id="uPrac"><i class="ic" data-ic="play"></i>${esc(t("practice"))}</button><button class="btn" id="uInf" style="color:var(--c-inf)"><i class="ic" data-ic="inf"></i>${esc(t("inf"))}</button></div>${r?tlRow():""}
    <div class="grp">${esc(t("pickPart"))}</div><div>${u.parts.map(p=>`<button class="unit" data-p="${p}"><span class="hm${REC.stamped(u,p)?" h4":""}"></span><span class="un"><span class="num">Part ${p}</span><small class="kpn">${u.pn[p]}</small></span><span class="ur">${REC.stamped(u,p)?"★":""}${REC.part[u.id+":"+p]!=null?`<br>${Math.round(REC.part[u.id+":"+p]*100)}%`:""}</span></button>`).join("")}</div>`;
  paintIcons($("#uBody")); $$("#mMode [data-m]").forEach(b=>b.onclick=()=>{ store.set("s_mm",b.dataset.m); renderUnit(u); }); $$("#uBody [data-p]").forEach(b=>b.onclick=()=>playPart(u,+b.dataset.p));
  $("#uPrac").onclick=()=>startQuiz({u,items:pick(u),title:uname(u)}); $("#uInf").onclick=()=>startInf({scope:u.id,items:unitItems(u),title:uname(u)}); }
const SOU={id:"esou",k:"sou",n:{ja:"漢字の総復習"}};
const all=(m,g)=>U[`ek${g}${m}`]?unitItems(U[`ek${g}${m}`]):[];
function renderSou(){ document.body.dataset.g="ekan"; $("#uBody").classList.remove("kar"); const N=Math.min(6,Math.max(1,store.get("s_ks",+EG()))), gs=[1,2,3,4,5,6].slice(0,N), A=m=>gs.flatMap(g=>all(m,g)); const bar=(a,b)=>`<div class="mbar"><i style="width:${b?a/b*100:0}%;background:var(--accent)"></i></div>`;
  const w=A("w"), r=A("r"), gw=got(w), gr=got(r);
  $("#uBody").innerHTML=`<div class="uhead"><p>小学校で習う漢字 1,026字</p><p>まだやっていない字から順に出ます。まちがえた字は「まちがい復習」に入ります。</p></div>
    <div class="grp">どこまで復習する？</div><div class="seg" id="ksSeg">${[1,2,3,4,5,6].map(g=>`<button data-ks="${g}" class="${g===N?"on":""}">${g===1?"小1":"〜小"+g}</button>`).join("")}</div>
    <div class="card" style="margin-top:10px"><div class="ksn">書けた字 <b class="num">${gw}</b> <span class="num">/ ${w.length.toLocaleString()}字</span></div>${bar(gw,w.length)}<div class="ksn">読めた読み <b class="num">${gr}</b> <span class="num">/ ${r.length.toLocaleString()}</span></div>${bar(gr,r.length)}</div>
    <div class="ubtns"><button class="btn primary" id="ksW"><i class="ic" data-ic="play"></i>書き 10問</button><button class="btn primary" id="ksR"><i class="ic" data-ic="play"></i>読み 10問</button></div>
    <div class="ubtns"><button class="btn" id="ksI" style="color:var(--c-inf)"><i class="ic" data-ic="inf"></i>書きと読みをまぜて無限</button></div>
    <div class="grp">学年ごと</div>${gs.map(g=>`<div class="ksr"><b>小${g}</b><span>書き ${got(all("w",g))}/${all("w",g).length}</span><span>読み ${got(all("r",g))}/${all("r",g).length}</span></div>`).join("")}`;
  paintIcons($("#uBody")); $$("#ksSeg [data-ks]").forEach(b=>b.onclick=()=>{ store.set("s_ks",+b.dataset.ks); renderSou(); });
  const go=m=>startQuiz({items:fresh(A(m),10),title:"漢字の総復習",re:()=>go(m)}); $("#ksW").onclick=()=>go("w"); $("#ksR").onclick=()=>go("r"); $("#ksI").onclick=()=>startInf({scope:"mix-ekan-all",items:[...w,...r],title:"漢字の総復習"}); }
const openSou=()=>openUnit(SOU), souRow=()=>{ const w=[1,2,3,4,5,6].flatMap(g=>all("w",g)); return `<div class="trow"><div class="tl">漢字の総復習<small>小1〜小6の1,026字・書けた字 ${got(w)}</small></div><button class="btn primary" id="souGo">ひらく</button></div>`; };
return {units,K,make,askW,renderUnit,pick,openSou,souRow,load,W:()=>W,KD:()=>KD}; })();
