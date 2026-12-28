"""試作を1つのHTMLにまとめる：python3 proto/kaki/build.py kvg.json（1,026字のお手本。tools/kaki_data.py で作る）→ proto/kaki/kaki-test.html"""
import json,sys,os
D=os.path.dirname(os.path.abspath(__file__));K=json.load(open(sys.argv[1]));T='右左土馬曜必飛末未議'
df=lambda a,b:sum(abs(x-y) for s,t in zip(a,b) for x,y in zip(s,t))/len(a)
use=set(T)
for c in T:use|=set(sorted((o for o in K if o!=c and len(K[o])==len(K[c])),key=lambda o:df(K[c],K[o]))[:8])
h=open(D+'/shell.html').read().replace('/*DATA*/','/* KanjiVG © Ulrich Apel, CC BY-SA 3.0 */const KD='+json.dumps({c:K[c] for c in sorted(use)},ensure_ascii=False,separators=(',',':'))).replace('/*KAKI*/',open(D+'/kaki.js').read())
open(D+'/kaki-test.html','w').write(h);print(len(use),'字',len(h.encode())//1024,'KB')
