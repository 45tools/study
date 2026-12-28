from common import *
with sync_playwright() as p:
    b=p.chromium.launch();er=[];c,g=ctx(b,er=er);g.clock.install(time=datetime.datetime(2027,1,4,9,0));g.goto(U+'?full=1');g.click('[data-lv=es]')
    run=lambda ms:g.clock.run_for(ms)
    g.evaluate("playPart(U.ek1w,2)");run(200)
    kinds=[];note=[]
    for i in range(10):
        c0=g.evaluate('Z.q.o.c');n=g.evaluate("(async()=>{await ELE.load();return ELE.KD()[Z.q.o.c].length})()")
        if i==0:write(g,rev=n>1);v='△'
        elif i==1:write(g,drop=True);v='×'
        elif i==2:g.click('#kNo');v='×'
        else:write(g);v='○'
        run(50);kinds.append((v,g.inner_text('#kMsg b'),c0));note.append(g.evaluate("REC.it['kw-'+Z.q.o.c]"));g.click('#qNext');run(100)
    print('  ',kinds);ok('△・×・わからない が明日の復習に入る',all(x[2]>0 for x in note[:3]) and all(x[2]==0 for x in note[3:]),note);ok('○は「正しく書けました」',all('○' in k[1] for k in kinds[3:]) and '△' in kinds[0][1],kinds)
    run(800);print('  ',g.inner_text('#resOv .sheet').replace('\n',' ')[:200]);g.screenshot(path=O+'/b1.png');g.click('#resClose');g.evaluate('goHome()')
    def mis():return g.inner_text('#misBtn').replace('\n',' ')
    # 中学の数学もまちがえておく
    g.evaluate("()=>{const o=unitItems(UNITS.find(u=>u.s==='math'))[0];REC.mark(o,false);REC.mark(G[0],false);REC.save();store.set('s_mm','mc')}")
    print('  4日',mis());ok('その日は「次は1月5日に3問」','1月5日に3問' in mis())
    day=4
    def goto(d):
        g.clock.set_system_time(datetime.datetime(2027,1,d,9,0));g.reload();run(500)
    seq={}
    for d,want in((5,3),(6,0),(7,0),(8,3),(9,0),(14,0),(15,3),(16,0)):
        goto(d);m=mis();n=g.evaluate('dueAll().length');seq[d]=n;ok(f'1/{d} 復習 {want}問 [{m}]',n==want)
        if n:
            g.click('#misBtn');run(200);
            for i in range(n):write(g);run(50);g.click('#qNext');run(100)
            run(900);g.click('#resClose');run(100)
    g.click('[data-lv=jh]');run(100);ok('中学は中学の分だけ '+mis(),g.evaluate('dueAll().length')==2 and '英語1' in mis() and '数学1' in mis());g.screenshot(path=O+'/b2.png')
    g.click('#misBtn');run(300);ok('中学の復習が始まる',g.evaluate("Z.items.length")==2 and g.is_visible('#qSkip'));g.click('#qQuit');run(200)
    # ○にする／自分で○×／無限／読み／カルタ／総復習
    g.evaluate("REC.it={};store.set('s_lv','es');goHome();playPart(U.ek3w,1)");run(200);write(g,drop=True);run(100);a=g.evaluate("REC.it['kw-'+Z.q.o.c].slice()");g.evaluate("window.__c=Z.q.o.c");g.click('#kY');run(100);ok('「○にする」で記録がなおる',a[2]>0 and g.evaluate("JSON.stringify([REC.it['kw-'+__c],Z.marks,Z.miss])")=='[[1,1,0,0],[1],[]]')
    g.click('.kself');write(g);run(100);ok('いつも自分で○×',g.is_visible('#kN') and g.evaluate("store.get('s_self')")==True);g.screenshot(path=O+'/b3.png');g.click('#kN');run(100);ok('自分で×→次へ',g.evaluate("JSON.stringify(Z.marks)")=='[1,0]');g.evaluate("store.set('s_self',false)");g.click('#qQuit');run(100)
    g.click('#toMix');run(200);cnt={'w':0,'r':0}
    for i in range(14):
        m=g.evaluate('Z.q.o.m');cnt[m]+=1
        if m=='w':write(g);run(60);g.click('#qNext')
        else:g.click(f"[data-c='{g.evaluate('Z.q.ch.findIndex(x=>x.ok)')}']");run(60);g.query_selector('#qNext') and g.click('#qNext')
        run(1000)
    ok(f'学年ミックス 続く {cnt}',g.evaluate('Z.marks.length')==14 and all(cnt.values()));g.evaluate("Z.q.o.m==='w'?0:0");
    (g.click('#kNo') if g.evaluate("Z.q.o.m")=='w' else g.click('#qSkip'));run(60);g.click('#qNext');run(500);ok('無限の記録14',g.evaluate("REC.inf['mix-ekan-1']")==14,g.evaluate('REC.inf'));g.click('#resClose');run(100);ok('ホームの∞最高',g.inner_text('#stInf')=='14')
    g.evaluate("store.set('s_eg',4);goHome()");g.click('[data-go=ekr]');run(100);g.click('#uBody [data-p="2"]');run(100);g.screenshot(path=O+'/b4.png');w=g.evaluate('Z.q.ch.findIndex(x=>!x.ok)');g.click(f"[data-c='{w}']");run(400);g.screenshot(path=O+'/b5.png');print('  ',g.inner_text('#qFb').replace('\n',' '));g.click('#qQuit');run(100)
    g.evaluate("store.set('s_mm','tf');playPart(U.ek4r,1)");run(200);g.screenshot(path=O+'/b6.png');g.evaluate("quitQuiz();store.set('s_mm','mc')");run(100);g.evaluate('goHome()')
    g.click('[data-go=karuta]');run(100);g.click('#uBody [data-p="1"]');run(200);g.screenshot(path=O+'/b7.png')
    for i in range(8):g.click(f"#mGrid [data-k='{g.evaluate('K.order[K.cur]')}']");run(100)
    run(1500);ok('カルタ完了',g.evaluate("REC.part['ek4k:1']")==1,g.evaluate('REC.part'));g.evaluate("hideResult();goHome()")
    g.click('#souGo');run(100);g.click('[data-ks="6"]');run(100);g.screenshot(path=O+'/b8.png');t=g.inner_text('#uBody');ok('総復習 1,026字','1,026字' in t);g.click('#ksW');run(200);ok('総復習の書き10問',g.evaluate("Z.items.length===10&&Z.items.every(o=>o.m==='w')"))
    for i in range(10):g.click('#kNo');run(50);g.click('#qNext');run(80)
    run(500);g.click('#resRetry');run(300);ok('もう一度で別の字',g.evaluate("!!Z&&Z.items.every(o=>!REC.it[o.id])"));g.click('#qQuit');run(100);ok('総復習の画面にもどる',g.is_visible('#ksW'));
    g.evaluate("goHome()");g.click('#toUnits');run(100);g.screenshot(path=O+'/b9.png');g.evaluate("goHome();MEDAL.open()");run(100);ok('メダルは小1〜小6',g.evaluate("document.querySelectorAll('#mdBody [data-mg]').length")==6)
    ok('エラーなし',not er,er[:3])
end()
