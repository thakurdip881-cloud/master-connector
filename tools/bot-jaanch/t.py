import json,os,subprocess
W='/tmp/rs/run'; os.makedirs(W,exist_ok=True); FDB=W+'/db.json'; LOG=W+'/log'; PIC=W+'/pic.png'
P=F=0; uid=[1000]
def ok(n,c,x=''):
    global P,F
    if c: P+=1; print('✅',n)
    else: F+=1; print('❌',n,str(x)[:700])
src=open('/tmp/rs/iv.js',encoding='utf-8').read().replace('https://cdn.jsdelivr.net/npm/@fontsource/baloo-2','X'); 
src=open('/tmp/rs/iv.js',encoding='utf-8').read().replace('src:url("+PKF+f+"/files/"','src:url(file:///home/claude/poster/fontsource-"+f+(f==="mukta"?"-6.0.0":"-6.0.1")+"/package/files/"'); open(W+'/iv.js','w',encoding='utf-8').write(src)
db=lambda:json.load(open(FDB))
OW='Y7u25ODNNLOFBiiePyM7oR7Ts6n2'
json.dump({'secrets/tg_'+OW:{'chat':'100'},'meta/malik':{'uid':'100'}},open(FDB,'w'))
def ch(c,t=None,cb=None):
    open(LOG,'w').close(); uid[0]+=1; fr={'id':int(c),'first_name':'आदमी'+c}; 
    if c=='201': fr['username']='ravi_x'
    u={'update_id':uid[0]}; 
    if cb: u['callback_query']={'id':'1','data':'iv:'+cb,'from':fr,'message':{'message_id':1,'chat':{'id':int(c),'type':'private'}}}
    else: u['message']={'message_id':1,'text':t,'from':fr,'chat':{'id':int(c),'type':'private'}}
    json.dump({'ok':True,'result':[u]},open(W+'/upd.json','w'))
    r=subprocess.run(['node','-r','/tmp/rs/pre.js',W+'/iv.js'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}); 
    L=[json.loads(l) for l in open(LOG)]; S=[(str(b.get('chat_id')),b.get('text') or b.get('caption') or '',json.dumps(b.get('reply_markup') or '',ensure_ascii=False)) for m,b in L if m in('sendMessage','sendPhoto')]
    return S,r.stdout.strip().split('\n')[-1],r.stderr[:300]
def T(S,c): return '\n'.join(t for x,t,k in S if x==c)
# बंद हालत
S,o,e=ch('200','/start rishta'); ok('बंद हो तो नया आदमी अंदर नहीं','अभी शुरू नहीं' in T(S,'200') and o=='SAB',[S,o,e])
S,o,e=ch('200','/start dukan'); ok('पोस्टर भी बंद','अभी शुरू नहीं' in T(S,'200'),[S,e])
S,o,e=ch('200','रिश्ता'); ok('बंद हो तो शब्द आगे जाने दिया',o!='SAB' or not any('💍' in t for _,t,_ in S),[S,o])
S,o,e=ch('100','बोर्ड'); ok('मालिक के बोर्ड में दोनों बटन',any('pk:b' in k and 'rs:b' in k for _,_,k in S),[S,e])
S,o,e=ch('100',cb='rs:b'); ok('मालिक को खुला','रिश्ता' in T(S,'100'),[S,e]); S,o,e=ch('100',cb='rs:o:1'); ok('चालू','🟢' in T(S,'100'),[S,e])
S,o,e=ch('200',cb='rs:o:0'); ok('दूसरा बंद नहीं कर सकता',db()['meta/rishta']['on'] is True,S)
S,o,e=ch('200',cb='rs:m'); ok('दूसरे को गिनती नहीं',not S,S)
def bharo(c,main,ch_,umar,pehle,bac,sh,ka,uk,bok,baat,start='/start rishta'):
    ch(c,start); ch(c,cb='rs:n'); ch(c,cb='rs:q:0:%d'%main); ch(c,cb='rs:q:1:%d'%ch_); r=ch(c,umar); 
    if 'नहीं रखा' in T(r[0],c): return r
    ch(c,cb='rs:q:3:%d'%pehle); ch(c,cb='rs:q:4:%d'%bac); ch(c,sh); ch(c,ka); ch(c,cb='rs:q:7:%d'%uk); ch(c,cb='rs:q:8:%d'%bok); return ch(c,baat)
