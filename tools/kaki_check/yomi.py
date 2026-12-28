import re,json,sys,html,collections,unicodedata
g=json.load(open(sys.argv[1]));old={c:int(k) for k,v in g.items() for c in v}
nk=lambda s:unicodedata.normalize('NFKC',s)
G={};R=collections.defaultdict(list);cur=None;bad=[]
for pi,pg in enumerate(re.findall(r'<page.*?</page>',open('mext/yomi.html',encoding='utf-8').read(),re.S)):
    W=[(float(a),float(b),float(c),float(d),html.unescape(w)) for a,b,c,d,w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',pg)]
    H=sorted(w[0] for w in W if w[4]=='小学校');M=sorted(w[0] for w in W if w[4]=='中学校');
    if len(H)<2:continue
    if '付表' in pg and pi>5 and not any(w[4]=='音' for w in W):pass
    KX=sorted(w[0] for w in W if w[4] in('漢','漢字'))
    col=lambda x:max([i for i,k in enumerate(KX) if x>=k-15] or [-1])
    rows=collections.defaultdict(list)
    for w in W:
        c=col(w[0]);
        if c>=0:rows[c,round(w[1]/4)].append(w)
    for c in range(len(KX)):
        ys=sorted(W and [w for w in W if col(w[0])==c],key=lambda w:(w[1]))
        L=[]
        for w in ys:
            if L and abs(L[-1][0][1]-w[1])<4:L[-1].append(w)
            else:L.append([w])
        for r in L:
            r.sort();s=[nk(w[4]) for w in r]
            if '小学校' in s or '訓' in s or '割り振り' in s:continue
            k=[x for x in s if len(x)==1 and 0x3400<=ord(x)<=0x9fff]
            if k and r[s.index(k[0])][0]<KX[c]+14:
                cur=k[0];n=[x for x in s if x.isdigit()]
                m=re.search(r'\d',''.join(n));
                if m:G[cur]=int(m[0])
            y=[x for x in s if re.fullmatch('[ぁ-んァ-ヶー]+',x)]
            o=[w for w in r if w[4] in '○〇']
            if y and cur and o:
                sx=[h for h in H if col(h)==c];mx=[h for h in M if col(h)==c]
                lv='小' if sx and abs(o[0][0]-(sx[0]+8))<18 else '中'
                R[cur].append((y[0],lv))
print(len(G),collections.Counter(G.values()))
print('学年ちがい',[(c,G.get(c),old.get(c)) for c in set(G)|set(old) if G.get(c)!=old.get(c)])
E1={c:[y for y,l in R[c] if l=='小'] for c in old}
print('小学校の読み',sum(map(len,E1.values())),{k:sum(len(E1[c]) for c in v) for k,v in g.items()},'読みなし',[c for c in E1 if not E1[c]])
print({c:R[c] for c in '右必飛生茨'})
json.dump({'g':g,'yomi':E1,'chu':{c:[y for y,l in R[c] if l=='中'] for c in old}},open('edu.json','w'),ensure_ascii=False)
