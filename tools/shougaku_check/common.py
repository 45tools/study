import http.server,threading,os,sys,json,datetime
from playwright.sync_api import sync_playwright
NEW=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));OLD=os.environ.get('OLD') or os.path.expanduser('~/projects/45tools/study');O=os.environ.get('SHOT','/tmp/study-shot');os.makedirs(O,exist_ok=True);root={'d':NEW};bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): return os.path.join(root['d'],p.split('?')[0].lstrip('/') or 'index.html')
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);U=f'http://127.0.0.1:{srv.server_port}/';threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,c,x=''):
    print('OK' if c else 'NG',n,'' if c else x,flush=True);c or bad.append(n)
def ctx(b,w=390,h=844,er=None,**k):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,locale=k.pop('locale','ja-JP'),timezone_id='Asia/Tokyo',**k);g=c.new_page();g.set_default_timeout(8000)
    if er is not None:g.on('pageerror',lambda e:er.append(str(e)))
    return c,g
def write(g,rev=False,drop=False):
    S=g.evaluate("(async()=>{await ELE.load();return ELE.KD()[Z.q.o.c]})()");S=[[(s[i],s[i+1]) for i in range(0,32,2)] for s in S]
    if rev:S=S[::-1]
    if drop:S=S[:-1]
    bx=g.query_selector('#kc').bounding_box();f=lambda q:(bx['x']+q[0]/109*bx['width'],bx['y']+q[1]/109*bx['height'])
    for s in S:
        g.mouse.move(*f(s[0]));g.mouse.down();[g.mouse.move(*f(q)) for q in s[1:]];g.mouse.up()
    g.click('#kOk');g.wait_for_timeout(80)
def end():
    print('すべてOK' if not bad else f'NG {len(bad)} {bad}',flush=True);os._exit(bool(bad))
