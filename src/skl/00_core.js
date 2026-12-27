/* 45 Study 実技4教科（音楽・美術・保健体育・技術家庭）：tools/build.py が src/skl/*.js をつなげて skl.js を作る。日本語だけ。
   単元の並び：中学校学習指導要領（平成29年告示）の各教科の内容。学年は多くの教科書で扱う学年の目安（学校によって前後する）。歌詞・教科書の文章は使わない。
   D：1行「A｜B｜ひとこと」の表 → A→B・B→A の問題　　N：1行「問題｜答え｜誤答1｜誤答2｜誤答3｜解き方」 */
const SKL=(()=>{
const LG=(()=>{ let l=null; try{ l=JSON.parse(localStorage.getItem("s_lang")); }catch(e){} if(!l){ const n=(navigator.language||"ja").toLowerCase(); l=n.startsWith("ja")?"ja":"en"; } return l==="ja"?0:1; })();
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const LNS=s=>s.trim().split("\n").map(l=>l.trim().split("｜"));
const mkG=(q,ans,ws,exp,kind)=>({q,ans,wrongs:ws,exp,tf:v=>`${q}<br>→ ${v}`,kind:kind||"word"});
function D(s,ab="「{a}」の説明は？",ba="何の説明？<br>{b}",why="{a}：{b}。"){ const rows=LNS(s),out=[]; const fill=(t,r)=>t.replace(/\{a\}/g,r[0]).replace(/\{b\}/g,r[1]);
  const one=(r,tpl,i)=>()=>{ const seen=new Set([r[i]]),ws=[]; for(const x of shuf(rows)){ if(ws.length>=3) break; if(x[1-i]===r[1-i]||seen.has(x[i])) continue; seen.add(x[i]); ws.push({v:x[i],why:fill(why,x)}); }
    return mkG(fill(tpl,r),r[i],ws,fill(why,r)+(r[2]?" "+r[2]:"")); };
  rows.forEach(r=>{ if(ab) out.push(one(r,ab,1)); if(ba) out.push(one(r,ba,0)); }); return out; }
const N=s=>LNS(s).map(r=>()=>mkG(r[0],r[1],r.slice(2,5).map(v=>({v,why:r[5]})),r[5]));
// 数の問題：答えと、まちがえやすい値（かぶり・0以下は捨てる）
const C=(q,ans,near,unit,exp,fig)=>{ const u=v=>`${v}${unit}`,seen=new Set([ans]),ws=[]; for(const v of [...near,ans+1,ans+2,ans*2,ans+3]){ if(ws.length>=3) break; if(!(v>0)||seen.has(v)) continue; seen.add(v); ws.push({v:u(v),why:exp}); } return mkG(q+(fig||""),u(ans),ws,exp,fig?"fig":q.length>24?"word":"calc"); };
const SV=(w,h,b)=>`<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
const U=[]; // 単元
const unit=(id,s,gr,n,ref,ps)=>U.push({id,s,g:"y"+gr,n:{ja:n,en:n,"zh-Hant":n},gr:String(gr),k:"math",ref,parts:ps.map((_,i)=>i+1),pn:Object.fromEntries(ps.map((p,i)=>[i+1,p[0]])),sk:Object.fromEntries(ps.map((p,i)=>[i+1,p[1]]))});