S,o,e=ch('300',cb='rs:l'); L=[w for w in T(S,'300').split() if 'rishta_' in w][0]; ok('दीदी का लिंक',len(L.split('rishta_')[1])>=6,L)
S,o,e=bharo('200',0,0,'३४',0,2,'लखनऊ','सिलाई',4,0,'सादा जीवन पसंद है',start='/start '+L.split('start=')[1]); ok('महिला का कार्ड बना','कार्ड बन गया' in T(S,'200') and '34 साल' in T(S,'200'),[S,e]); ok('मालिक को सिर्फ़ गिनती','कुल 1' in T(S,'100') and 'लखनऊ' not in T(S,'100'),S)
S,o,e=ch('300',cb='rs:l'); ok('दीदी को गिनती 1','जुड़े: 1' in T(S,'300') and 'लखनऊ' not in T(S,'300'),S)
S,o,e=bharo('209',1,1,'19',0,0,'','',0,0,''); ok('21 से कम को मना, रिकॉर्ड नहीं','botWait/rs_209' not in db(),S)
S,o,e=bharo('201',1,1,'38',3,0,'कानपुर','ड्राइवर',1,0,'मेहनती हूँ'); ok('पुरुष का कार्ड','तलाक़ बाकी' in T(S,'201'),[S,e])
bharo('202',1,1,'55',1,0,'आगरा','दुकान',1,1,'शांत स्वभाव')
S,o,e=ch('201',cb='rs:d'); ok('जोड़ी मिली, नाम नहीं','34 साल' in T(S,'201') and 'आदमी200' not in json.dumps(S,ensure_ascii=False) and '200' not in S[0][2],S); rid=db()['botWait/rs_200']['rid']; r1=db()['botWait/rs_201']['rid']
S,o,e=ch('202',cb='rs:d'); ok('बच्चों को मना वाले को नहीं दिखी','नई जोड़ी नहीं' in T(S,'202'),S)
S,o,e=ch('202',cb='rs:h:'+rid); ok('बिना देखे भेज नहीं सकता',not S,S)
S,o,e=ch('201',cb='rs:h:'+rid); ok('सामने वाले को ख़बर, नाम नहीं','38 साल' in T(S,'200') and 'ravi' not in json.dumps(S),S)
S,o,e=ch('202',cb='rs:y:'+rid); ok('झूठी हाँ से नाम नहीं खुलता',not any('ravi' in t or 'दोनों' in t for _,t,_ in S),S)
S,o,e=ch('200',cb='rs:y:'+r1); ok('दोनों की हाँ पर नाम खुला','@ravi_x' in T(S,'200') and 'आदमी200' in T(S,'201') and 'पैसे कोई माँगे' in T(S,'201'),S)
S,o,e=ch('200',cb='rs:n'); [ch('200',cb=x) for x in('rs:q:0:0','rs:q:1:0')]; S,o,e=ch('200','पता नहीं'); ok('ग़लत उम्र पर फिर पूछा','गिनती' in T(S,'200'),S); S,o,e=ch('200',cb='rs:z'); ok('बीच में छोड़ा तो पुराना कार्ड बचा',db()['botWait/rs_200']['rs']=='on' and db()['botWait/rs_200']['j']['umar']==34,db()['botWait/rs_200'])
ch('203','/start rishta'); ch('203',cb='rs:n'); [ch('203',cb=x) for x in('rs:q:0:1','rs:q:1:1')]; ch('203','30'); [ch('203',cb=x) for x in('rs:q:3:2','rs:q:4:0')]; S,o,e=ch('203','9876543210 लखनऊ'); ok('नंबर लिखना रोका','नहीं लिख सकते' in T(S,'203'),S)
d=db(); d['botWait/rs_202']['shi']=['a','b']; d['botWait/rs_201']['dekhe'].append(d['botWait/rs_202']['rid']); json.dump(d,open(FDB,'w')); S,o,e=ch('201',cb='rs:s:'+d['botWait/rs_202']['rid']); ok('3 शिकायत पर बंद',db()['botWait/rs_202']['rs']=='band',S)
S,o,e=ch('200',cb='rs:xx'); d=db(); ok('हटाओ पर सब गया','botWait/rs_200' not in d and not any(k.startswith('botWait/rl_') for k in d),list(d))
S,o,e=ch('201','मिटाओ'); ok('"मिटाओ" से भी गया','botWait/rs_201' not in db(),S)
# पोस्टर
ch('100',cb='pk:o:1'); S,o,e=ch('400','/start dukan'); ok('पोस्टर खुला','पूरा आपका' in T(S,'400') and 'मालिक' not in T(S,'400'),S); S,o,e=ch('400',cb='pk:t:0'); ch('400','गीता सिलाई सेंटर'); S,o,e=ch('400','सट्टा का काम'); ok('ग़लत चीज़ रोकी','नहीं छाप' in T(S,'400'),S); ch('400','सूट सिलाई, ब्लाउज़, फ़ॉल पीको, <b>परदे</b>'); 
if os.path.exists(PIC): os.remove(PIC)
S,o,e=ch('400','98xxxxxx21, गांधी चौक, लखनऊ'); ok('पोस्टर बनकर गया','तैयार' in T(S,'400') and os.path.exists(PIC),[S,e]); os.path.exists(PIC) and os.replace(PIC,W+'/p0.png')
ch('401','पोस्टर'); ch('401',cb='pk:t:1'); ch('401','श्री गणेश किराना एवं जनरल स्टोर, पुराना बाज़ार'); ch('401','आटा, दाल, चावल, तेल पर ₹50 तक की छूट, 500 से ऊपर के सामान पर घर तक मुफ़्त पहुँचाना, आज शाम तक'); S,o,e=ch('401','98xxxxxx45, स्टेशन रोड, बस अड्डे के सामने, कानपुर'); ok('लंबे नाम वाला भी','तैयार' in T(S,'401'),[S,e]); os.path.exists(PIC) and os.replace(PIC,W+'/p1.png')
S,o,e=ch('400',cb='pk:l'); ok('आगे भेजने वाला संदेश','start=dukan' in T(S,'400'),S)
S,o,e=ch('500','/start sarthi'); ok('पुराना सारथी वाला रास्ता वैसा ही',db().get('botWait/iv_500',{}).get('iv')=='on',[S,e])
S,o,e=ch('100','फ़ॉर्म'); ok('पुराना फ़ॉर्म वैसा ही','डेटा जमा' in T(S,'100'),[S,e])
print(P,'ठीक',F,'गलत')
