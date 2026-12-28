"""メダルの検査：python3 tools/check_medal.py <前の版のフォルダ> [画像の保存先]（playwright が要る）"""
import http.server,threading,os,sys,json
from playwright.sync_api import sync_playwright
import functools;print=functools.partial(print,flush=True);PART=os.environ.get('PART','ab')
NEW=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OLD=sys.argv[1];SHOT=sys.argv[2] if len(sys.argv)>2 else None;root={"d":OLD};bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): return os.path.join(root["d"],p.split("?")[0].lstrip("/") or "index.html")
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),H);U=f"http://127.0.0.1:{srv.server_port}/";threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,c):
    print("OK" if c else "NG",n);c or bad.append(n)
K=["s_it","s_part","s_inf","s_gh","s_day","s_memo","s_plan"]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,locale="ja-JP",timezone_id="Asia/Tokyo");g=c.new_page();g.set_default_timeout(6000);er=[];g.on("pageerror",lambda e:er.append(str(e)))
    def main():
        g.goto(U+"?full=1")
        g.evaluate("""()=>{let i=0;for(const u of UNITS)for(const q of u.parts){if(u.k==="ant"){REC.memo[q]=9;continue}for(const o of unitItems(u,q).slice(0,3))REC.mark(o,i++%4>0);
          const v=u.s==="jpn"&&u.gr==="1"?1:u.s==="math"&&u.gr==="1"?.8:u.s==="sci"&&u.gr==="1"?(q%2?.9:.5):.6;REC.part[u.id+":"+q]=v}REC.touchDay();REC.save()}""")
        get=lambda:g.evaluate("k=>k.map(x=>localStorage.getItem(x))",K);a=get();tiles=g.evaluate("UNITS.filter(u=>u.lv!=='es').map(u=>[u.id,...u.parts.map(p=>partHeat(u,p))])")
        root["d"]=NEW;g.goto(U);g.wait_for_timeout(900);ok("前の版の記録が1文字も変わらない",get()==a);ok("前の版の★の色が同じ",tiles==g.evaluate("UNITS.filter(u=>u.lv!=='es').map(u=>[u.id,...u.parts.map(p=>partHeat(u,p))])"))
        m=g.evaluate("MEDAL.got");print("  もらったメダル",{k:"".join(v) for k,v in m.items()})
        ok("国語中1=銅銀金・数学中1=銅銀",list(m.get("jpn-1",{}))==["b","s","g"] and list(m.get("math-1",{}))==["b","s"]);ok("数学中2・英語中1はなし",not any(k in m for k in("math-2","en-1")))
        ok("お知らせが出る","メダル" in g.inner_text("#toast"));G=g.evaluate("MEDAL.groups().map(x=>[x.k,MEDAL.full(x),x.st,x.of])");print("  組",len(G),[(x[1],x[3]) for x in G])
        g.reload();g.wait_for_timeout(300);ok("2回目は何も増えない",g.evaluate("MD_PAST.length")==0 and g.evaluate("MEDAL.got")==m)
        if SHOT:
            g.evaluate("store.set('s_subj','jpn');renderHome();document.querySelector('#mdHome').scrollIntoView({block:'center'})");g.wait_for_timeout(1900);g.screenshot(path=SHOT+"/d1.png")
        g.click("#mdAllBtn");g.wait_for_timeout(200)
        if SHOT:g.screenshot(path=SHOT+"/d2.png")
        g.click('#mdBody [data-mg="math-2"]');ok("メダルから単元へ",g.evaluate("pane==='units'&&SUBJ()==='math'"));g.evaluate("back()");ok("もどるでメダル画面",g.evaluate("pane")=="medal");g.evaluate("back()");ok("もどるでホーム",g.evaluate("pane")=="home")
        # 本物の問題を解いて金を取る：美術の中1を1つだけ残して満点にしておく
        g.evaluate("""()=>{const gs=UNITS.filter(u=>MEDAL.key(u)==="art-1");let L=[];gs.forEach(u=>u.parts.forEach(q=>L.push([u,q])));L.slice(0,-1).forEach(([u,q])=>REC.part[u.id+":"+q]=1);const [u,q]=L.at(-1);REC.part[u.id+":"+q]=.5;REC.save();MEDAL.check();window.__l=[u.id,q];store.set("s_tl","off");playPart(u,q)}""")
        ok("解く前は銅だけ",list(g.evaluate("MEDAL.got['art-1']"))==["b"])
        print("  問題のボタン",g.evaluate("[...document.querySelectorAll('#qDock button,#qBody button')].map(b=>b.className+'|'+b.innerText.slice(0,12))")[:6])
        for i in range(10):
            for _ in range(40):
                if g.evaluate("!!(Z&&Z.q&&Z.q.ch)&&document.querySelectorAll('#qDock button,#qBody button').length>=2"): break
                g.wait_for_timeout(50)
            t=g.evaluate("(()=>{const i=Z.q.ch.findIndex(x=>x.ok);return i})()");bs=g.query_selector_all("#qDock .ch, #qBody .ch, #qDock .cbtn, #qBody .cbtn, #qDock [data-c], #qBody [data-c]");bs[t].click();g.wait_for_timeout(250)
            n=g.query_selector("#qNext");n and n.is_visible() and n.click();g.wait_for_timeout(700)
        g.wait_for_timeout(700);ok("解いたら銀と金",list(g.evaluate("MEDAL.got['art-1']"))==["b","s","g"]);ok("結果に出る "+g.inner_text("#resMedal").replace("\n"," "),"金メダル獲得" in g.inner_text("#resMedal"))
        if SHOT:g.screenshot(path=SHOT+"/d3.png")
        g.evaluate("hideResult();goHome();REC.part={};REC.save();MEDAL.check()");ok("一度とったメダルは消えない",len(g.evaluate("MEDAL.got['art-1']"))==3)
        ok("バックアップに入る",'"s_medal"' in g.evaluate("JSON.stringify(BK.dump())"))
        g.evaluate("()=>{for(const u of UNITS)for(const q of u.parts)u.k==='ant'?REC.memo[q]=5:REC.part[u.id+':'+q]=1;MEDAL.check();MEDAL.open()}");ok("全部でコンプリート","コンプリート達成" in g.inner_text("#mdBody"))
        if SHOT:g.screenshot(path=SHOT+"/d4.png")
    if 'a' in PART: main()
    c.close();root['d']=NEW
    for w,h in(((320,568),(390,844),(1024,768)) if 'b' in PART else ()):
        for lg in("ja","en","zh-Hant","zh"):
            c=b.new_context(viewport={"width":w,"height":h});g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)));g.add_init_script(f"localStorage.s_lang=JSON.stringify('{lg}');localStorage.s_full='true'");g.goto(U)
            r=g.evaluate("""()=>{const o=[];const t=n=>{for(const e of document.querySelectorAll(n+' .mg,'+n+' .mg>span,'+n+' .mnext')){if(!e.offsetParent)continue;if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push(n+e.innerText)}if(document.documentElement.scrollWidth>innerWidth)o.push('横')};for(const x of SUBJECTS){store.set('s_subj',x.id);renderHome();t('#mdHome')}MEDAL.open();t('#mdBody');if(/undefined|\\bmd[A-Zg]/.test(document.querySelector('#mdBody').innerText))o.push('文言');return o}""")
            ok(f"{w} {lg} はみ出しなし {r[:4]}",not r);c.close()
    ok(f"エラーなし {er[:2]}",not er);b.close()
srv.shutdown();print("すべてOK" if not bad else f"NG {len(bad)}");os._exit(bool(bad))
