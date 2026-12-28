from common import *
with sync_playwright() as p:
    b=p.chromium.launch();er=[];c,g=ctx(b,er=er);g.goto(U+'?full=1');g.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)")
    n=g.evaluate("(async()=>{for(let i=0;i<60;i++){const k=(await caches.keys()).find(x=>x.startsWith('study-2'));if(k){const r=await (await caches.open(k)).keys();if(r.length>=17)return r.map(x=>x.url.split('/').pop())}await new Promise(r=>setTimeout(r,200))}return []})()");ok('アプリの全ファイルが端末に入る',{'ele.js','kanst.js'}<=set(n),n)
    g.reload();g.wait_for_timeout(300);c.set_offline(True);srv.shutdown();srv.server_close();g.reload();g.wait_for_timeout(800);g.click('[data-lv=es]');g.evaluate("playPart(U.ek2w,1)");g.wait_for_timeout(300);write(g);ok('電波なしで書いて判定 '+g.inner_text('#kMsg b'),'○' in g.inner_text('#kMsg b'));print(er)
end()
