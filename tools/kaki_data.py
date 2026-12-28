"""書き取りの お手本データを作る。KanjiVG の XML → 1画ごとに等間隔16点（0〜109の座標）
使い方：python3 tools/kaki_data.py kanjivg.xml.gz 字の一覧.json 出力.json
KanjiVG © Ulrich Apel（CC BY-SA 3.0、https://kanjivg.tagaini.net/ ）。加工したこのデータも同じ条件で配る。"""
import gzip,json,re,sys,math
N=16
def sample(d):
    tk=re.findall(r'[A-Za-z]|-?(?:\d+\.\d*|\.\d+|\d+)(?:e-?\d+)?',d);i=0;cmd='';x=y=0;pts=[];lc=None
    def num():
        nonlocal i;v=float(tk[i]);i+=1;return v
    def bez(p0,p1,p2,p3):
        for k in range(1,25):
            t=k/24;a=(1-t)**3;b=3*t*(1-t)**2;c=3*t*t*(1-t);e=t**3;pts.append((a*p0[0]+b*p1[0]+c*p2[0]+e*p3[0],a*p0[1]+b*p1[1]+c*p2[1]+e*p3[1]))
    while i<len(tk):
        if tk[i].isalpha():cmd=tk[i];i+=1
        r=cmd.islower();ox,oy=(x,y) if r else(0,0);C=cmd.upper()
        if C=='M':x,y=ox+num(),oy+num();pts.append((x,y));cmd='l' if r else 'L';lc=None
        elif C=='L':x,y=ox+num(),oy+num();pts.append((x,y));lc=None
        elif C=='H':x=ox+num();pts.append((x,y));lc=None
        elif C=='V':y=oy+num();pts.append((x,y));lc=None
        elif C in'CS':
            if C=='C':a=(ox+num(),oy+num())
            else:a=(2*x-lc[0],2*y-lc[1]) if lc else (x,y)
            b=(ox+num(),oy+num());e=(ox+num(),oy+num());bez((x,y),a,b,e);lc=b;x,y=e
        else:raise ValueError(cmd+' '+d)
    return pts
def even(p,n=N):
    L=[0]
    for a,b in zip(p,p[1:]):L.append(L[-1]+math.dist(a,b))
    out=[];j=0
    for k in range(n):
        t=L[-1]*k/(n-1)
        while j<len(p)-2 and L[j+1]<t:j+=1
        s=L[j+1]-L[j];f=(t-L[j])/s if s else 0;out.append((p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f))
    return out
def load(xml,chars):
    s=gzip.open(xml,'rt',encoding='utf-8').read();o={}
    for m in re.finditer(r'<kanji id="kvg:kanji_([0-9a-f]+)">(.*?)</kanji>',s,re.S):
        c=chr(int(m[1],16))
        if c in chars:o[c]=[[round(v) for q in even(sample(d)) for v in q] for d in re.findall(r'<path[^>]* d="([^"]+)"',m[2])]
    return o
if __name__=='__main__':
    ch=set(json.load(open(sys.argv[2])));o=load(sys.argv[1],ch);print(len(ch),len(o),'なし',''.join(ch-set(o)));json.dump(o,open(sys.argv[3],'w'),ensure_ascii=False,separators=(',',':'))
