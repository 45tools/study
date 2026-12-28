from common import *
K=["s_it","s_part","s_inf","s_gh","s_day","s_memo","s_plan","s_medal"]
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for full in(0,1):
        root['d']=OLD;c,g=ctx(b,er=er);g.goto(U+f'?full={full}')
        g.evaluate("""()=>{let i=0;for(const u of UNITS)for(const q of u.parts){if(u.k==="ant"){REC.memo[q]=9;continue}for(const o of unitItems(u,q).slice(0,2)){REC.mark(o,i++%4>0)}REC.part[u.id+":"+q]=[.5,.8,1][i%3]}REC.save();const y=dayN(today());let n=0;for(const k in REC.it)if(REC.it[k][2]&&n++%2)REC.it[k][2]=y;REC.save();MEDAL.check()}""");g.reload();g.wait_for_timeout(400)
        get=lambda:g.evaluate("k=>k.map(x=>localStorage.getItem(x))",K)
        home="""()=>{const o={};for(const x of SUBJECTS.filter(x=>x.lv!=='es'&&subjOpen(x))){store.set('s_subj',x.id);renderHome();const h=document.querySelector('.home').cloneNode(true);h.querySelector('#misBtn')?.remove();h.querySelector('#egSeg')?.remove();o[x.id]=h.innerHTML.replace(/ id="mixLbl"/,'').replace(/\\s+/g,' ');renderUnits();o[x.id+'u']=document.querySelector('#uList').innerHTML;o[x.id+'d']=dueNow().length+'/'+planToday().map(z=>z.u.id+z.p);for(const u of UNITS.filter(u=>u.s===x.id)){renderUnit(u);o[u.id]=document.querySelector('#uBody').innerHTML}}MEDAL.render();o.md=document.querySelector('#mdBody').innerHTML;store.set('s_subj','en');renderHome();return o}"""
        a=get();ha=g.evaluate(home);root['d']=NEW;g.goto(U);g.wait_for_timeout(600);z=get()
        ok(f'full={full} 前の版の記録が1文字も変わらない',a==z);hb=g.evaluate(home);d=[k for k in ha if ha[k]!=hb.get(k)];ok(f'full={full} 中学の画面 {len(ha)}枚が同じ（ボタン以外）',not d,d[:4])
        if d:
            x,y=ha[d[0]],hb[d[0]];i=next(i for i in range(len(x)) if x[i]!=y[i]);print(x[i-80:i+120],'\n---\n',y[i-80:i+120])
        ok(f'full={full} 小学校の切りかえ',g.is_visible('#lvSeg')==bool(full));print('  ',g.inner_text('#misBtn').replace('\n',' '))
        if full:
            g.click('[data-lv=es]');ok('小学校を開いても記録は同じ',get()==a);print('  ',g.inner_text('#misBtn').replace('\n',' '),g.inner_text('#mdHome h3').replace('\n',' '))
            g.click('[data-lv=jh]')
            g.evaluate("()=>{const u=U.ek1w;REC.part[u.id+':1']=1;REC.mark(unitItems(u,1)[0],false);REC.save();store.set('s_lv','es')}");code=g.evaluate('BK.code()');n=g.evaluate('Object.keys(REC.it).length')
            # 先行表示を切っても小学校の記録は残る
            for _ in range(5):g.once('dialog',lambda d:d.accept())
            g.evaluate("store.set('s_full',false)");g.reload();g.wait_for_timeout(300);ok('先行表示オフで切りかえが消え、記録は残る',not g.is_visible('#lvSeg') and g.evaluate("REC.it['kw-一']!=null&&SUBJ()!=='ekan'"))
            c2,h=ctx(b,er=er);h.goto(U);h.evaluate("t=>{document.querySelector('#bkText').value=t;BK.restore();BK.restore()}",code);h.wait_for_timeout(1500);ok('バックアップから全部もどる',h.evaluate('Object.keys(REC.it).length')==n and h.evaluate("LV()==='es'"));c2.close()
        c.close()
    # 5回タップ
    c,g=ctx(b,er=er);msgs=[];g.on('dialog',lambda d:(msgs.append(d.message),d.accept()));g.goto(U);g.click('#menuBtn');[g.click('#verTap') for _ in range(5)];g.wait_for_timeout(800);ok('版の番号5回タップで小学校が出る',g.is_visible('#lvSeg'));print('  ',msgs);c.close()
    for lg in('en','zh-Hant','zh'):
        c,g=ctx(b,320,568,er=er);g.add_init_script(f"localStorage.s_lang=JSON.stringify('{lg}');localStorage.s_full='true';localStorage.s_lv='\"es\"'");g.goto(U);g.wait_for_timeout(300);ok(f'{lg} 小学校は出ず、ボタンは出る '+g.inner_text('#misBtn').replace('\n',' '),not g.is_visible('#lvSeg') and g.is_visible('#misBtn'));c.close()
    ok('エラーなし',not er,er[:3])
end()
