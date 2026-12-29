import re,json,base64
from playwright.sync_api import sync_playwright
R='/home/claude/master-connector/'; s=open(R+'index.html',encoding='utf-8').read()
i=s.index('async function showJoin(){'); j=s.index('\ndocument.addEventListener("click", e => { const g=e.target.closest(".golive")',i); fn=s[i:j]
css=''.join(re.findall(r'<style[^>]*>(.*?)</style>',s,re.S)); 
def html(inv): return '''<!doctype html><html lang="hi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''</style><body><nav id="nav"></nav><span id="who"></span><button id="logoutBtn"></button><main id="app"></main><script>'''+open(R+'jodform.js',encoding='utf-8').read()+'''</script><script>
const $=q=>document.querySelector(q),app=$("#app"),nav=$("#nav"),JOIN_CODE="abcdefghijklmnopqrst",db={},clearSubs=()=>{},esc=t=>String(t),DIYA=()=>"",ID_TYPES={aadhaar:"आधार",pan:"PAN"},GOOGLE_ON=false,firebaseConfig={},MOB_DOMAIN="x",APK_URL="https://a/b.apk",APKW=1;
window.TO=[];window.WR=[];const toast=t=>TO.push(t),toD=x=>x,mobDigits=t=>{const d=String(t).replace(/\\D/g,"");return /^[6-9]\\d{9}$/.test(d)?d:""},ageYears=d=>(Date.now()-Date.parse(d))/315576e5,errMsg=e=>String(e),wcSay=()=>{},serverTimestamp=()=>1,updateDoc=async()=>{},doc=(d,c,i)=>c+"/"+i,getDoc=async()=>({exists:()=>true,data:()=>('''+json.dumps(inv,ensure_ascii=False)+''')}),initializeApp=()=>({}),getAuth=()=>({}),signOut=async()=>{},deleteApp=async()=>{},getFirestore=()=>({}),createUserWithEmailAndPassword=async()=>({user:{uid:"U1"}}),writeBatch=()=>({update:(p,v)=>WR.push([p,v]),set:(p,v)=>WR.push([p,v]),commit:async()=>{}}),shrink=async()=>"data:image/jpeg;base64,AAAA";window.fetch=async()=>({json:async()=>({})});
'''+fn+'''
showJoin();</script></body></html>'''
P=F=0
def ok(n,c,x=''):
    global P,F
    if c: P+=1; print('✅',n)
    else: F+=1; print('❌',n,str(x)[:600])
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='); open('/tmp/pj/s.png','wb').write(png)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); 
    def pg(inv,loc='hi-IN'):
        c=b.new_context(viewport={'width':400,'height':860},locale=loc,permissions=['camera','microphone']); p=c.new_page(); p.er=[]; p.on('pageerror',lambda e:p.er.append(str(e))); c.route('https://join.test/**',lambda r:r.fulfill(body=html(inv),content_type='text/html')); p.goto('https://join.test/?join=x'); p.wait_for_timeout(500); return p
    exp=4e12
    p=pg({'used':False,'exp':exp,'trial':True,'mobile':'9876500501','name':'मीना देवी','lang':'mr'}); t=p.inner_text('#jodK'); ok('मराठी में, नाम-नंबर भरा','पुढे' in t and p.input_value('#jn')=='मीना देवी' and p.input_value('#jm')=='9876500501',t); p.screenshot(path='/tmp/pj/j1.png')
    ok('पुराना लंबा फ़ॉर्म छिपा',not p.is_visible('#jd') and not p.is_visible('#jgo'))
    p.select_option('#jodL','en'); ok('भाषा बदली','Your full name' in p.inner_text('#jodT')); p.click('#jodNx'); p.fill('#jd','01012015'); p.click('#jodNx'); ok('18 से कम पर रुका','2 / 5' in p.inner_text('#jodT') and 'complete' in p.inner_text('#jodE')); p.fill('#jd',''); p.type('#jd','15081995'); p.screenshot(path='/tmp/pj/j2.png'); p.click('#jodNx'); ok('फ़ोटो','3 / 5' in p.inner_text('#jodT'))
    p.click('#jodNx'); ok('फ़ोटो बिना नहीं','3 / 5' in p.inner_text('#jodT')); 
    with p.expect_file_chooser() as fc: p.click('text=Open camera')
    fc.value.set_files('/tmp/pj/s.png'); p.wait_for_timeout(400); p.evaluate("()=>{const d=new DataTransfer();}"); n=p.evaluate("document.querySelector('#js').files.length"); print('files',n)
    p.click('#jodNx'); p.wait_for_timeout(200); print(p.inner_text('#jodT')); 
    if '4 /' in p.inner_text('#jodT'):
        ok('बोलने की लाइन में नाम','मीना देवी' in p.inner_text('#jodV')); p.click('#jvBtn'); p.wait_for_timeout(9000); p.screenshot(path='/tmp/pj/j3.png'); p.click('#jvBtn'); p.wait_for_timeout(1200); print(p.inner_text('#jvHint')); p.click('#jodNx'); p.wait_for_timeout(200); ok('आख़िरी कदम','5 / 5' in p.inner_text('#jodT'),p.inner_text('#jodE')); p.click('#jgo'); ok('सहमति बिना नहीं',p.evaluate("TO.length")==1); p.check('#jc'); p.screenshot(path='/tmp/pj/j4.png'); p.click('#jgo'); p.wait_for_timeout(1200); t=p.inner_text('#app'); ok('जमा, अंग्रेज़ी में','Done' in t and '9876500501' in t and 'Share my number' in t,t); w=p.evaluate("WR.map(x=>x[0])"); ok('वही रिकॉर्ड',w==['invites/abcdefghijklmnopqrst','users/U1','kyc/U1','kycVideo/U1'],w); p.screenshot(path='/tmp/pj/j5.png')
    ok('गलती नहीं',not p.er,p.er)
    q=pg({'used':False,'exp':exp,'trial':True,'mobile':'9876500501'},'en-US'); ok('भाषा न पता हो तो फ़ोन वाली','One last form' in q.inner_text('#jodH'))
    q=pg({'used':False,'exp':exp,'trial':False,'mobile':'9876500501'}); ok('पूरा (दूसरी सीढ़ी) वाला फ़ॉर्म नहीं बदला',q.query_selector('#jodK') is None and q.is_visible('#jad'))
    q=pg({'used':False,'exp':exp,'trial':True,'lang':'ur','name':'सीमा'}); q.screenshot(path='/tmp/pj/j6.png'); b.close()
print(P,'ठीक',F,'गलत')
