"""漢字の例文の検査：python3 tools/check_kan.py edu.json（文部科学省の割り振り表から作った 学年と読み）"""
import json,re,sys,os
D=json.load(open(sys.argv[1]));Y=D['yomi'];Y.update({'岐':['ギ'],'阪':['サカ'],'滋':['シ'],'媛':['ひめ']})
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'src','kan');G={c:int(k) for k,v in D['g'].items() for c in v}
H=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
dk=str.maketrans('かきくけこさしすせそたちつてとはひふへほ','がぎぐげござじずぜぞだぢづでどばびぶべぼ');hk=str.maketrans('はひふへほ','ぱぴぷぺぽ')
def var(y):
    o={y,y[0].translate(dk)+y[1:],y[0].translate(hk)+y[1:]}
    return o|{x[:-1]+'っ' for x in o if len(x)>1 and x[-1] in 'つちくき'}
bad=0;n=0;seen={}
for g in range(1,7):
    L=[l.split('|') for l in open(f'{R}/g{g}.txt',encoding='utf-8').read().split('\n') if l.strip()];cs=[l[0] for l in L]
    if ''.join(cs)!=D['g'][str(g)]:print(g,'字の並び',set(D['g'][str(g)])^set(cs));bad+=1
    for c,*P in L:
        ys=Y[c];n+=len(P)
        if len(P)!=len(ys):print(g,c,'数',len(P),ys,P);bad+=1;continue
        if sum(p[0]=='*' for p in P)!=1:print(g,c,'*の数',P);bad+=1
        for y,p in zip(ys,P):
            q=p.lstrip('*').split('!')[0];b=re.findall(r'\[([ぁ-んー]+)\]',q);y2=H(y)
            if len(b)!=1:print(c,'かっこ',p);bad+=1;continue
            k=b[0];on=y!=y2
            ok=k in var(y2) if on else any(v.startswith(k) for v in var(y2)|{y2})
            if ok and not on and len(y2)>len(k) and y2[len(k):]:
                a=q[q.index(']')+1:][:1];z=y2[len(k):][0]
                row='わいうえおっ かきくけこいっ がぎぐげごいっ さしすせそ たちつてとっ なにぬねのん ばびぶべぼん まみむめもん らりるれろっ'.split()
                if a!=z and not any(a in r and z in r for r in row):ok=False
            if not ok:print(g,c,y,p);bad+=1
            t=re.sub(r'\[[^\]]*\]','',q)
            if c in t:print(g,c,'同じ字',p);bad+=1
            u=re.sub(r'([一-龥々]+)\([ぁ-ん]+\)','',t);hi=[x for x in u if '一'<=x<='龥' and G.get(x,9)>g]
            if hi:print(g,c,'上の学年の字',''.join(hi),p);bad+=1
            w=p[0]=='*'
            if w:
                if q in seen:print('同じ書き問題',q,seen[q],c);bad+=1
                seen[q]=c
print('例文',n,'直すところ',bad)
