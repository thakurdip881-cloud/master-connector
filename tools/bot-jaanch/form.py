src=open('/tmp/rs/t.py',encoding='utf-8').read(); exec(src[:src.index('# बंद हालत')].replace('/tmp/rs/pre.js','/tmp/rs/pre2.js').replace("'आदमी'+c","'मीना देवी' if c=='501' else 'आदमी'+c"))
import time
now=int(time.time()*1000); K=lambda S,c:' '.join(k for x,t,k in S if x==c)
def con(c,ph,uidn=None):
    open(LOG,'w').close(); uid[0]+=1; json.dump({'ok':True,'result':[{'update_id':uid[0],'message':{'message_id':1,'contact':{'phone_number':ph,'user_id':uidn or int(c)},'from':{'id':int(c),'first_name':'आदमी'+c},'chat':{'id':int(c),'type':'private'}}}]},open(W+'/upd.json','w'))
    r=subprocess.run(['node','-r','/tmp/rs/pre2.js',W+'/iv.js'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}); L=[json.loads(l) for l in open(LOG)]
    return [(str(b.get('chat_id')),b.get('text') or '',json.dumps(b.get('reply_markup') or '',ensure_ascii=False)) for m,b in L if m=='sendMessage'],r.stdout.strip().split('\n')[-1],r.stderr[:300]
def tick():
    open(LOG,'w').close(); r=subprocess.run(['node','-r','/tmp/rs/pre2.js',W+'/iv.js','tick'],capture_output=True,text=True,env={**os.environ,'NODE_PATH':'/tmp/rs/node_modules','FDB':FDB,'TLOG':LOG,'PIC':PIC,'RUNNER_TEMP':W,'TG':'x'}); L=[json.loads(l) for l in open(LOG)]
    return [(str(b.get('chat_id')),b.get('text') or '','') for m,b in L if m=='sendMessage'],[l for l in r.stdout.split('\n') if 'FORM' in l or 'KHABAR' in l],r.stderr[:300]
S,o,e=ch('500','/start s_fb'); ok('आते ही मालिक को ख़बर, बात के बटन के साथ','नया आदमी आया' in T(S,'100') and 'Facebook' in T(S,'100') and 'fm:bt:500' in K(S,'100'),S); ok('भाषा पहले, 10 बटन',K(S,'500').count('fm:l:')==10 and o=='SAB',[S,o,e])
S,o,e=ch('500',cb='fm:l:en'); ok('अंग्रेज़ी में क्यों और फ़ायदा','Why fill it' in T(S,'500') and 'fm:q' in K(S,'500'),[S,e])
S,o,e=ch('500','Ravi Kumar'); ok('18+ से पहले जवाब नहीं लेता','Why fill it' in T(S,'500'),S)
S,o,e=ch('500',cb='fm:y'); ok('नाम पूछा','name' in T(S,'500'),S)
for z in ('✅ हाँ, 18 या ज़्यादा, शुरू करो','9876543210','hello','मुझे काम चाहिए','✅ I am 18 or older, start'):
    S,o,e=ch('500',z); ok('नाम में नहीं चला: '+z[:18],'only your name' in T(S,'500') and not db()['botWait/fm_500']['A'].get('n'),S)
