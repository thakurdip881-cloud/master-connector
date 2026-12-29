import re
src=open('/tmp/rs/t.py',encoding='utf-8').read(); exec(src[:src.index('# बंद हालत')])
import time
now=int(time.time()*1000)
def tick():
    open(LOG,'w').close(); r=subprocess.run(['node','-r','/tmp/rs/pre.js',W+'/iv.js','tick'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'})
    L=[json.loads(l) for l in open(LOG)]; return [(str(b.get('chat_id')),b.get('text') or '') for m,b in L if m=='sendMessage'],[l for l in r.stdout.split('\n') if 'KHABAR' in l],r.stderr[:300]
d=db(); d['meta/malik']={}   # @WorkforhomeIndia अभी नहीं जुड़ा
json.dump(d,open(FDB,'w'))
d=db(); d['botWait/iv_700']={'iv':'on','k':'l','i':4,'j':{'नाम':'गीता देवी','मोबाइल':'9876501234','जगह':'लखनऊ','भाषा':'हिंदी'},'at':now}; json.dump(d,open(FDB,'w'))
d=db(); print(d['botWait/iv_700'].get('i'),d['botWait/iv_700'].get('j')); d['botWait/iv_700']['at']=now-30*60000; d['wreq/lead_1']={'kind':'lead','name':'मीना','phone':'9000000001','text':'नमस्ते, काम चाहिए','status':'new','at':now-3600000}; d['wreq/lead_2']={'kind':'lead','name':'पुराना','text':'x','status':'new','at':now-9*864e5}; json.dump(d,open(FDB,'w'))
S,k,e=tick(); t='\n'.join(x[1] for x in S if x[0]=='100' and 'नए लोग, जिनका' in x[1]); ok('अधूरा और नया दोनों मालिक को','गीता देवी' in t and 'लखनऊ' in t and 'मीना' in t and 'पुराना' not in t,[S,k,e]); print(k,'\n',t[:400])
S,k,e=tick(); ok('दोबारा वही नहीं भेजा',not any('नए लोग, जिनका' in x[1] for x in S),[S,k])
ok('log में नाम नहीं','गीता' not in ' '.join(k) and '98765' not in ' '.join(k),k)
# मालिक का सही खाता START करे
open(LOG,'w').close(); uid[0]+=1; json.dump({'ok':True,'result':[{'update_id':uid[0],'message':{'message_id':1,'text':'/start','from':{'id':900,'first_name':'D','username':'WorkforhomeIndia'},'chat':{'id':900,'type':'private'}}}]},open(W+'/upd.json','w'))
r=subprocess.run(['node','-r','/tmp/rs/pre.js',W+'/iv.js'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}); L=[json.loads(l) for l in open(LOG)]; S=[(str(b.get('chat_id')),b.get('text') or '') for m,b in L if m=='sendMessage']
ok('सही खाता जुड़ा',db()['secrets/tg_'+OW]['chat']=='900',[S,r.stderr[:300]]); S2,k,e=tick(); al=S+S2; ok('पुराने नए लोग सही खाते पर पहुँचे',any(x[0]=='900' and 'गीता देवी' in x[1] for x in al),al)
print(P,'ठीक',F,'गलत')
