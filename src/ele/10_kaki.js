/* 書き取りの判定。端末の中だけで動く（通信しない）。
   KAKI.judge(書いた線[[{x,y}…]…], お手本[[x,y,x,y,…16点]…], {字:お手本}) → {v, why, …}
   v: "ok"＝合っている  "order"＝形は合うが筆順ちがい  "dir"＝形は合うが線の向きが逆  "count"＝画数ちがい  "other"＝別の字に近い  "shape"＝形がちがう  "?"＝機械では決められない（自分で○×） */
const KAKI=(()=>{ const N=16, dist=Math.hypot;
  function even(p){ const L=[0]; for(let i=1;i<p.length;i++) L.push(L[i-1]+dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])); const T=L[L.length-1],o=[]; let j=0;
    for(let k=0;k<N;k++){ const t=T*k/(N-1); while(j<p.length-2&&L[j+1]<t) j++; const q=p[j+1]||p[j],s=(L[j+1]??0)-L[j],f=s>0?(t-L[j])/s:0; o.push([p[j][0]+(q[0]-p[j][0])*f,p[j][1]+(q[1]-p[j][1])*f]); } return o; }
  const tpl=t=>t.map(s=>{ const o=[]; for(let i=0;i<s.length;i+=2) o.push([s[i],s[i+1]]); return o; });
  const box=S=>{ let a=1e9,b=1e9,c=-1e9,d=-1e9; for(const s of S) for(const [x,y] of s){ a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y); } return {x:(a+c)/2,y:(b+d)/2,w:c-a,h:d-b}; };
  /* 大きさと位置をお手本にそろえる。縦横の比は少しだけ直す（細長い字をまる くしすぎない） */
  function fit(U,T){ const u=box(U),t=box(T),big=Math.max(u.w,u.h)||1; let sx=t.w/Math.max(u.w,big*.15), sy=t.h/Math.max(u.h,big*.15); const g=t.w>t.h*3?sx:t.h>t.w*3?sy:Math.sqrt(sx*sy); const cl=v=>Math.min(g*1.3,Math.max(g/1.3,v)); sx=cl(sx); sy=cl(sy);
    return U.map(s=>s.map(([x,y])=>[(x-u.x)*sx+t.x,(y-u.y)*sy+t.y])); }
  /* 1画どうしの差：場所の差＋形の差（中心を合わせたあとの差） */
  function cost(a,b,rev){ let s=0,dx=0,dy=0; for(let i=0;i<N;i++){ const p=a[rev?N-1-i:i],q=b[i]; s+=dist(p[0]-q[0],p[1]-q[1]); dx+=p[0]-q[0]; dy+=p[1]-q[1]; } dx/=N; dy/=N; let r=0; for(let i=0;i<N;i++){ const p=a[rev?N-1-i:i],q=b[i]; r+=dist(p[0]-q[0]-dx,p[1]-q[1]-dy); } return (s*.6+r*.7)/N; }
  /* いちばん合う画の組み合わせ（ハンガリアン法） */
  function match(C){ const n=C.length,m=C[0].length,u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),w=Array(m+1).fill(0);
    for(let i=1;i<=n;i++){ p[0]=i; let j0=0; const mn=Array(m+1).fill(1e9),us=Array(m+1).fill(false); do{ us[j0]=true; const i0=p[j0]; let d=1e9,j1=0; for(let j=1;j<=m;j++) if(!us[j]){ const c=C[i0-1][j-1]-u[i0]-v[j]; if(c<mn[j]){ mn[j]=c; w[j]=j0; } if(mn[j]<d){ d=mn[j]; j1=j; } } for(let j=0;j<=m;j++) if(us[j]){ u[p[j]]+=d; v[j]-=d; } else mn[j]-=d; j0=j1; }while(p[j0]!==0); do{ const j1=w[j0]; p[j0]=p[j1]; j0=j1; }while(j0); }
    const r=Array(n).fill(-1); for(let j=1;j<=m;j++) if(p[j]) r[p[j]-1]=j-1; return r; }
  /* ちがいの出る画だけを、形を主に・場所は半分の重みで比べる */
  const half=s=>{ const x=s.reduce((t,p)=>t+p[0],0)/N,y=s.reduce((t,p)=>t+p[1],0)/N; return s.map(p=>[p[0]-x*.5,p[1]-y*.5]); };
  const LIM={ok:9,okMax:19,ng:17,ngMax:42};
  function seq(U,T){ const F=fit(U,T),c=F.map((s,i)=>cost(s,T[i])); return {F,c,avg:c.reduce((a,b)=>a+b,0)/c.length,max:Math.max(...c)}; }
  function judge(raw,t,pool={},self=""){ const U=raw.filter(s=>s.length).map(s=>even(s.map(p=>Array.isArray(p)?p:[p.x,p.y]))),T=tpl(t),n=T.length; if(!U.length) return {v:"none"};
    if(U.length!==n){ const F=fit(U,T),fl=U.length>n,C=(fl?T:F).map(a=>(fl?F:T).map(b=>Math.min(cost(a,b),cost(a,b,true)))),m=match(C); return {v:"count",n,got:U.length,miss:fl?[]:[...T.keys()].filter(i=>!m.includes(i)),extra:fl?[...U.keys()].filter(i=>!m.includes(i)):[]}; }
    const S=seq(U,T), C=S.F.map(a=>T.map(b=>Math.min(cost(a,b),cost(a,b,true)))), m=match(C), mc=m.map((j,i)=>C[i][j]), mavg=mc.reduce((a,b)=>a+b,0)/n, mmax=Math.max(...mc);
    const base={avg:S.avg,max:S.max,mavg,mmax,n};
    /* 同じ画数の似た字のほうに近くないか：お手本→似た字 の線の上で、書いた字がどこにあるか（0＝お手本、1＝似た字） */
    let near=null; for(const k in pool){ if(k===self||pool[k].length!==n) continue; const O=tpl(pool[k]),F=S.F; const o=seq(U,O); if(o.avg>S.avg*1.6) continue; const OO=fit(O,T),D=T.map((x,i)=>cost(OO[i],x)),dm=Math.max(...D); let a=0,b=0; T.forEach((x,i)=>{ if(D[i]<dm*.5) return; const A=half(x),B=half(OO[i]),Y=half(F[i]); for(let j=0;j<N;j++) for(const z of [0,1]){ const d=B[j][z]-A[j][z]; a+=(Y[j][z]-A[j][z])*d; b+=d*d; } }); const q=b?a/b:0; if(!near||q>near.q) near={k,q,avg:o.avg}; }
    base.near=near;
    if(mavg>LIM.ng||mmax>LIM.ngMax) return {v:near&&near.avg<LIM.ok&&near.q>.65?"other":"shape",...base,bad:mc.map((c,i)=>c>LIM.okMax?m[i]:-1).filter(i=>i>=0)};
    const mv=[...m.keys()].filter(i=>m[i]!==i), gain=mv.length?mv.reduce((a,i)=>a+S.c[i]-mc[i],0)/mv.length:0, perm=gain>1.5, rev=S.F.map((a,i)=>cost(a,T[m[i]],true)+2.5<cost(a,T[m[i]])?i:-1).filter(i=>i>=0);
    const sure=mavg<=LIM.ok&&mmax<=LIM.okMax;
    if(near&&near.q>.65&&near.avg<S.avg&&!(perm&&S.avg>mavg*1.8)) return {v:near.avg<=LIM.ok?"other":"?",...base};
    if(perm) return sure&&gain>2.5?{v:"order",...base,order:m}:{v:"?",...base,hint:"order"};
    if(rev.length) return sure?{v:"dir",...base,rev}:{v:"?",...base,hint:"dir"};
    if(near&&near.q>.42) return {v:"?",...base,hint:"other"};
    return S.avg<=LIM.ok&&S.max<=LIM.okMax?{v:"ok",...base}:{v:"?",...base,hint:"shape"}; }
  return {judge,even,tpl,LIM}; })();