S,o,e=ch('500','Ravi Kumar'); ok('नंबर का बटन','request_contact' in K(S,'500'),S)
S,o,e=ch('500','Number wrong hai'); ok('गलत नंबर','10 digits' in T(S,'500'),S)
S,o,e=ch('500','how much will I earn?'); ok('बीच में सवाल → AI, फ़ॉर्म नहीं टूटा','fm:back' in K(S,'500') and not db()['botWait/fm_500']['A'].get('m'),[S,e])
S,o,e=con('500','919876500500'); ok('शहर पूछा','city' in T(S,'500'),S)
S,o,e=ch('500','Lucknow'); ok('साइट और काम लिंक से पता, सीधे पूरा','Done' in T(S,'500') and 'N001' in T(S,'500'),S); ok('मालिक को पूरा कार्ड','N001' in T(S,'100') and 'Facebook' in T(S,'100') and 'fm:bt:500' in K(S,'100') and 'fm:roko:500' in K(S,'100') and '?join=' in T(S,'500') and 'यहाँ लौट' not in T(S,'500') and 'Lucknow' in T(S,'100'),S)
d=db(); ok('रिकॉर्ड',d['wreq/lead_fm_500']['type']=='s' and d['wreq/lead_fm_500']['src']=='fb' and d['botWait/500']['st']=='haan' and [v for k,v in d.items() if k.startswith('invites/')][0]['lang']=='en',d.get('wreq/lead_fm_500'))
ok('सीख वाला कागज़',d['botWait/iv_500']['iv']=='ho' and d['botWait/iv_500']['j']['नाम']=='Ravi Kumar')
S,o,e=ch('500',cb='fm:y'); ok('पुराना बटन दबाया: दोबारा नहीं बना','N001' in T(S,'500') and not T(S,'100'),S)
S,o,e=ch('500','/start sarthi'); ok('दोबारा लिंक: पहुँच चुका','हाँ हो चुकी' in T(S,'500'),S)
# मालिक की हाँ के बाद वाला MAP ठीक है या नहीं ऊपर दिखेगा
S,o,e=ch('501','नमस्ते, काम चाहिए'); ok('बिना लिंक पहला संदेश: फ़ॉर्म और मालिक को बात','fm:l:hi' in K(S,'501') and 'नमस्ते, काम' in T(S,'100') and o=='SAB',[S,o,e])
ch('501',cb='fm:l:bn'); S,o,e=ch('501',cb='fm:y'); ok('Telegram वाला नाम एक बटन में','fm:n' in K(S,'501') and 'আপনার নাম' in T(S,'501'),S)
ch('501',cb='fm:n'); S,o,e=ch('501','৯৮৭৬৫০০৫০১'); ok('बंगाली अंक चले',db()['botWait/fm_501']['A'].get('m')=='9876500501',[S,e])
S,o,e=ch('501','কলকাতা'); ok('क्या चाहिए के 3 बटन',K(S,'501').count('fm:k:')==3,S); S,o,e=ch('501',cb='fm:k:l'); ok('साइट पूछी',K(S,'501').count('fm:s:')==6,S); S,o,e=ch('501',cb='fm:s:yt'); ok('पूरा N002, ऐप का लिंक','N002' in T(S,'501') and 'tour' in K(S,'501'),S)
ch('502','/start'); ch('502',cb='fm:l:hi'); S,o,e=ch('502',cb='fm:u'); ok('18 से कम: कुछ नहीं रखा',not [k for k in db() if k.endswith('502')],[k for k in db() if '502' in k])
ch('503','/start mitra_DIP1234'); ch('503',cb='fm:l:hi'); ch('503',cb='fm:y'); ch('503','गीता देवी'); d=db(); ok('किसके ज़रिए',d['botWait/fm_503']['ref']=='DIP1234'); d['botWait/fm_503']['at']=now-20*60000; json.dump(d,open(FDB,'w'))
S,k,e=tick(); ok('अधूरा भी मालिक तक','गीता देवी मोबाइल नंबर पर रुके' in T(S,'100'),[S,k,e]); print(k)
d=db(); d['botWait/fm_503']['at']=now-4*36e5; json.dump(d,open(FDB,'w')); S,k,e=tick(); h=time.gmtime(time.time()+19800).tm_hour; ok('3 घंटे बाद एक याद',('बाकी है' in T(S,'503'))==(9<=h<20),[h,S]); S,k,e=tick(); ok('दोबारा याद नहीं','बाकी है' not in T(S,'503'),S)
# जुड़े हुए और दर्ज लोग
d=db(); d['users/u1']={'name':'राजू','mobile':'9000000009','role':'worker','active':True}; d['users/u2']={'name':'मोहन','mobile':'9000000008','role':'worker'}; d['secrets/tg_u1']={'chat':'600'}; d['tCustomers/c1']={'name':'सीमा','mobile':'9000000007','city':'पटना'}; json.dump(d,open(FDB,'w'))
S,o,e=ch('600','आज की रिपोर्ट भेज दी'); ok('जुड़े सारथी को फ़ॉर्म नहीं','fm:' not in K(S,'600') and o!='SAB',[S,o]); S,o,e=ch('600','/start'); ok('जुड़े का /start पहले जैसा','fm:' not in K(S,'600'),[S,o])
S,o,e=con('601','9000000008'); ok('दर्ज नंबर: सीधे जोड़ने वाले रास्ते पर',o!='SAB' and not S,[S,o])
ch('602','/start x_ig'); S,o,e=ch('602',cb='fm:id'); ok('ID बनी हुई है वाला बटन','request_contact' in K(S,'602'),S); S,o,e=con('602','9000000007'); ok('फिर नंबर सीधे जुड़ने गया',o!='SAB' and 'botWait/fm_602' not in db(),[S,o])
S,o,e=ch('603','/start malik'); S,o,e=con('603','9111111111'); ok('मालिक वाला रास्ता नहीं टूटा','दर्ज नहीं' in T(S,'603'),[S,o])
S,o,e=ch('604','📊 DIP Master AI चाहिए'); ok('पुराना बटन आगे गया',o!='SAB',[S,o])
# मालिक खुद जाँचे
ch('100','/start x_wa'); ch('100',cb='fm:l:hi'); S,o,e=ch('100',cb='fm:y'); ok('मालिक जाँच सकता है','नाम' in T(S,'100'),S); S,o,e=ch('100','बोर्ड'); ok('बीच में बोर्ड चलता है','fm:list' in K(S,'100'),S); ch('100','दिलीप'); ch('100','9136000000'); ch('100','मुंबई'); S,o,e=ch('100',cb='fm:k:s'); ok('जाँच सूची में नहीं','अपनी जाँच' in T(S,'100') and 'wreq/lead_fm_100' not in db(),S)
S,o,e=ch('100','सूची'); ok('सूची की गिनती','पूरी सूची: 6' in T(S,'100') and 'fm:adh' in K(S,'100'),[S,e]); print(T(S,'100'))
S,o,e=ch('501',cb='fm:list'); ok('दूसरे को सूची नहीं','पूरी सूची' not in T(S,'501'),S); S,o,e=ch('501','सूची'); ok('दूसरे को शब्द से भी नहीं','पूरी सूची' not in T(S,'501'),S)
S,o,e=ch('100',cb='fm:g:n'); ok('सूची चैट में','Ravi Kumar' in T(S,'100') and 'Lucknow' in T(S,'100'),[S,e]); S,o,e=ch('501',cb='fm:g:n'); ok('दूसरे को नहीं','Ravi' not in T(S,'501'),S)
S,o,e=ch('100',cb='fm:links'); ok('6 साइट के लिंक',T(S,'100').count('start=x_')==6,S)
d=db(); d['botWait/iv_700']={'iv':'ruka','k':'s','i':2,'j':{'नाम':'✅ हाँ, 18 या ज़्यादा, शुरू करो','जगह':'Number wrong hai'},'fn':'Make Money','at':now-864e5}; json.dump(d,open(FDB,'w'))
S,o,e=ch('100',cb='fm:adh'); ok('अधूरे लोग, नाम सही','Make Money' in T(S,'100') and '18 या' not in T(S,'100'),S); S,o,e=ch('100',cb='fm:adhh'); ok('भेजा','fm:l:hi' in K(S,'700') and 'भेज दिया' in T(S,'100'),S); S,o,e=ch('100',cb='fm:adhh'); ok('दोबारा वही लोग नहीं',not T(S,'700'),S)
S,o,e=ch('501','मिटाओ'); ok('मिटाओ',not [k for k in db() if k.endswith('_501') and 'ai_' not in k],[k for k in db() if '501' in k])
d=db(); d['botWait/500']['st']='haan'; d['secrets/tg_uR']={'chat':'500'}; d['users/uR']={'name':'Ravi Kumar','mobile':'9876500500','role':'worker','active':True,'createdAt':now}; json.dump(d,open(FDB,'w')); S,k,e=tick(); ok('सीख का दिन 1 गया',(10<=h<=20)==('दिन 1 / 7' in T(S,'500')),[h,S])

