src=open('/tmp/rs/t.py',encoding='utf-8').read(); exec(src[:src.index('# बंद हालत')].replace('/tmp/rs/pre.js','/tmp/rs/pre2.js'))
import shutil,time
shutil.copy('/home/claude/master-connector/data/chp.json',W+'/chp.json'); NODE={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}
def tick():
    open(LOG,'w').close(); r=subprocess.run(['node','-r','/tmp/rs/pre2.js',W+'/iv.js','tick'],capture_output=True,text=True,env=NODE); L=[json.loads(l) for l in open(LOG)]
    return [(str(b.get('chat_id')),b.get('text') or '') for m,b in L if m=='sendMessage'],[l for l in r.stdout.split('\n') if 'CHP' in l],r.stderr[:300]
def CH(S): return [(c,t) for c,t,*_ in S if c.startswith('-100')]
S,o,e=ch('100',cb='cp:b'); ok('ख़ाली बोर्ड','कोई चैनल नहीं' in T(S,'100'),[S,o,e]); S,o,e=ch('100',cb='cp:on'); ok('बिना चैनल चालू नहीं','पहले चैनल' in T(S,'100') and not db().get('meta/chp',{}).get('on'),S)
d=db(); 
for i in range(1,5): d['meta/chan_-10%d'%(i*111)]={'title':'चैनल %d'%i,'adm':i<4}
d['meta/purane']={'t':int(time.time()*1000),'v':2}; json.dump(d,open(FDB,'w'))
S,k,e=tick(); ok('बंद हो तो घड़ी कुछ नहीं भेजती',not [x for x in S if x[0].startswith('-10')] and 'PUCHHA' in str(k) and 'cp:on' not in '' and 'तैयार है' in T([(c,t,'') for c,t in S],'100'),[S,k,e]); S,k,e=tick(); ok('बटन एक ही बार','BAND' in str(k) and not [x for x in S if 'चैनल इंजन' in x[1]],[S,k])
S,o,e=ch('201',cb='cp:on'); ok('दूसरा चालू नहीं कर सकता',not db().get('meta/chp',{}).get('on') and not S,S)
S,o,e=ch('100',cb='cp:on'); C=[(c,t) for c,t,_ in S if c.startswith('-10')]; ok('3 चैनल पर गई, चौथे पर नहीं',len(C)==3,[S,e]); ok('तीनों अलग',len({t for _,t in C})==3,C); ok('बोर्ड में हाल','🟢 चालू' in T(S,'100') and T(S,'100').count(': 1 पोस्ट')==3,T(S,'100')); print(T(S,'100'))
S,k,e=tick(); ok('उसी समय दोबारा नहीं',not [x for x in S if x[0].startswith('-10')],[S,k])
d=db(); d['meta/chp']['k']='पुराना'; d['meta/chp']['per']=10; json.dump(d,open(FDB,'w')); S,k,e=tick(); n=len([x for x in S if x[0].startswith('-10')]); h=time.gmtime(time.time()+19800).tm_hour; ok('अगले समय पर खुद गई',n==(3 if 7<=h<21 else n),[n,k,e]); print(k)
S,o,e=ch('100',cb='cp:t:-10111'); ok('एक रोका','रोका हुआ' in T(S,'100'),T(S,'100')); S,o,e=ch('100',cb='cp:abhi'); ok('बाकी 2 पर',len([x for x in S if x[0].startswith('-10')])==2,S)
S,o,e=ch('100','पोस्ट जोड़ो आज रात 8 बजे नया वीडियो आएगा'); ok('अपनी पोस्ट जुड़ी','अपनी पोस्ट: 1' in T(S,'100'),[S,o,e]); S,o,e=ch('100',cb='cp:abhi'); ok('पहले अपनी गई',all('नया वीडियो' in t for c,t,_ in S if c.startswith('-10')),S)
S,o,e=ch('100',cb='cp:meri'); ok('देखी','cp:x:0' in str(S),S); S,o,e=ch('100',cb='cp:x:0'); ok('हटाई','अपनी पोस्ट: 0' in T(S,'100'),S); S,o,e=ch('100',cb='cp:n10'); ok('दिन में 10 चुना','दिन में 10' in T(S,'100'),S)
S,o,e=ch('100','चैनल इंजन'); ok('बोलकर खुला','📢 चैनल इंजन' in T(S,'100'),S); S,o,e=ch('100','चैनल जोड़ो'); ok('पुराना जोड़ो वाला वैसा ही','request_chat' in str(S),S); S,o,e=ch('201','पोस्ट जोड़ो हैलो सब'); ok('दूसरे की पोस्ट नहीं जुड़ती',not db()['meta/chp'].get('apni'),S)
S,o,e=ch('100','बोर्ड'); ok('बोर्ड में बटन','cp:b' in str(S),S); S,o,e=ch('100',cb='cp:off'); ok('रोका',db()['meta/chp']['on'] is False,S); print(P,F)
j=json.load(open(W+'/chp.json')); j['din'][time.strftime('%m-%d',time.gmtime(time.time()+19800))]=['ख़ास 1','ख़ास 2','ख़ास 3']; json.dump(j,open(W+'/chp.json','w'),ensure_ascii=False)
S,o,e=ch('100',cb='cp:abhi'); X=[t for c,t,_ in S if c.startswith('-10')]; ok('ख़ास दिन की पोस्ट',X and all('ख़ास' in t for t in X) and len(set(X))==len(X),[X,e]); print(P,F)
