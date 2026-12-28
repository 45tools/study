import json,os
from playwright.sync_api import sync_playwright
P='file://'+os.path.expanduser('~/projects/45tools/study-shougaku/proto/kaki/kaki-test.html');H=json.load(open('hands.json'))
with sync_playwright() as p:
    b=p.chromium.launch();err=[]
    for w,h,cs in((390,844,'light'),(320,568,'dark'),(768,1024,'light')):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=cs,device_scale_factor=2,offline=True);g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.goto(P)
        def write(st):
            B=g.locator('#c').bounding_box()
            for s in st:
                q=list(zip(s[::2],s[1::2]));f=lambda a:(B['x']+(a[0]*.8+11)/109*B['width'],B['y']+(a[1]*.8+11)/109*B['height'])
                g.mouse.move(*f(q[0]));g.mouse.down();[g.mouse.move(*f(a),steps=2) for a in q[1:]];g.mouse.up()
        for n,k in enumerate('右左土馬曜必飛末未議'):
            st=[list(s) for s in H['anim'][k]]
            if k=='左':st[0],st[1]=st[1],st[0]
            if k=='土':st=H['anim']['士']
            if k=='馬':st.pop()
            if k=='必':st[2]=[v for a in reversed(list(zip(st[2][::2],st[2][1::2]))) for v in a]
            write(st)
            if n==0:
                g.screenshot(path=f'k_{w}_write.png');g.click('#u');write([st[-1]])
            g.click('#g');g.wait_for_timeout(250 if n else 2600);t=g.inner_text('#m').replace('\n',' ')
            if w==390:print(k,t)
            g.wait_for_timeout(1800 if n in(1,2) and w==390 else 0)
            if n in(0,1,2):g.screenshot(path=f'k_{w}_{n}.png')
            o=g.evaluate("[document.documentElement.scrollWidth>innerWidth,A.scrollHeight>A.clientHeight+1,cv.getBoundingClientRect().width]")
            if o[0] or o[1] or n==0:print(w,'はみ出し',o)
            g.click('#y0')
        g.screenshot(path=f'k_{w}_end.png');c.close()
    print('エラー',err);b.close()
