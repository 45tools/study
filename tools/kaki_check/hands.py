import re,json,html
ch=set(json.load(open('ch.json')));T={}
s=open('tg/t/tomoe-0.6.0/data/handwriting-ja.xml',encoding='utf-8').read()
for m in re.finditer(r'<character>(.*?)</character>',s,re.S):
    c=html.unescape(re.search(r'<utf8>(.*?)</utf8>',m[1])[1])
    if c in ch:T[c]=[[int(v)/9.2 for p in re.findall(r'x="(\d+)" y="(\d+)"',k) for v in p] for k in re.findall(r'<stroke>(.*?)</stroke>',m[1],re.S)]
A={}
for l in open('anim/ja.txt',encoding='utf-8'):
    d=json.loads(l)
    if d['character'] in ch:A[d['character']]=[[v for x,y in k for v in(x/9.4,(900-y)/9.4)] for k in d['medians']]
K=json.load(open('kvg.json'))
for n,X in(('tomoe',T),('anim',A)):
    df=[c for c in X if len(X[c])!=len(K[c])];print(n,len(X),'画数ちがい',len(df),''.join(df)[:80])
json.dump({'tomoe':T,'anim':A},open('hands.json','w'),ensure_ascii=False)
