from common import *
OV="""()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('横');for(const e of document.querySelectorAll('.act button,.act b,.act small,.act span,.act .qm,#lvSeg,.bar button')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))o.push('外:'+e.innerText.slice(0,12));if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1)o.push('幅:'+e.innerText.slice(0,12))}const b=document.querySelector('#qBody');if(b.offsetParent&&document.querySelector('#kc')&&b.scrollHeight>b.clientHeight+1)o.push('縦'+(b.scrollHeight-b.clientHeight));return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for w,h,cs in((320,568,'dark'),(375,667,'light'),(390,844,'dark'),(768,1024,'light'),(844,390,'light')):
        c,g=ctx(b,w,h,er=er,color_scheme=cs);g.goto(U+'?full=1');g.wait_for_timeout(500);R={}
        R['中学']=g.evaluate(OV);g.click('[data-lv=es]');R['小学校']=g.evaluate(OV);g.screenshot(path=f'{O}/c{w}_1.png')
        for n,j in(('書き単元',"openUnit(U.ek6w)"),('読み単元',"openUnit(U.ek6r)"),('総復習',"ELE.openSou()"),('単元',"openUnits()"),('メダル',"MEDAL.open()")):g.evaluate(j);R[n]=g.evaluate(OV)
        g.evaluate("goHome();playPart(U.ek6w,3)");g.wait_for_timeout(300);R['書く']=g.evaluate(OV);print('  枠',round(g.query_selector('#kc').bounding_box()['width']))
        # いちばん長い例文と、前回の○×つき
        g.evaluate("()=>{REC.gh['ek6w:3:w']=Array(10).fill(1);quitQuiz();playPart(U.ek6w,3)}");g.wait_for_timeout(200);write(g,drop=True);g.wait_for_timeout(1800);R['判定']=g.evaluate(OV);g.screenshot(path=f'{O}/c{w}_2.png');g.evaluate('quitQuiz()')
        L=g.evaluate("Object.values(ELE.K).map(k=>[k.main.a+k.main.y+k.main.b,k.c]).sort((a,b)=>b[0].length-a[0].length).slice(0,3)");g.evaluate("c=>startQuiz({items:[IT['kw-'+c]],title:'x',re(){}})",L[0][1]);g.wait_for_timeout(200);R['長い文']=g.evaluate(OV)
        g.evaluate("quitQuiz();playPart(U.ek5r,3)");g.wait_for_timeout(200);R['読み']=g.evaluate(OV);x={k:v for k,v in R.items() if v};ok(f'{w}x{h} {cs} はみ出しなし',not x,x);c.close()
    # 電波なし
    ok('エラーなし',not er,er[:3])
end()
