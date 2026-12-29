src=open('/tmp/rs/fm.py',encoding='utf-8').read(); exec(src[:src.index("S,o,e=ch('500','/start s_fb')")])
import re; now=int(time.time()*1000); H_=36e5; h=time.gmtime(time.time()+19800).tm_hour
def pt():
    open(LOG,'w').close(); r=subprocess.run(['node','-r','/tmp/rs/pre2.js',W+'/iv.js','tick'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}); L=[json.loads(l) for l in open(LOG)]
    return [(str(b.get('chat_id')),b.get('text') or '',json.dumps(b.get('reply_markup') or '',ensure_ascii=False)) for m,b in L if m=='sendMessage'],[l for l in r.stdout.split('\n') if 'PIPE' in l],r.stderr[:300]
d=db(); d['botWait/801']={'st':'haan','code':'C1','name':'मीना देवी','haanAt':now-22*H_}; d['invites/C1']={'used':False,'exp':now+5*24*H_,'name':'मीना'}
d['botWait/802']={'st':'haan','code':'C2','name':'सीता','haanAt':now-22*H_}; d['invites/C2']={'used':True,'exp':now+H_}
d['botWait/803']={'st':'haan','code':'C3','name':'गीता','haanAt':now-2*H_}; d['invites/C3']={'used':False,'exp':now+5*24*H_}
d['botWait/804']={'st':'haan','code':'C4','name':'राधा','haanAt':now-90*H_}; d['secrets/tg_u4']={'chat':'804'}
d['botWait/805']={'st':'haan','code':'C5','name':'लता','haanAt':now-300*H_,'plN':2,'plAt':now-60*H_}; d['invites/C5']={'used':False,'exp':now-H_}
json.dump(d,open(FDB,'w'))
S,k,e=pt(); print(k,e)
if 10<=h<19:
    ok('फ़ॉर्म वाला बटन','web_app' in K(S,'801') and 'फ़ॉर्म बाकी' in T(S,'801'),S); ok('नंबर वाला','request_contact' in K(S,'802') and 'web_app' not in K(S,'802'),S); ok('2 घंटे वाले को अभी नहीं',not T(S,'803')); ok('जुड़े हुए को नहीं',not T(S,'804')); ok('दो बार के बाद मालिक को','लता' in T(S,'100') and 'fm:bt:805' in K(S,'100') and not T(S,'805'),S)
    S,k,e=pt(); ok('3 घंटे तक दोबारा नहीं',not T(S,'801') and 'ABHI' in str(k),k)
S,o,e=ch('100','पाइपलाइन'); print(T(S,'100')); ok('बोर्ड','सीढ़ी' not in '' and '2️⃣' in T(S,'100') and 'गीता' in T(S,'100') and 'pl:y' in K(S,'100'),[S,e]); S,o,e=ch('100',cb='pl:y'); ok('अभी याद दिलाओ: 3 घंटे वाला नियम',not T(S,'801') and not T(S,'803'),S); d=db(); d['botWait/803']['haanAt']=now-5*H_; json.dump(d,open(FDB,'w')); S,o,e=ch('100',cb='pl:y'); ok('दबाने पर गया','web_app' in K(S,'803'),S)
S,o,e=ch('201',cb='pl:b'); ok('दूसरे को नहीं','पाइपलाइन' not in T(S,'201'),S); S,o,e=ch('100','बोर्ड'); ok('बोर्ड में बटन','pl:b' in K(S,'100'),S); print(P,F)
