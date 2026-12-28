import json,sys,os
from playwright.sync_api import sync_playwright
W=os.path.expanduser('~/projects/45tools/study-shougaku');K=open('kvg.json').read();H=open('hands.json').read()
JS=r'''(CH)=>{ let seed=7; const R=()=>(seed=(seed*16807)%2147483647)/2147483647, G=()=>(R()+R()+R()+R()-2)*1.0; // 約±1
 const pts=s=>{const o=[];for(let i=0;i<s.length;i+=2)o.push([s[i],s[i+1]]);return o};
 const wob=(U,a)=>{ const r=G()*a.rot*Math.PI/180,sh=G()*a.sh,ax=1+G()*a.asp,ay=1+G()*a.asp; return U.map(s=>{ const E=KAKI.even(s),cx=E.reduce((t,p)=>t+p[0],0)/16,cy=E.reduce((t,p)=>t+p[1],0)/16,k=1+G()*a.sc,dx=G()*a.mv,dy=G()*a.mv,rr=G()*a.r2*Math.PI/180,w1=G()*a.w,w2=G()*a.w,f=R()*6; return E.map(([x,y],i)=>{ let X=(x-cx)*k,Y=(y-cy)*k; [X,Y]=[X*Math.cos(rr)-Y*Math.sin(rr)+cx+dx+w1*Math.sin(i/2+f),X*Math.sin(rr)+Y*Math.cos(rr)+cy+dy+w2*Math.cos(i/2+f)]; X-=54;Y-=54; X+=Y*sh; return [(X*Math.cos(r)-Y*Math.sin(r))*ax*2+150,(X*Math.sin(r)+Y*Math.cos(r))*ay*2+150]; }); }); };
 const L={そのまま:{rot:0,sh:0,asp:0,sc:0,mv:0,r2:0,w:0},ふつう:{rot:6,sh:.08,asp:.12,sc:.12,mv:4,r2:6,w:1.2},雑:{rot:10,sh:.15,asp:.2,sc:.22,mv:8,r2:12,w:2.5}};
 const out={},ex={}; const add=(k,v,c)=>{ (out[k]??={})[v]=(out[k][v]||0)+1; if(ex[k]===undefined) ex[k]={}; (ex[k][v]??=[]).push(c); };
 const t0=performance.now(); let nj=0;
 for(const h of ['tomoe','anim']) for(const c of CH){ const raw=H[h][c].map(pts); if(raw.length!==K[c].length) continue; const J=U=>{nj++;return KAKI.judge(U,K[c],K,c).v};
  for(const l in L) add(`正しい字/${h}/${l}`,J(wob(raw,L[l])),c);
  const n=raw.length, U=()=>wob(raw,L.ふつう);
  let u=U(); if(n>1){ u.splice(Math.floor(R()*n),1); add('まちがい/1画たりない',J(u),c); }
  u=U(); u.push([[60+R()*200,60+R()*200],[60+R()*200,60+R()*200]]); add('まちがい/1画多い',J(u),c);
  if(n>1){ u=U(); const i=Math.floor(R()*(n-1)); [u[i],u[i+1]]=[u[i+1],u[i]]; add('まちがい/となりの2画の順が逆',J(u),c); }
  u=U(); { const i=Math.floor(R()*n); u[i].reverse(); add('まちがい/1画の向きが逆',J(u),c); }
  // 別の字：同じ画数でいちばん似た字を書いた
  const o=NEAR[c]; if(o&&H[h][o].length===n) add('まちがい/いちばん似た同じ画数の字',J(wob(H[h][o].map(pts),L.ふつう)),c+o);
 }
 return {out,ex,ms:(performance.now()-t0)/nj,nj}; }'''
NJ=r'''(CH)=>{ const r={}; for(const c of CH){ let b=null; for(const o of CH) if(o!==c&&K[o].length===K[c].length){ const A=KAKI.tpl(K[c]).flat(),B=KAKI.tpl(K[o]).flat(); let s=0; for(let i=0;i<A.length;i++) s+=Math.hypot(A[i][0]-B[i][0],A[i][1]-B[i][1]); s/=A.length; if(!b||s<b[0]) b=[s,o]; } if(b) r[c]=b[1]; } return r; }'''
CH=json.load(open('ch.json')); ten=list('右左土馬曜必飛末未議')
def show(t,r,full):
    print(f"== {t}  1回 {r['ms']:.1f}ms × {r['nj']}")
    for k,v in r['out'].items():
        n=sum(v.values());print(f"  {k:<26} n={n:<5}"+' '.join(f"{a}:{b/n*100:.1f}%" for a,b in sorted(v.items(),key=lambda x:-x[1])))
    if full:
        for k in list(r['ex']):
            for v,l in r['ex'][k].items():
                if (k.startswith('正')and v not in('ok','?')and '雑' not in k) or (k.startswith('ま') and v=='ok'):print('   ',k,v,len(l),' '.join(l[:40]))
with sync_playwright() as p:
    b=p.chromium.launch()
    parts=int(os.environ.get('P','1'));g=b.new_page();g.set_content('<p>');g.add_script_tag(content=open(W+'/proto/kaki/kaki.js').read()+';window.KAKI=KAKI;window.K='+K+';window.H='+H)
    g.evaluate("(x)=>{window.NEAR=x}",g.evaluate(NJ,CH))
    print(g.evaluate("()=>['土','末','未','右','石','千','人','大'].map(c=>c+NEAR[c]).join(' ')"))
    show('10字',g.evaluate(JS,ten*20),True)
    sel=CH if len(sys.argv)>1 else CH[::5]
    show(f'{len(sel)}字',g.evaluate(JS,sel),True);b.close()