# एक साथ लिखना
for i,(m,want) in enumerate([('सीता देवी, 9812345670, लखनऊ, काम करना है',('सीता देवी','9812345670','लखनऊ','s')),('मेरा नाम गीता शर्मा है\n98123 45671\nपटना\nजुड़ना है',('गीता शर्मा','9812345671','पटना','l')),('Ravi Kumar 9812345672 Delhi',('Ravi Kumar','9812345672','Delhi',None)),('1. नाम: मोना खान\n2. मोबाइल: +91 9812345673\n3. शहर: भोपाल\n4. जानकारी चाहिए',('मोना खान','9812345673','भोपाल','i')),('সীতা দেবী, ৯৮১২৩৪৫৬৭৪, কলকাতা, কাজ',('সীতা দেবী','9812345674','কলকাতা','s'))]):
    c=str(800+i); ch(c,'/start x_yt'); ch(c,cb='fm:l:hi'); ch(c,cb='fm:y'); S,o,e=ch(c,m); A=db().get('botWait/fm_'+c,{}).get('A',{}); ok('एक साथ: '+m[:22].replace(chr(10),' '),(A.get('n'),A.get('m'),A.get('g'),A.get('k'))==want,[A,S,e])
S,o,e=ch('802','क्या काम करना होगा?') if 0 else ch('802',cb='fm:k:s'); ok('बाकी एक सवाल, फिर लिंक','?join=' in T(S,'802'),S)
# सीधी बात
ch('810','/start x_ig'); ch('810',cb='fm:l:hi'); ch('810',cb='fm:y'); S,o,e=ch('100',cb='fm:bt:810'); ok('बात शुरू, कहाँ रुके','नाम पर रुके' in T(S,'100') and 'बात बंद' in K(S,'100'),S)
def raw(): return [(m,b) for m,b in (json.loads(l) for l in open(LOG))]
ch('100','नीचे अपना नाम लिख दीजिए'); ok('मालिक की बात सीधे उन तक',any(m=='copyMessage' and str(b['chat_id'])=='810' for m,b in raw()),raw())
S,o,e=ch('810','नाम हिंदी में लिखूँ क्या?'); ok('उनका सवाल मालिक तक, बटन के साथ','नाम हिंदी में' in T(S,'100') and 'fm:bt:810' in K(S,'100'),S); S,o,e=ch('810','रीता'); ok('जवाब फ़ॉर्म में गया',db()['botWait/fm_810']['A'].get('n')=='रीता',S)
S,o,e=ch('100','बोर्ड'); ok('बात के बीच बोर्ड चलता है','fm:list' in K(S,'100'),S); S,o,e=ch('100','⏹️ बात बंद करो'); ok('बात बंद','बंद' in T(S,'100')); ch('100','नमस्ते'); ok('अब उन तक नहीं जाता',not any(m=='copyMessage' for m,b in raw()))
S,o,e=ch('501' if 0 else '811','/start'); S,o,e=ch('811',cb='fm:bt:810'); ok('दूसरा किसी से बात शुरू नहीं कर सकता','botWait/bt_811' not in db())
S,o,e=ch('100',cb='fm:roko:802'); d=db(); ok('लिंक बंद',d['botWait/802']['st']=='nahi' and not [k for k,v in d.items() if k.startswith('invites/') and v['mobile']=='9812345672'],S)
ch('812','/start x_fb'); ch('812',cb='fm:l:en'); ok('वीडियो गया',any(m=='sendVideo' and 'form-en' in str(b['video']) for m,b in raw()),raw())
d=db(); d['botWait/fm_812']['at']=now-6*60000; json.dump(d,open(FDB,'w')); S,k,e=tick(); ok('कहाँ रुके, मालिक को','शुरू वाले बटन पर रुके' in T(S,'100'),[S,k,e]); S,k,e=tick(); ok('बार-बार नहीं','शुरू वाले बटन' not in T(S,'100'))
print(P,'ठीक',F,'गलत')
