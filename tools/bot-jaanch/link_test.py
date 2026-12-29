src=open('/tmp/rs/fm.py',encoding='utf-8').read(); exec(src[:src.index("S,o,e=ch('500','/start s_fb')")])
import re
now=int(time.time()*1000); CODE='AbCd-1234_efGh5678xy'
d=db(); d['invites/'+CODE]={'name':'मीना','mobile':'9000000011','used':False,'exp':now+864e5*5}; d['invites/'+CODE[::-1]]={'name':'गीता','used':True,'exp':now+864e5}; d['users/u9']={'name':'सबीना जाँच','mobile':'9000000012','role':'worker','active':True}; json.dump(d,open(FDB,'w'))
S,o,e=ch('700','/start join_'+CODE); ok('फ़ॉर्म Telegram के अंदर','web_app' in K(S,'700') and '?join='+CODE in K(S,'700'),[S,e]); ok('लिंक लिखावट में नहीं','github.io' not in T(S,'700'),S); ok('मालिक को ख़बर','लिंक खोला' in T(S,'100'),S); ok('आगे नहीं गया',o=='SAB',o)
S,o,e=ch('701','/start join_'+CODE[::-1]); ok('भरा हुआ','पहले भरा जा चुका' in T(S,'701') and 'web_app' not in K(S,'701'),[S,e]); S,o,e=ch('702','/start join_zzzzzzzzzzzzzzzzzzzz'); ok('पुराना लिंक','पुराना' in T(S,'702') and 'पुराना लिंक' in T(S,'100'),[S,e])
S,o,e=ch('703','/start login'); ok('लॉगिन वाला','request_contact' in K(S,'703') and 'पासवर्ड की ज़रूरत नहीं' in T(S,'703'),[S,e]); S,o,e=con('703','9000000012'); ok('नंबर सीधे जोड़ने गया',o!='SAB',[S,o])
ch('704','/start x_fb'); ch('704',cb='fm:l:hi'); ch('704',cb='fm:y'); ch('704','सीता देवी'); con('704','919876500704'); S,o,e=ch('704','लखनऊ'); 
if 'fm:k:' in K(S,'704'): S,o,e=ch('704',cb='fm:k:s')
if 'fm:s:' in K(S,'704'): S,o,e=ch('704',cb='fm:s:fb')
ok('4 कदम के बाद बटन, लिंक नहीं','web_app' in K(S,'704') and 'github.io' not in T(S,'704'),[S,e]); print(T(S,'704')); print(P,F)
