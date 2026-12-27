import re,html,subprocess,sys,time
def sh(*a): return subprocess.run(['adb','shell',*a],capture_output=True,text=True).stdout
def nodes():
    for k in range(5):
        o=nodes_()
        if not any("isn't responding" in n[0] for n in o): return o
        w=[n for n in o if n[0].strip()==('Wait' if k<2 else 'Close app')]; print('होम-स्क्रीन अटका, हटाया'); tap(w[0][2]) if w else sh('input','keyevent','4'); time.sleep(4); sh('monkey','-p','com.dip.partner','-c','android.intent.category.LAUNCHER','1'); time.sleep(12)
    return o
def nodes_():
    sh('uiautomator','dump','/sdcard/u.xml'); x=subprocess.run(['adb','exec-out','cat','/sdcard/u.xml'],capture_output=True).stdout.decode('utf-8','ignore'); o=[]
    for q in re.findall(r'<node[^>]*>',x):
        g=lambda k:html.unescape((re.search(k+r'="([^"]*)"',q) or [0,''])[1]); b=list(map(int,re.findall(r'\d+',g('bounds'))))
        if len(b)==4 and b[3]>b[1]: o.append((g('text')+' '+g('content-desc'),g('class'),b))
    return o
def tap(b): sh('input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2))
c,a=sys.argv[1],sys.argv[2]
if c=='tap':
    for k in range(9):
        L=[n for n in nodes() if a in n[0] and n[2][3]<2330]
        if L: L.sort(key=lambda n:len(n[0])); tap(L[0][2]); print('दबाया',a,L[0][2]); break
        sh('input','swipe','540','1800','540','900','400'); time.sleep(1)
    else: print('नहीं मिला',a)
if c=='type':
    L=[n for n in nodes() if 'EditText' in n[1]]
    if not L: print('खाना नहीं मिला',[n[0] for n in nodes()][:30]); sys.exit()
    n=L[int(sys.argv[3]) if len(sys.argv)>3 else -1]; tap(n[2]); time.sleep(3); sh('input','text',a.replace(' ','%s')); time.sleep(4); print('लिखा',a)
if c=='text': print(' | '.join(n[0].strip() for n in nodes() if n[0].strip())[:int(a)])
