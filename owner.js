/* MASTER CONNECTOR — मालिक वाला कोड (सिर्फ़ मालिक/एडमिन के फ़ोन पर लोड होता है; index.html के अंदर eval होता है) */
setupDipAI = function setupDipAI(){
  const VER={}; const rd=(u,re,k)=>fetch(u+"?t="+Date.now(),{cache:"no-store"}).then(r=>r.text()).then(t=>{ const m=t.match(re); if(m) VER[k]=m[1]; }).catch(()=>{});
  const host={
    app:"MASTER CONNECTOR", owner:(profile&&profile.name)||"मालिक", button:false,
    page:()=>{ const t=TABS_ADMIN.find(x=>x[0]===tab); return t?t[2]:(tab||"—"); },
    pageText:()=>{ try{ const a=document.getElementById("app"); return a?a.innerText:""; }catch(_){ return ""; } },   // 📄 20-12: AI को इस पेज की पूरी जानकारी
    localAsk: async (prompt)=>{ const u=(localStorage.getItem("dipai_localurl")||"").trim(); if(!u) return ""; const model=(localStorage.getItem("dipai_localmodel")||"").trim(), base=u.replace(/\/+$/,""); const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),20000); try{ let url,body; if(/chat\/completions|\/v1/.test(base)){ url=/chat\/completions/.test(base)?base:base+"/v1/chat/completions"; body={model:model||"local-model",messages:[{role:"user",content:prompt}],stream:false,max_tokens:500}; } else { url=/\/api\//.test(base)?base:base+"/api/generate"; body={model:model||"llama3",prompt:prompt,stream:false}; } const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal}); clearTimeout(tm); const j=await r.json(); return String((((j.choices||[])[0]||{}).message||{}).content || j.response || "").trim(); }catch(e){ clearTimeout(tm); return ""; } },
    pages:TABS_ADMIN.map(([k,,t])=>[k,t]), stages:STAGES,
    versions:()=>VER,
    onBadge:n=>{ const b=$("#aiBtn"); if(b) b.style.boxShadow=n?"0 0 0 3px #d33":""; },
    onRemind:()=>{ const b=$("#aiBtn"); if(b){ b.style.boxShadow="0 0 0 3px #e8c46a"; } try{ navigator.vibrate?.([200,100,200]); }catch(_){} toast("🤖 AI सहायक में नई याद/सार"); },
    async onAutoDay(on){ await setDoc(doc(db,"aiCfg","auto"),{day:on?todayKey():"",by:me.uid,at:serverTimestamp()}); },
    async workerAIToday(){ const d=await getDoc(doc(db,"aiCfg","worker")); return d.exists() && d.data().day===todayKey(); },
    async workers(){ return (await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin"&&u.status!=="pending"&&u.active!==false).map(u=>({id:u.id,name:u.name||u.mobile||"सारथी"})); },
    async customers(){
      const [cs,fs,us]=await Promise.all([getDocs(collection(db,"tCustomers")),getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(500))),getDocs(collection(db,"users"))]);
      const F=fs.docs.map(d=>d.data()), U={}; us.docs.forEach(d=>U[d.id]=d.data().name||"");
      return cs.docs.map(d=>({id:d.id,...d.data()})).map(c=>{ const f=F.filter(x=>x.cust===c.id), nx=f.find(x=>x.next);
        const lt=toD(f[0]?f[0].at:c.at); return {id:c.id,name:c.name||"",phone:c.wa||c.mobile||"",tg:c.tg||"",wid:c.ref||"",worker:c.ref?(U[c.ref]||"(हटाया सारथी)"):"",stage:stName(stOf(f)),next:nx?nx.next:"",note:f[0]?f[0].note:"",last:lt?lt.getTime():0,src:"सारथी/टूर लाभ मित्र",refCode:c.refCode||"",at:(toD(c.at)||{getTime:()=>0}).getTime()}; });
    },
    async checks(){
      const out=[], ok=(n,g,d)=>out.push({n,ok:!!g,d});
      try{
        const [us,cs,fs,ds]=await Promise.all([getDocs(collection(db,"users")),getDocs(collection(db,"tCustomers")),getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(500))),getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(60)))]);
        ok("Firebase डेटाबेस",1,"जुड़ा");
        const W=us.docs.map(d=>d.data()).filter(u=>u.role!=="admin"), pend=W.filter(u=>u.status==="pending").length;
        ok("सारथी मंज़ूरी",!pend,pend?pend+" सारथी मंज़ूरी का इंतज़ार कर रहे — 👥 सारथी पेज":"कोई बाकी नहीं · कुल "+W.length+" सारथी");
        const C=cs.docs.map(d=>({id:d.id,...d.data()})), noW=C.filter(c=>!c.ref).length;
        ok("लाभ मित्र → सारथी",!noW,noW?noW+" लाभ मित्र किसी सारथी को नहीं दिए":"सबके सारथी तय · कुल "+C.length+" लाभ मित्र");
        const due=dueFups(fs.docs.map(d=>d.data()));
        ok("आज की follow-up",!due.length,due.length?due.length+" लाभ मित्रों से आज बात करनी है: "+due.slice(0,4).map(f=>f.cname).join(", "):"कोई बाकी नहीं");
        const stale=ds.docs.map(d=>d.data()).filter(d=>!d.end&&toD(d.start)&&Date.now()-toD(d.start)>14*3600e3);
        { const T0=new Date(); T0.setHours(0,0,0,0); const onT=new Set(ds.docs.map(d=>d.data()).filter(d=>(toD(d.start)||0)>=T0).map(d=>d.uid));
          const miss=us.docs.filter(d=>{ const u=d.data(); return u.role!=="admin"&&u.active!==false&&u.status!=="pending"&&!onT.has(d.id); }).map(d=>d.data());
          if(new Date().getHours()>=11) ok("आज की ड्यूटी शुरू",!miss.length,miss.length?miss.length+" सारथी ने 11 बजे तक ड्यूटी शुरू नहीं की: "+miss.slice(0,4).map(u=>u.name).join(", "):"सबने शुरू की"); }
        ok("ड्यूटी",!stale.length,stale.length?stale.length+" ड्यूटी 14 घंटे से ज़्यादा खुली: "+stale.map(d=>d.name).slice(0,3).join(", "):"ठीक");
        { const _T=new Date(); _T.setHours(0,0,0,0); const _td=ds.docs.map(d=>d.data()).filter(d=>(toD(d.start)||0)>=_T); const _no=_td.filter(d=>!(d.upd&&toD(d.updAt)&&toD(d.updAt)>=_T)); if(_td.length) ok("आज का अपडेट",!_no.length,_no.length?_no.length+" ने आज अपडेट नहीं भेजा: "+_no.map(d=>d.name).filter(Boolean).slice(0,5).join(", "):_td.length+" ने आज अपडेट भेज दिया"); }
      }catch(e){ ok("Firebase डेटाबेस",0,"नहीं खुला: "+errMsg(e)); }
      try{ const T0=new Date(); T0.setHours(0,0,0,0); const au=(await getDocs(query(collection(db,"audit"),orderBy("at","desc"),limit(30)))).docs.map(d=>d.data()).filter(a=>a.by!==OWNER_UID&&(toD(a.at)||0)>=T0);
        ok("दूसरों के बदलाव (आज)",!au.length,au.length?au.length+" बदलाव किसी और ने किए: "+au.slice(0,3).map(a=>(a.byName||"?")+" → "+(a.name||"")+" ("+(a.act||"")+")").join(", "):"कोई नहीं"); }catch(_){}
      for(const [n,u] of [["30% Partner APK","apps/30-Partner.apk"],["ऐप वर्ज़न लिस्ट","apps/versions.json"],["सारे लिंक पेज","links.html"]]){ try{ const r=await fetch(u+"?x="+Date.now(),{method:"HEAD",cache:"no-store"}); ok("लिंक: "+n,r.ok,r.ok?"खुल रहा है":"टूटा ("+r.status+")"); }catch(e){ ok("लिंक: "+n,0,"नहीं खुला"); } }
      for(const [n,u] of [["लाभ मित्र ऐप (टूर)",TOUR_URL],["ऐप ON/OFF (dip-config)","https://raw.githubusercontent.com/thakurdip881-cloud/dip-config/main/config.json"]]){
        try{ const r=await fetch(u+(u.includes("?")?"&":"?")+"t="+Date.now(),{cache:"no-store"}); ok(n,r.ok,r.ok?"चालू":"दिक्कत ("+r.status+")"); }catch(_){ ok(n,0,"नहीं खुली"); } }
      return out;
    },
    run:{
      async status(a,c){ if(!c.id) throw new Error("लाभ मित्र नहीं मिला"); if(!STAGES.some(x=>x[0]===a.stage)) throw new Error("स्थिति गलत");
        await addDoc(collection(db,"followups"),{uid:me.uid,wname:"मालिक (AI)",cust:c.id,cname:c.name||"",note:(a.text||"स्थिति: "+stName(a.stage)).slice(0,300),next:"",stage:a.stage,at:serverTimestamp()}); return "स्थिति: "+stName(a.stage); },
      async followup(a,c){ if(!c.id) throw new Error("लाभ मित्र नहीं मिला"); if(!/^\d{4}-\d{2}-\d{2}$/.test(a.date||"")) throw new Error("तारीख गलत");
        await addDoc(collection(db,"followups"),{uid:me.uid,wname:"मालिक (AI)",cust:c.id,cname:c.name||"",note:(a.text||"").slice(0,300),next:a.date,at:serverTimestamp()}); return "अगली बात: "+a.date; },
      async assign(a,c){ if(!c.id) throw new Error("लाभ मित्र नहीं मिला"); const w=(await host.workers()).find(x=>x.id===a.wid); if(!w) throw new Error("सारथी नहीं मिला");
        await updateDoc(doc(db,"tCustomers",c.id),{ref:w.id}); return c.name+" → "+w.name; },
      async msgWorker(a){ const w=(await host.workers()).find(x=>x.id===a.wid); if(!w) throw new Error("सारथी नहीं मिला"); if(!a.text) throw new Error("मैसेज खाली");
        if(/याद/.test(a.text)){ const t0=new Date(); t0.setHours(0,0,0,0); try{ const ex=(await getDocs(query(collection(db,"commands"),where("to","==",w.id),limit(60)))).docs.map(d=>d.data()).filter(x=>(toD(x.createdAt)||new Date(0))>=t0); const nm=(a.text.match(/आज (.+?) से/)||[])[1]||""; if(nm && ex.some(x=>String(x.text||"").includes(nm))) return "पहले ही आज याद भेजी जा चुकी — दोबारा नहीं भेजी (एक बार ही काफ़ी)"; }catch(_){} }
        await addDoc(collection(db,"commands"),{text:a.text.slice(0,500),to:w.id,toName:w.name,kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner (AI)",createdAt:serverTimestamp()}); return w.name+" को मैसेज गया"; },
      async workerAI(){ await setDoc(doc(db,"aiCfg","worker"),{day:todayKey(),by:me.uid,at:serverTimestamp()}); return "आज सारथी AI चालू — सारथी के सवालों के जवाब आपके फ़ोन से जाएँगे (ऐप खुला रहे तब)"; },
      async msgAll(a){ if(!a.text) throw new Error("मैसेज खाली"); await addDoc(collection(db,"commands"),{text:a.text.slice(0,500),to:"all",toName:"सब",kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner (AI)",createdAt:serverTimestamp()}); return "सब सारथी को सूचना गई"; },
      async go(a){ if(!TABS_ADMIN.some(x=>x[0]===a.page)) throw new Error("पेज नहीं मिला"); go(a.page); return "पेज खुला"; }
    }
  };
  // 🤖 वर्कर के सवाल → यहीं (मालिक के फ़ोन) से जवाब; चाबी इसी फ़ोन में रहती है
  const busyQ=new Set(); let qUn=null;
  function yaadFaq(q){ const w=(q||"").toLowerCase().split(/\s+/).filter(x=>x.length>1); const pool=[]; try{ Object.values(GUIDE_W).forEach(g=>String(g).split(/(?<=[।.?!])\s+/).forEach(l=>{ if(l.trim()) pool.push(l.trim()); })); }catch(_){} try{ String(window.__YAAD||"").split(/\n+/).forEach(l=>{ if(l.trim()) pool.push(l.trim()); }); }catch(_){} let best="",bs=0; pool.forEach(l=>{ const sc=w.filter(x=>l.toLowerCase().includes(x)).length; if(sc>bs){ bs=sc; best=l; } }); return bs ? best : "अभी AI/इंटरनेट व्यस्त है — थोड़ी देर में फिर पूछें, या मालिक से पूछ लें।"; }
  const relay=()=>{ if(qUn) return; const t0=new Date(); t0.setHours(0,0,0,0);
    qUn=onSnapshot(query(collection(db,"aiQ"),where("at",">=",Timestamp.fromDate(t0)),limit(30)), async snap=>{
      const k=localStorage.getItem("dipai_key"); if(!k) return; let on=false; try{ on=await host.workerAIToday(); }catch(_){} if(!on) return;
      for(const d of snap.docs){ const x=d.data(); if(x.a||busyQ.has(d.id)||String(x.q||"").startsWith("🆘")) continue;   /* 🆘 का जवाब मालिक देंगे, AI नहीं */  busyQ.add(d.id);
        const sys="तुम MASTER CONNECTOR के सारथी-सहायक हो। जवाब बोलकर सुनाया जाएगा — इमोजी, * या लिस्ट-चिह्न मत लगाओ, 2-4 छोटे वाक्य। सारथी: "+(x.name||"")+"। सिर्फ़ ऐप चलाने, ड्यूटी, लाभ मित्र से विनम्र बात, follow-up और रिपोर्ट में मदद करो। छोटा, आसान हिंदी। किसी और का डेटा, पासवर्ड/चाबी, बुकिंग/टूर पैकेज, पैसे के वादे — नहीं। न पता हो तो 'मालिक से पूछें'। ऐप जानकारी: "+Object.values(GUIDE_W).join(" ")+(window.__YAAD?" मालिक की याददाश्त (इसी के हिसाब से जवाब दो): "+window.__YAAD:"");
        const parts=[{text:String(x.q||"").slice(0,600)}]; if(x.scr){ try{ const sd=await getDoc(doc(db,"screens",x.uid)); const im=sd.exists()?safeImg(sd.data().img):""; if(im){ parts.unshift({inline_data:{mime_type:"image/jpeg",data:im.split(",")[1]}}); parts.push({text:"(ऊपर सारथी की फ़ोन स्क्रीन की फ़ोटो है — उसे देखकर बताओ कि क्या दबाना है)"}); } }catch(_){} }
        let out=""; for(const m of ["gemini-flash-lite-latest","gemini-flash-latest"]){ try{ const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":k},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:[{role:"user",parts}],generationConfig:{maxOutputTokens:500,temperature:0.4,thinkingConfig:{thinkingBudget:0}}}),signal:(()=>{const _c=new AbortController();setTimeout(()=>_c.abort(),12000);return _c.signal;})()}); if(r.ok){ const j=await r.json(); out=(j.candidates?.[0]?.content?.parts||[]).map(z=>z.text||"").join("").trim(); if(out) break; } }catch(_){} }
        if(!out) out=yaadFaq(String(x.q||"")); if(out) try{ await updateDoc(d.ref,{a:out.slice(0,1500),aAt:serverTimestamp()}); }catch(_){} else busyQ.delete(d.id); } }, ()=>{}); };
  const start=()=>{ window.DipAgent.init(host); try{ onSnapshot(doc(db,"pLive","yaad"), s=>{ window.__YAAD=(s.data()||{}).t||""; }, ()=>{}); }catch(_){} relay(); rd("sw.js",/const C\s*=\s*"([^"]+)"/,"MASTER CONNECTOR"); rd("dip/sw.js",/CACHE\s*=\s*'([^']+)'/,"DIP ऐप"); fetch("apps/versions.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(j=>{ const N={partner:"30% Partner",sahayak:"DIP सहायक",safai:"DIP सफ़ाई"}; Object.keys(j||{}).forEach(k=>{ VER[N[k]||k]="v"+String(j[k]).slice(0,12); }); }).catch(()=>{}); };
  if(window.DipAgent) return start();
  const s=document.createElement("script"); s.src="ai-agent.js?v=22"; s.onload=start; document.head.appendChild(s);
};
showScreen = function showScreen(uid, name, dutyId, back){
  try{ addDoc(collection(db,"audit"),{at:serverTimestamp(),by:me.uid,byName:"30% Partner",uid,name:name||"",act:"🖥️ स्क्रीन जाँची"}).catch(()=>{}); }catch(_){}
  const p=$("#popup"); p.classList.remove("hidden"); let un=null, unF=null;
  const ask=async()=>{ try{ await setDoc(doc(db,"screenReq",uid),{until:Timestamp.fromDate(new Date(Date.now()+60*60000)),by:me.uid,at:serverTimestamp()}); }catch(e){ toast(errMsg(e)); } };
  p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><div class="between"><h3 style="margin:0">🖥️ ${esc(name)} की स्क्रीन</h3><span>${back?`<button class="sec sm" id="ssB">⬅ वापस</button> `:""}<button class="sec sm" id="ssX">बंद</button></span></div>
    <p class="muted" id="ssT">⏳ स्क्रीन आ रही है… (सारथी ड्यूटी पर हो और उसने शुरू में Allow किया हो तभी)</p><div id="ssI"></div>
    <button class="sec" id="ssM" style="width:100%;margin-top:8px">🔄 1 घंटा और देखें</button>
    ${dutyId?`<h3 style="margin:14px 0 4px">🙂 चेहरा</h3><div id="ssF" class="muted">⏳ चेहरे + स्क्रीन का 30 सेकंड वीडियो आ रहा है… सारथी का ऐप खुला होना चाहिए</div>`:`<p class="muted">🙂 चेहरे + स्क्रीन का 30 सेकंड वीडियो होम पर "🎥 आखिरी रिकॉर्डिंग देखें" में आएगा।</p>`}</div>`;
  const stop=()=>{ try{ un&&un(); unF&&unF(); }catch(_){} setDoc(doc(db,"screenReq",uid),{until:Timestamp.fromDate(new Date()),by:me.uid,at:serverTimestamp()}).catch(()=>{}); };   // 🛑 बंद करते ही वर्कर के फ़ोन पर भी बंद
  $("#ssX").onclick=()=>{ stop(); p.classList.add("hidden"); };
  { const bb=$("#ssB"); if(bb) bb.onclick=()=>{ stop(); back(); }; }
  if(dutyId){ const t0=Date.now(); unF=onSnapshot(doc(db,"duty",dutyId), s=>{ const d=s.data()||{}, f=$("#ssF"); if(!f) return;
    const fresh=d.vidRec && (toD(d.watchAt)?.getTime()||0) > t0-60000, key=`${fresh}|${d.vidRec||""}|${d.chkImg?String(d.chkImg).length:0}`; if(f.dataset.k===key) return; f.dataset.k=key;
    f.innerHTML=(fresh?`<button class="sec vidrec" data-rec="${esc(d.vidRec)}" style="width:100%">🎥 नया 30 सेकंड वीडियो (चेहरा + स्क्रीन) देखें</button><div></div>`:`<p class="muted">⏳ चेहरे + स्क्रीन का 30 सेकंड वीडियो आ रहा है… सारथी का ऐप खुला होना चाहिए</p>${d.vidRec?`<button class="sec sm vidrec" data-rec="${esc(d.vidRec)}">🎥 पिछली रिकॉर्डिंग देखें</button><div></div>`:""}`)
      +(safeImg(d.chkImg)?`<p class="muted" style="margin-top:8px">📸 आखिरी सेल्फ़ी जाँच: ${fmtT(d.chkAt)}</p><img src="${safeImg(d.chkImg)}" style="width:120px;height:120px;object-fit:cover;border-radius:10px">`:""); }, ()=>{}); }
  $("#ssM").onclick=()=>{ ask(); toast("🔄 1 घंटा और"); };
  ask();
  un=onSnapshot(doc(db,"screens",uid), s=>{ const x=s.data(); const t=$("#ssT"), i=$("#ssI"); if(!t) return;
    if(!x || !safeImg(x.img)){ t.textContent="⏳ अभी स्क्रीन नहीं आई। फ़ोन पर नया MASTER CONNECTOR ऐप (स्क्रीन जाँच वाला) या PC पर स्क्रीन-शेयर चालू होना चाहिए।"; return; }
    t.textContent=`${x.src==="pc"?"💻 PC":"📱 फ़ोन"} · ${fmtD(x.at)} ${fmtT(x.at)}`; i.innerHTML=`<img src="${safeImg(x.img)}" style="width:100%;border-radius:10px;border:1px solid #ddd">`; }, e=>{ const t=$("#ssT"); if(t) t.textContent=errMsg(e); });
};
showLive = async function showLive(uid, name, back){
  if(!isOwner) return toast("🔒 लाइव/स्क्रीन सिर्फ़ मालिक देख सकते हैं");
  const p=$("#popup"); p.classList.remove("hidden"); let un=null, unS=null; const sid=String(Date.now());
  p.innerHTML=`<div class="card" style="max-height:92vh;overflow:auto"><div class="between"><h3 style="margin:0">🔴 ${esc(name)} — लाइव</h3><span>${back?`<button class="sec sm" id="lvB">⬅ वापस</button> `:""}<button class="sec sm" id="lvX">बंद</button></span></div>
    <p class="muted" id="lvT">⏳ जुड़ रहा है… (सारथी का ऐप खुला और ड्यूटी चालू होनी चाहिए)</p>
    <div class="row" style="gap:6px;margin:6px 0;flex-wrap:wrap"><button class="sm lvv" data-v="face" style="width:auto">🙂 आगे कैमरा</button><button class="sec sm lvv" data-v="back" style="width:auto">📷 पीछे कैमरा</button><button class="sec sm lvv" data-v="scr" style="width:auto">🖥️ स्क्रीन</button><button class="sec sm lvv" data-v="both" style="width:auto">दोनों</button></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><div id="lvFP" style="flex:1;min-width:140px"><b id="lvFL">🙂 चेहरा + 🔊 आवाज़</b><video id="lvF" autoplay playsinline style="width:100%;border-radius:10px;background:#000;min-height:120px"></video></div>
    <div id="lvSP" style="flex:1;min-width:140px"><b>🖥️ स्क्रीन</b> <span class="muted" style="font-size:12px">(सारथी दूसरे ऐप में हो तब भी — हर 3 सेकंड)</span><video id="lvS" autoplay playsinline muted style="width:100%;border-radius:10px;background:#000;display:none"></video><div id="lvI"><p class="muted">⏳ स्क्रीन आ रही है…</p></div></div></div>
    <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="sec sm" id="lvWake" style="width:auto">🔔 सारथी को ऐप खोलने को कहें</button></div>
    <div class="row" style="margin-top:8px;gap:6px"><input id="lvM" placeholder="💬 सारथी को मैसेज लिखें…" style="flex:1"><button id="lvMs" style="width:auto;flex:none">भेजें</button></div></div>`;
  const pc=new RTCPeerConnection(ICE); pc.addTransceiver("video",{direction:"recvonly"});
  pc.addTransceiver("audio",{direction:"recvonly"});
  pc.addTransceiver("video",{direction:"recvonly"});
  let nv=0; pc.ontrack=e=>{ if(e.track.kind==="audio"){ const f=$("#lvF"); if(f){ const st=f.srcObject||new MediaStream(); st.addTrack(e.track); f.srcObject=st; f.play().catch(()=>{}); } return; }
    nv++; if(nv===1){ const f=$("#lvF"); if(f){ const st=f.srcObject||new MediaStream(); st.addTrack(e.track); f.srcObject=st; f.play().catch(()=>{}); } }
    else { const tr=e.track, show=()=>{ const v=$("#lvS"); if(v){ v.srcObject=new MediaStream([tr]); v.style.display="block"; const i=$("#lvI"); if(i) i.innerHTML=""; v.play().catch(()=>{}); } }; if(tr.muted) tr.onunmute=show; else show(); tr.onmute=tr.onended=()=>{ const v=$("#lvS"); if(v) v.style.display="none"; }; tr.addEventListener("unmute",show); } };
  pc.onconnectionstatechange=()=>{ if(pc.connectionState!=="connected"){ const v=$("#lvS"); if(v) v.style.display="none"; const t2=$("#lvT"); if(t2 && pc.connectionState==="disconnected") t2.textContent="📱 सारथी दूसरे ऐप में गया — चेहरा/आवाज़ रुकी (Android नियम), स्क्रीन फ़ोटो चालू हैं"; } const t=$("#lvT"); if(!t) return; t.textContent=pc.connectionState==="connected"?"🟢 लाइव चालू — चेहरा, आवाज़ और स्क्रीन":pc.connectionState==="failed"?"⚠️ लाइव नहीं जुड़ पाया (दोनों में से किसी का नेट कमज़ोर) — बंद करके दोबारा खोलें; स्क्रीन फ़ोटो चालू हैं":t.textContent; };
  const stop=()=>{ try{ un&&un(); unS&&unS(); }catch(_){} try{ pc.close(); }catch(_){} updateDoc(doc(db,"live",uid),{stop:true}).catch(()=>{}); setDoc(doc(db,"screenReq",uid),{until:Timestamp.fromDate(new Date()),by:me.uid,at:serverTimestamp()}).catch(()=>{}); };
  { const wb=$("#lvWake"); if(wb) wb.onclick=async()=>{ try{ await addDoc(collection(db,"commands"),{text:"🔴 मालिक आपको लाइव देखना चाहते हैं — अभी MASTER CONNECTOR खोलें और खुला रखें।",to:uid,toName:name,kind:"msg",ref:"",autoOpen:true,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()}); toast("✅ सारथी को घंटी के साथ बताया"); }catch(e){ toast(errMsg(e)); } }; }
  $("#lvX").onclick=()=>{ stop(); p.classList.add("hidden"); };
  p.querySelectorAll(".lvv").forEach(b=>b.onclick=async()=>{ const v=b.dataset.v; p.querySelectorAll(".lvv").forEach(x=>x.classList.toggle("sec",x!==b));
    const F=$("#lvFP"), S=$("#lvSP"); if(F) F.style.display=v==="scr"?"none":""; if(S) S.style.display=(v==="face"||v==="back")?"none":"";
    const L=$("#lvFL"); if(L) L.textContent=v==="back"?"📷 पीछे का कैमरा + 🔊 आवाज़":"🙂 चेहरा + 🔊 आवाज़";
    try{ if(v==="face"||v==="back") await updateDoc(doc(db,"live",uid),{cam:v==="back"?"environment":"user"}); if(v==="scr"||v==="both") await updateDoc(doc(db,"live",uid),{wantScr:Date.now()}); }catch(_){}
    if(v==="scr"||v==="both") toast("🖥️ सारथी से स्क्रीन माँगी — PC पर सारथी को एक बार 'दबाएँ' करना होगा"); }); { const b=$("#lvB"); if(b) b.onclick=()=>{ stop(); back(); }; }
  $("#lvMs").onclick=async()=>{ const t=$("#lvM").value.trim(); if(!t) return toast("मैसेज लिखें"); try{ await addDoc(collection(db,"commands"),{text:t,to:uid,toName:name,kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()}); $("#lvM").value=""; toast("✅ मैसेज भेजा"); }catch(e){ toast(errMsg(e)); } };
  // फ़ोन की स्क्रीन फ़ोटो (हर 5 सेकंड) + 30 सेकंड वीडियो का बैकअप
  try{ await setDoc(doc(db,"screenReq",uid),{until:Timestamp.fromDate(new Date(Date.now()+60*60000)),by:me.uid,at:serverTimestamp()}); }catch(_){}
  unS=onSnapshot(doc(db,"screens",uid), s=>{ const x=s.data(), i=$("#lvI"), v=$("#lvS"); if(!i || (v&&v.style.display==="block")) return; if(x&&safeImg(x.img)) i.innerHTML=`<img src="${safeImg(x.img)}" style="width:100%;border-radius:10px;border:1px solid #ddd"><p class="muted">${x.src==="pc"?"💻 PC":"📱 फ़ोन"} · ${fmtT(x.at)}</p>`; }, ()=>{});
  try{ await pc.setLocalDescription(await pc.createOffer()); await iceDone(pc);
    await setDoc(doc(db,"live",uid),{sid,offer:pc.localDescription.sdp,by:me.uid,at:serverTimestamp(),stop:false});
    un=onSnapshot(doc(db,"live",uid), async s=>{ const L=s.data(); if(!L||L.sid!==sid) return;
      if(L.err){ const t=$("#lvT"); if(t) t.textContent="⚠️ सारथी के फ़ोन में कैमरा/माइक नहीं खुला ("+esc(L.err)+") — स्क्रीन फ़ोटो चालू हैं"; }
      if(L.answer && !pc.currentRemoteDescription){ try{ await pc.setRemoteDescription({type:"answer",sdp:L.answer}); }catch(_){} } }, ()=>{});
    setTimeout(()=>{ const t=$("#lvT"); if(t && pc.connectionState!=="connected" && /जुड़ रहा/.test(t.textContent)) t.textContent="⚠️ सारथी ने 30 सेकंड में जवाब नहीं दिया — उसका MASTER CONNECTOR ऐप सामने खुला नहीं है (फ़ोन लॉक/दूसरा ऐप)। नीचे 🔔 दबाकर उसे बुलाएँ, फिर यह लाइव बंद करके दोबारा खोलें।"; },30000);
  }catch(e){ const t=$("#lvT"); if(t) t.textContent=errMsg(e); }
};
showWorkerList = async function showWorkerList(onlyOn){
  const p=$("#popup"); p.classList.remove("hidden"); p.innerHTML=`<div class="card">लोड हो रहा है…</div>`;
  try{
    const us=(await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin");
    const ds=(await getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(500)))).docs.map(d=>({id:d.id,...d.data()}));
    const m0=new Date(); m0.setDate(1); m0.setHours(0,0,0,0);
    let rows=us.map(u=>{ const mine=ds.filter(d=>d.uid===u.id), open=mine.find(d=>!d.end), month=mine.filter(d=>(toD(d.start)||0)>=m0);
      const mins=month.reduce((t,d)=>t+Math.max(0,((toD(d.end)||new Date())-(toD(d.start)||new Date()))/60000),0); return {u,open,count:month.length,hrs:Math.round(mins/6)/10,last:mine[0]}; });
    if(onlyOn) rows=rows.filter(r=>r.open);
    p.innerHTML=`<div class="card" style="max-height:85vh;overflow:auto"><div class="between"><h3 style="margin:0">${onlyOn?"🟢 अभी ड्यूटी पर":"👥 सभी सारथी"} (${rows.length})</h3><button class="sec sm" id="wlx">बंद</button></div>
      <p class="muted">नाम पर दबाएँ — उसका पूरा डेटा (KYC) और हर ड्यूटी का रिकॉर्ड</p><div class="list">${rows.map(r=>`<div class="wkr" data-id="${r.u.id}" style="cursor:pointer"><div class="between"><b>${esc(r.u.name)} 👉</b><span class="pill ${r.open?"ok":""}">${r.open?(r.open.idleAlert?"⚠️ फ़ोन से दूर":"🟢 ड्यूटी पर"):r.u.status==="pending"?"⏳ मंज़ूरी बाकी":"⚪ बंद"}</span></div>
        <span class="muted">इस महीने: ${r.count} ड्यूटी · ${r.hrs} घंटे${r.last?` · आखिरी: ${fmtD(r.last.start)} ${fmtT(r.last.start)}`:""}</span></div>`).join("")||`<p class="muted">कोई नहीं</p>`}</div></div>`;
    $("#wlx").onclick=()=>p.classList.add("hidden");
    p.querySelectorAll(".wkr").forEach(el=>el.onclick=()=>showWorkerLog(us.find(u=>u.id===el.dataset.id), ds.filter(d=>d.uid===el.dataset.id), onlyOn));
  }catch(e){ p.innerHTML=`<div class="card">${esc(errMsg(e))} <button class="sec sm" onclick="this.closest('#popup').classList.add('hidden')">बंद</button></div>`; }
};
showWorkerLog = async function showWorkerLog(u, duties, onlyOn){
  const p=$("#popup"); let reps=[];
  try{ reps=(await getDocs(query(collection(db,"reports"),where("uid","==",u.id),limit(200)))).docs.map(d=>d.data()); }catch(_){}
  const ev=[]; duties.slice(0,60).forEach(d=>{
    ev.push({t:toD(d.start),i:"🟢",m:`ड्यूटी शुरू (${shiftName(d.shift)}) · ${devName(d.dev)}${d.startLat!=null?` · <a href="https://maps.google.com/?q=${+d.startLat},${+d.startLng}" target="_blank" rel="noopener">📍 जगह</a>`:""}`});
    if(d.chkAt) ev.push({t:toD(d.chkAt),i:"📸",m:`हाज़िरी जाँच हुई ${safeImg(d.chkImg)?`<img src="${safeImg(d.chkImg)}" style="width:36px;height:36px;object-fit:cover;border-radius:6px;vertical-align:middle">`:""}`});
    if(d.idleAlert) ev.push({t:toD(d.idleAt),i:"⚠️",m:"फ़ोन से दूर — 1 घंटा हलचल नहीं, OK नहीं दबाया"});
    if(d.awayKm>LIMIT_KM) ev.push({t:toD(d.lastAt),i:"🚩",m:`ड्यूटी की जगह से ${d.awayKm} km दूर`});
    if(d.vidRec) ev.push({t:toD(d.watchAt)||toD(d.chkAt),i:"🎥",m:`हाज़िरी रिकॉर्डिंग <button class="sec sm vidrec" data-rec="${esc(d.vidRec)}">देखें</button><span></span>`});
    if(d.end) ev.push({t:toD(d.end),i:"🔴",m:`ड्यूटी खत्म · कुल ${fmtDur(d.start,d.end)}`});
  });
  reps.forEach(r=>ev.push({t:toD(r.at),i:"📝",m:`रिपोर्ट: ${esc(r.text)}${r.cnt?` · ${+r.cnt} काम`:""}${r.amt?` · ₹${+r.amt}`:""}`}));
  ev.sort((a,b)=>(b.t||0)-(a.t||0));
  let day=""; const html=ev.map(e=>{ const dk=e.t?e.t.toLocaleDateString("hi-IN",{weekday:"short",day:"numeric",month:"short"}):""; const h=dk!==day?`<p style="margin:12px 0 4px;font-weight:700">📅 ${dk}</p>`:""; day=dk;
    return h+`<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid #eee"><span style="min-width:62px" class="muted">${e.t?fmtT(e.t):""}</span><span>${e.i} ${e.m}</span></div>`; }).join("");
  p.innerHTML=`<div class="card" style="max-height:85vh;overflow:auto"><div class="between"><h3 style="margin:0">📋 ${esc(u.name)}</h3><span><button class="sec sm" id="wlb">⬅ वापस</button> <button class="sec sm" id="wlx2">बंद</button></span></div>
    <p class="muted">📱 ${esc(u.mobile||"")}${payText(u.pay)?` · 💰 ${esc(payText(u.pay))}`:""}</p>${duties.find(d=>!d.end)?`<button id="wlw" class="ok" style="width:100%;margin:6px 0">🔴 लाइव: स्क्रीन + चेहरा + आवाज़</button>`:`<p class="muted">👁️ स्क्रीन + चेहरा तभी दिखेगा जब यह सारथी ड्यूटी पर हो</p>`}${u.invite?`<button id="wlk" style="width:100%;margin:6px 0 10px">🪪 पूरा डेटा देखें (फ़ोटो, ID, वीडियो)</button>`:""}${html||`<p class="muted">अभी कोई ड्यूटी या रिपोर्ट नहीं</p>`}</div>`;
  $("#wlx2").onclick=()=>p.classList.add("hidden"); $("#wlb").onclick=()=>showWorkerList(onlyOn); const wk=$("#wlk"); if(wk) wk.onclick=()=>showKyc(u,()=>showWorkerLog(u,duties,onlyOn));
  const ww=$("#wlw"); if(ww) ww.onclick=async()=>{ const od=duties.find(d=>!d.end); ww.disabled=true;
    try{ showLive(u.id,u.name||"सारथी",()=>showWorkerLog(u,duties,onlyOn)); }catch(err){ toast(errMsg(err)); ww.disabled=false; } };
};
/* 🗑️ डिलीट बटन — मालिक का स्विच (बटन या बोलकर: "डिलीट बटन चालू / बंद"); चालू होने पर हर वर्कर/ग्राहक पर 🗑️ हटाएँ */
const YAAD_SEED = `मालिक: दिलीप ठाकुर। सनातनी हिंदू। अभिवादन सिर्फ़ "राम राम" या "जय सिया राम", नाम से नहीं।
सबसे ज़रूरी: काम रुके नहीं — एक की वजह से बाक़ी लोगों का नुकसान न हो।
किसी को "वर्कर" या "ग्राहक" मत कहो — नाम से, या "सारथी" और "लाभ मित्र" कहो।
पैसे का वादा, बुकिंग/टूर पैकेज, किसी और का डेटा, पासवर्ड/चाबी — कभी नहीं।
हर जवाब छोटा, आसान हिंदी में। डाँट, ताना या दोष वाले शब्द कभी नहीं — अपनापन और हौसले से।
जो सीखना चाहे उसे सिखाओ — सीखना नीयत से होता है, ज़ोर से नहीं।
न पता हो तो साफ़ कहो "मालिक से पूछें" — अंदाज़ा मत लगाओ।`;
window.showYaad = async function(){
  const p=$("#popup"); if(!p) return; p.classList.remove("hidden");
  p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><div class="between"><h3 style="margin:0">🧠 याददाश्त</h3><button class="sec sm" id="yx">बंद</button></div>
    <p class="muted" style="font-size:13px">आपकी दुनिया की ज़रूरी बातें — नियम, तौर-तरीका, तय बातें। 30% Partner इन्हें याद रखकर जवाब देता है। एक बात एक लाइन में। जब चाहें बदलें।</p>
    <textarea id="yT" rows="12" style="width:100%;box-sizing:border-box" placeholder="लोड हो रहा है…"></textarea>
    <button class="ok" id="yS" style="width:100%;margin-top:8px">💾 याददाश्त सेव करें</button></div>`;
  $("#yx").onclick=()=>p.classList.add("hidden");
  try{ const s=await getDoc(doc(db,"pLive","yaad")); let t=(s.exists()&&s.data().t)?s.data().t:""; $("#yT").value=t||YAAD_SEED; }catch(e){ $("#yT").value=YAAD_SEED; }
  $("#yS").onclick=async()=>{ try{ const v=($("#yT").value||"").slice(0,8000); await setDoc(doc(db,"pLive","yaad"),{t:v,at:serverTimestamp(),by:me.uid},{merge:true}); try{ window.__YAAD=v; }catch(_){} toast("✅ याददाश्त सेव — 30% Partner अब इन्हें याद रखेगा"); p.classList.add("hidden"); }catch(e){ toast(errMsg(e)); } };
};
window.showVoice = function(){
  const p=$("#popup"); if(!p) return; p.classList.remove("hidden");
  const demo=()=>{ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance("राम राम, मैं आपका तीस प्रतिशत पार्टनर हूँ।"); u.lang="hi-IN"; u.rate=+(localStorage.getItem("dipai_rate")||0.95); const vs=speechSynthesis.getVoices().filter(v=>/hi/i.test(v.lang)), gg=localStorage.getItem("dipai_vg"); const vv=vs.find(v=>gg==="f"?/female|swara|lekha|f$/i.test(v.name):gg==="m"?/male|madhur|hemant|m$/i.test(v.name)&&!/female/i.test(v.name):0)||(gg?vs[gg==="f"?0:vs.length-1]:null); if(vv)u.voice=vv; speechSynthesis.speak(u); }catch(_){} };
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">🔊 आवाज़ चुनें</h3><button class="sec sm" id="vx">बंद</button></div>
    <p class="muted" style="font-size:13px">30% Partner किस आवाज़ में और कितनी धीरे बोले। चुनते ही सुनाई देगा।</p>
    <p style="margin:10px 0 4px;font-weight:600">कौन सी आवाज़</p>
    <div class="row" style="gap:6px"><button class="sec vg" data-g="m" style="flex:1">👨 मर्द</button><button class="sec vg" data-g="f" style="flex:1">👩 औरत</button><button class="sec vg" data-g="" style="flex:1">अपने-आप</button></div>
    <p style="margin:12px 0 4px;font-weight:600">रफ़्तार</p>
    <div class="row" style="gap:6px"><button class="sec vr" data-r="0.8" style="flex:1">🐢 धीरे</button><button class="sec vr" data-r="0.95" style="flex:1">सामान्य</button><button class="sec vr" data-r="1.1" style="flex:1">🐇 तेज़</button></div>
    <div id="vmsg" class="muted" style="margin-top:10px;font-size:13px">👆 कोई भी चुनिए — आवाज़ तुरंत सुनाई देगी।</div></div>`;
  const mark=()=>{ const g=localStorage.getItem("dipai_vg")||"", r=localStorage.getItem("dipai_rate")||"0.95"; p.querySelectorAll(".vg").forEach(b=>{ b.style.background=(b.dataset.g===g)?"#2ec28b":""; b.style.color=(b.dataset.g===g)?"#042018":""; }); p.querySelectorAll(".vr").forEach(b=>{ b.style.background=(b.dataset.r===r)?"#2ec28b":""; b.style.color=(b.dataset.r===r)?"#042018":""; }); };
  $("#vx").onclick=()=>{ try{ speechSynthesis.cancel(); }catch(_){} p.classList.add("hidden"); };
  p.querySelectorAll(".vg").forEach(b=>b.onclick=()=>{ localStorage.setItem("dipai_vg",b.dataset.g); mark(); const e=$("#vmsg"); if(e) e.textContent="✅ आवाज़ चुनी — सुनिए।"; demo(); });
  p.querySelectorAll(".vr").forEach(b=>b.onclick=()=>{ localStorage.setItem("dipai_rate",b.dataset.r); mark(); const e=$("#vmsg"); if(e) e.textContent="✅ रफ़्तार चुनी — सुनिए।"; demo(); });
  mark();
};
window.mcDelOn = () => { try{ return isOwner && localStorage.getItem("mcDelOn")==="1"; }catch(_){ return false; } };
window.mcDelSet = v => { try{ localStorage.setItem("mcDelOn", v?"1":"0"); }catch(_){} document.querySelectorAll(".delSw").forEach(b=>{ b.textContent=v?"🗑️ डिलीट बटन: चालू":"🗑️ डिलीट बटन: बंद"; b.style.background=v?"#c0262d":""; }); try{ window.__mcDelT && __mcDelT(); }catch(_){} try{ window.__mcDelW && __mcDelW(); }catch(_){} };
const delSwBtn = () => isOwner ? `<button class="sec sm delSw" style="width:auto${mcDelOn()?";background:#c0262d":""}" onclick="mcDelSet(!mcDelOn())">${mcDelOn()?"🗑️ डिलीट बटन: चालू":"🗑️ डिलीट बटन: बंद"}</button>` : "";
pageTour = function pageTour(){ custVidClean(); setTimeout(()=>{ const msgP=()=>myRefCode(me.uid).catch(()=>"").then(c=>mitraMsg(c));
    const w=$("#rfWa"); if(w) w.onclick=async()=>{ const d=($("#rfNo").value||"").replace(/\D/g,""); if(d.length<10) return toast("10 अंक का नंबर डालें"); const m=await msgP(); window.open("https://wa.me/"+(d.length===10?"91"+d:d)+"?text="+encodeURIComponent(m),"_blank"); };
    const c=$("#rfCp"); if(c) c.onclick=async()=>{ try{ await navigator.clipboard.writeText(await msgP()); toast("📋 रेफर संदेश कॉपी हो गया"); }catch(_){ toast("कॉपी नहीं हुआ"); } }; },0);
  /* 📤 26-12 मालिक: "रेफर लिंक कुछ समझ में नहीं आ रहा कैसे रेफर करना है" → सबसे ऊपर 1 डिब्बा: नंबर डालो → एक बटन → WhatsApp पर आपका रेफर संदेश (आपकी ID के साथ) */
  app.innerHTML=`<div class="card" style="border:2px solid #16a34a"><h3 style="margin:0">📤 नया लाभ मित्र जोड़ें (रेफर)</h3>
    <p class="muted" style="margin:6px 0">1️⃣ उसका WhatsApp नंबर डालें → 2️⃣ हरा बटन दबाएँ → WhatsApp में Send दबाएँ। वह इस संदेश से जुड़ेगा तो आपके नाम पर आएगा।</p>
    <div class="row" style="gap:6px"><input id="rfNo" inputmode="numeric" placeholder="10 अंक का WhatsApp नंबर" style="flex:2"><button class="ok" id="rfWa" style="flex:1">🟢 भेजो</button></div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="sec sm" id="rfCp" style="flex:1">📋 संदेश कॉपी (कहीं भी भेजें)</button></div></div>`+`
  <div class="card"><div class="between"><h3 style="margin:0">🧳 लाभ मित्र लिस्ट <span class="pill" id="gN">0</span></h3><span class="row" style="gap:6px;flex:none">${delSwBtn()}<button class="sec sm" id="gCsv" style="width:auto">📥 Excel</button></span></div>
    <div class="row" style="margin-top:8px;gap:6px"><input id="gQ" placeholder="नाम / मोबाइल / Gmail से खोजें" style="flex:2"><select id="gW" style="flex:1"><option value="">👷 सभी सारथी</option><option value="-">बिना सारथी</option></select><select id="gS" style="flex:1"><option value="">सभी स्थिति</option>${STAGES.map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></div>
    <p class="muted" style="margin:6px 0 0">👷 हर सारथी का अपना लाभ मित्र link है (सारथी ऐप → 🧳 लाभ मित्र)। उस link से जुड़ा लाभ मित्र अपने-आप उसी सारथी के नाम पर आता है। यहाँ से सारथी बदल भी सकते हैं।</p>
    <details style="margin:8px 0"><summary style="cursor:pointer;font-weight:bold">🔁 एक सारथी के सारे लाभ मित्र दूसरे को दें</summary><div class="row" style="gap:6px;margin-top:6px"><select id="trF" style="flex:1"><option value="">किससे</option></select><select id="trT" style="flex:1"><option value="">किसको</option></select></div><button id="trGo" class="sec" style="width:100%;margin-top:6px">🔁 ट्रांसफ़र करें (पूछकर)</button></details>
    <div class="list" id="gL"><p class="muted">लोड हो रहा है…</p></div></div>`;
  let all=[], W=[], F=[], CV={};
  $("#trGo").onclick=async()=>{ const f=$("#trF").value, t=$("#trT").value; if(!f||!t||f===t) return toast("दोनों अलग सारथी चुनें"); const L=all.filter(c=>c.ref===f); if(!L.length) return toast("उस सारथी के पास कोई लाभ मित्र नहीं");
    const wn=id=>(W.find(w=>w.id===id)||{}).name||""; if(!confirm(L.length+" लाभ मित्र "+wn(f)+" से "+wn(t)+" को दें? (Allow)")) return;
    let n=0; for(const c of L){ try{ await updateDoc(doc(db,"tCustomers",c.id),{ref:t}); n++; }catch(_){} } toast("🔁 "+n+" लाभ मित्र "+wn(t)+" को दिए"); };
  const wName=id=>(W.find(w=>w.id===id)||{}).name||"";
  const draw=()=>{ const q=$("#gQ").value.trim().toLowerCase(), qs=skel(q), wf=$("#gW").value, sf=$("#gS").value;
    const rows=all.filter(c=>(!wf || (wf==="-"?!c.ref:c.ref===wf)) && (!sf || stOf(F.filter(f=>f.cust===c.id))===sf) && (!q || [c.name,c.mobile,c.wa,c.mail,c.tg].join(" ").toLowerCase().includes(q) || (qs.length>=2 && String(c.name).split(/\s+/).map(skel).some(n=>n.startsWith(qs)))));
    $("#gN").textContent=all.length;
    $("#gL").innerHTML=rows.map(c=>{ const x={name:c.name,mobile:c.mobile,wa:c.wa||c.mobile,mail:c.mail||"",tg:c.tg||""}, fs=F.filter(f=>f.cust===c.id), lf=fs[0];
      return `<div><div class="between"><b>${esc(c.name)}</b><select class="stg" data-id="${esc(c.id)}" style="width:auto;padding:4px 6px;font-size:13px">${STAGES.map(([k,l])=>`<option value="${k}"${stOf(fs)===k?" selected":""}>${l}</option>`).join("")}</select></div><span class="muted">📱 ${esc(c.mobile||"—")} · 💬 ${esc(c.wa||c.mobile||"—")} · ✉️ ${esc(c.mail||"—")} · ✈️ ${esc(c.tg||"—")}${c.at?` · जुड़े: ${fmtD(c.at)}`:""}</span>
        <div class="row" style="margin-top:4px;gap:6px"><span style="flex:none">👷</span><select class="asg" data-id="${esc(c.id)}" style="flex:1;padding:6px"><option value="">— कोई सारथी नहीं —</option>${W.map(w=>`<option value="${esc(w.id)}"${c.ref===w.id?" selected":""}>${esc(w.name)}</option>`).join("")}${c.ref&&!wName(c.ref)?`<option value="${esc(c.ref)}" selected>(हटाया गया सारथी)</option>`:""}</select></div>
        ${c.refRaw||c.refBy?`<p class="muted" style="margin:4px 0">🆔 लाभ मित्र ने भरा: <b>${esc(c.refRaw||"—")}</b> (${c.refKind==="worker"?"👷 सारथी":c.refKind==="friend"?"👥 दोस्त":"?"})${c.ref&&c.refCode?" · ✅ सारथी से मिला":c.refBy?` · ✅ दोस्त: <b>${esc((all.find(x=>x.id===c.refBy)||{}).name||"लाभ मित्र")}</b>`:" · ❓ मिला नहीं — ऊपर सारथी चुनें"} <button class="sec sm redit" data-id="${esc(c.id)}" style="padding:2px 8px;width:auto">✏️</button></p>`:`<p class="muted" style="margin:4px 0">🆔 दोस्त/सारथी ID अभी नहीं भरा <button class="sec sm redit" data-id="${esc(c.id)}" style="padding:2px 8px;width:auto">✏️ भरें</button></p>`}
        ${fs.length?`<p class="muted" style="margin:2px 0;font-size:12px">📞 ${Object.entries(fs.reduce((m,f)=>(m[f.wname||"?"]=(m[f.wname||"?"]||0)+1,m),{})).map(([w,n])=>esc(w)+" "+n+" बार").join(" · ")}</p>`:""}${CV[c.id]?`<p class="muted" style="margin:2px 0;font-size:12px">👀 आज खोला: ${CV[c.id].map(esc).join(", ")}</p>`:""}
        ${lf?`<p class="muted" style="margin:4px 0">📝 ${fmtD(lf.at)} · ${esc(lf.wname||"")}: ${esc(lf.note)}${lf.next?` · ⏰ अगली बात: ${esc(lf.next)}`:""}${fs.length>1?` <button class="sec sm fall" data-id="${esc(c.id)}" style="padding:2px 8px">सारे ${fs.length}</button>`:""}</p>`:`<p class="muted" style="margin:4px 0">📝 अभी कोई follow-up नहीं</p>`}
        <div class="row" style="margin-top:4px;gap:6px;flex-wrap:wrap">${mcDelOn()?`<button class="bad sm cdel" data-id="${esc(c.id)}" style="width:auto">🗑️ हटाएँ</button>`:""}<button class="sec sm cvid" data-id="${esc(c.id)}" style="width:auto">🎥 फ़ॉर्म वीडियो</button><span></span>${pLinks(x).map(([l,h])=>`<a class="sec sm" style="text-decoration:none;padding:4px 10px;border-radius:8px;white-space:nowrap" href="${esc(h)}" target="_blank" rel="noopener">${l}</a>`).join("")}</div></div>`; }).join("") || `<p class="muted">${all.length?"कोई नहीं मिला":"अभी कोई लाभ मित्र नहीं"}</p>`;
    $("#gL").querySelectorAll(".redit").forEach(b=>b.onclick=async()=>{ const c=all.find(x=>x.id===b.dataset.id); if(!c) return; const v=prompt("सही ID लिखें (सारथी का 8 अंक ID हो तो अपने-आप सारथी से जुड़ेगा):",c.refRaw||""); if(v==null) return;
      const raw=String(v).replace(/[^A-Za-z0-9]/g,"").toUpperCase().slice(0,30); const up={refRaw:raw||deleteField()};
      try{ if(raw){ const g=await getDoc(doc(db,"refCodes",raw)); if(g.exists()){ up.ref=g.data().uid; up.refCode=raw; up.refKind="worker"; } else { const h=await getDoc(doc(db,"custCodes",raw)); if(h.exists()){ up.refBy=h.data().uid; up.refKind="friend"; } } }
        await updateDoc(doc(db,"tCustomers",c.id),up); toast(up.ref?"✅ सारथी से जुड़ गया":up.refBy?"✅ दोस्त से जुड़ गया":"✅ ID सेव हुआ"); }catch(e){ toast(errMsg(e)); } });
    $("#gL").querySelectorAll(".cdel").forEach(b=>b.onclick=async()=>{ const c=all.find(x=>x.id===b.dataset.id); if(!c) return;
      if(!confirm("🗑️ लाभ मित्र \""+(c.name||"")+"\" को पूरी तरह हटाएँ?\nयह वापस नहीं आएगा।")) return;
      try{ await deleteDoc(doc(db,"tCustomers",c.id)); toast("🗑️ लाभ मित्र हटाया: "+(c.name||"")); }catch(e){ toast(errMsg(e)); } });
    $("#gL").querySelectorAll(".cvid").forEach(b=>b.onclick=async()=>{ b.disabled=true; b.textContent="लोड हो रहा है…";
      try{ const ps=(await getDocs(query(collection(db,"custVid"),where("uid","==",b.dataset.id)))).docs.map(d=>d.data()); if(!ps.length) throw 1;
        const last=ps.map(p=>p.rec).sort().pop(), url=ps.filter(p=>p.rec===last).sort((a,b)=>a.i-b.i).map(p=>p.part).join("");
        if(!/^data:video\/(webm|mp4);base64,[A-Za-z0-9+/=]+$/.test(url)) throw 2;
        b.nextElementSibling.outerHTML=`<video src="${url}" controls playsinline style="width:100%;max-width:320px;border-radius:10px;background:#000"></video>`; b.remove();
      }catch(e){ b.textContent=e===1?"🎥 वीडियो नहीं है":"⚠️ वीडियो नहीं खुला"; } });
    $("#gL").querySelectorAll(".asg").forEach(sl=>sl.onchange=async()=>{ try{ { const c=all.find(x=>x.id===sl.dataset.id)||{}, old=c.ref||null; await updateDoc(doc(db,"tCustomers",sl.dataset.id), sl.value?{ref:sl.value}:{ref:deleteField()}); addDoc(collection(db,"audit"),{at:serverTimestamp(),by:me.uid,byName:"30% Partner",uid:"",name:c.name||"",act:"🤝 लाभ मित्र किसका: "+(sl.value?wName(sl.value):"किसी का नहीं"),col:"tCustomers",docId:sl.dataset.id,naya:false,hata:false,before:{ref:old}}).catch(()=>{}); } toast(sl.value?"✅ लाभ मित्र "+wName(sl.value)+" को दिया":"✅ सारथी हटाया"); }catch(e){ toast(errMsg(e)); } });
    $("#gL").querySelectorAll(".stg").forEach(sl=>sl.onchange=async()=>{ const c=all.find(x=>x.id===sl.dataset.id); if(!c) return;
      try{ await addDoc(collection(db,"followups"),{uid:me.uid,wname:"मालिक",cust:c.id,cname:c.name||"",note:"स्थिति: "+stName(sl.value),next:"",stage:sl.value,at:serverTimestamp()}); toast("✅ स्थिति: "+stName(sl.value)); }catch(e){ toast(errMsg(e)); } });
    $("#gL").querySelectorAll(".fall").forEach(b=>b.onclick=()=>{ const c=all.find(x=>x.id===b.dataset.id), fs=F.filter(f=>f.cust===b.dataset.id), p=$("#popup"); p.classList.remove("hidden");
      p.innerHTML=`<div class="card" style="max-height:85vh;overflow:auto"><div class="between"><h3 style="margin:0">📝 ${esc(c?.name||"")} — follow-up</h3><button class="sec sm" id="fx">बंद</button></div><div class="list">${fs.map(f=>`<div><b>${fmtD(f.at)} ${fmtT(f.at)}</b> · 👷 ${esc(f.wname||"")}<br>${esc(f.note)}${f.next?`<br><span class="muted">⏰ अगली बात: ${esc(f.next)}</span>`:""}</div>`).join("")}</div></div>`;
      $("#fx").onclick=()=>p.classList.add("hidden"); }); };
  window.__mcDelT=()=>{ if($("#gL")) draw(); };
  $("#gQ").oninput=draw; $("#gW").onchange=draw; $("#gS").onchange=draw;
  $("#gCsv").onclick=()=>{ const c=v=>`"${String(v||"").replace(/"/g,'""')}"`; const csv="﻿नाम,मोबाइल,WhatsApp,Gmail,Telegram,जुड़े,सारथी,स्थिति,आखिरी follow-up\n"+all.map(x=>{ const fs=F.filter(f=>f.cust===x.id), lf=fs[0]; return [x.name,x.mobile,x.wa,x.mail,x.tg,x.at?fmtD(x.at):"",wName(x.ref),stName(stOf(fs)),lf?fmtD(lf.at)+" "+lf.note:""].map(c).join(","); }).join("\n");
    const b64=btoa(unescape(encodeURIComponent(csv))), name=`लाभ मित्र-लिस्ट-${new Date().toISOString().slice(0,10)}.csv`;
    try{ if(window.MCNative&&MCNative.saveFile){ MCNative.saveFile(name,"text/csv",b64); return; } }catch(_){}
    const a=document.createElement("a"); a.href="data:text/csv;base64,"+b64; a.download=name; a.click();
    if(confirm("📊 Google Sheet में खोलना है? नई शीट खुलेगी — वहाँ File → Import → यही डाउनलोड हुई CSV चुनें।")) window.open("https://sheets.new","_blank"); };
  getDocs(collection(db,"users")).then(us=>{ W=us.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin"&&u.status!=="pending").sort((a,b)=>String(a.name).localeCompare(String(b.name)));
    const sel=$("#gW"); if(sel) sel.innerHTML=`<option value="">👷 सभी सारथी</option><option value="-">बिना सारथी</option>`+W.map(w=>`<option value="${esc(w.id)}">${esc(w.name)}</option>`).join(""); { const o=W.map(w=>`<option value="${esc(w.id)}">${esc(w.name)}</option>`).join(""); const f=$("#trF"), t=$("#trT"); if(f) f.innerHTML='<option value="">किससे</option>'+o; if(t) t.innerHTML='<option value="">किसको</option>'+o; } draw(); }).catch(()=>{});
  psub(onSnapshot(query(collection(db,"followups"),orderBy("at","desc"),limit(500)),s=>{ F=s.docs.map(d=>d.data()); draw(); },()=>{}));
  { const d=new Date(), tk=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; getDocs(query(collection(db,"cview"),where("d","==",tk))).then(s=>{ CV={}; s.docs.forEach(x=>{ const v=x.data(); Object.entries(v.m||{}).forEach(([cid,t])=>{ (CV[cid]=CV[cid]||[]).push((v.name||"?")+" "+fmtT(t)); }); }); draw(); }).catch(()=>{}); }
  psub(onSnapshot(collection(db,"tCustomers"),s=>{ all=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(toD(b.at)||0)-(toD(a.at)||0)); draw(); },e=>{ $("#gL").innerHTML=`<p class="muted">${esc(errMsg(e))}</p>`; }));
};
showRefLink = async function showRefLink(u){ const p=$("#popup"); p.classList.remove("hidden"); p.innerHTML=`<div class="card">लोड हो रहा है…</div>`;
  const code=await myRefCode(u.id); if(!code){ p.innerHTML=`<div class="card">ID नहीं बन पाया, इंटरनेट देखकर फिर कोशिश करें <button class="sec sm" id="rlx">बंद</button></div>`; $("#rlx").onclick=()=>p.classList.add("hidden"); return; }
  const link=TOUR_URL+"?ref="+code, msg="नमस्ते! DIP Tour & Travels में रजिस्टर करें: "+link+"\nसारथी ID: "+code, m=mobDigits(u.mobile);
  const cp=(t,ok)=>{ try{ navigator.clipboard.writeText(t).then(()=>toast(ok),()=>toast("कॉपी नहीं हुआ")); }catch(_){ toast("कॉपी नहीं हुआ"); } };
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">🆔 ${esc(u.name)}</h3><button class="sec sm" id="rlx">बंद</button></div>
    <p style="font-size:22px;margin:10px 0 4px">सारथी ID: <b>${esc(code)}</b></p><div class="row" style="gap:6px"><button id="rlc" style="flex:1">📋 ID कॉपी</button>${canEdit?`<button id="rle" class="sec" style="flex:1">✏️ ID बदलें</button>`:""}</div>
    <p class="muted" style="margin:12px 0 4px">लाभ मित्र link:</p><div style="background:#f1f5f9;border:1px dashed #0e8a6a;border-radius:10px;padding:8px 10px;font-size:14px;word-break:break-all;user-select:all">${esc(link)}</div><button id="rll" style="width:100%;margin-top:6px">📋 link कॉपी</button>
    <button id="rlm" class="sec" style="width:100%;margin-top:6px">📋 पूरा मैसेज कॉपी (link + ID)</button>
    ${m?`<a href="https://wa.me/91${m}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" style="text-decoration:none"><button class="ok" style="width:100%;margin-top:6px">💬 ${esc(u.name)} को WhatsApp पर भेजें</button></a>`:""}</div>`;
  { const e=$("#rle"); if(e) e.onclick=async()=>{ const v=(prompt("नया 8 अंक का सारथी ID लिखें (पुराना link बंद हो जाएगा, पुराने लाभ मित्र इसी सारथी के रहेंगे):",code)||"").replace(/\D/g,""); if(!v||v===code) return;
      if(!/^[1-9]\d{7}$/.test(v)) return toast("ID 8 अंक का हो, 0 से शुरू न हो");
      try{ if((await getDoc(doc(db,"refCodes",v))).exists()) return toast("यह ID पहले से किसी और का है");
        await setDoc(doc(db,"refCodes",v),{uid:u.id}); await deleteDoc(doc(db,"refCodes",code));
        const cs=await getDocs(query(collection(db,"tCustomers"),where("ref","==",u.id))); for(const d of cs.docs){ if(d.data().refCode===code) await updateDoc(d.ref,{refCode:v}).catch(()=>{}); }
        toast("✅ नया ID: "+v); showRefLink(u); }catch(x){ toast(errMsg(x)); } }; }
  $("#rlx").onclick=()=>p.classList.add("hidden"); $("#rlc").onclick=()=>cp(code,"📋 ID कॉपी हो गया"); $("#rll").onclick=()=>cp(link,"📋 link कॉपी हो गया"); $("#rlm").onclick=()=>cp(msg,"📋 मैसेज कॉपी हो गया");
};
showTourCust = function showTourCust(c){
  const p=$("#popup"); p.classList.remove("hidden"); const unsub=[];
  const close=()=>{ unsub.forEach(u=>{try{u()}catch(_){}}); p.classList.add("hidden"); };
  const tgU=String(c.tg||"").replace(/^@/,"");
  p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🧳 ${esc(c.name)}</h3><button class="sec sm" id="tcx">बंद</button></div>
    <p class="muted">📱 ${esc(c.mobile)} · WhatsApp ${esc(c.wa)}<br>✉️ ${esc(c.mail)}${c.tg?` · ✈️ ${esc(c.tg)}`:""}<br>🪪 ${esc(c.idType)}: <b>${esc(c.idNo)}</b> · जुड़े: ${fmtD(c.at)}</p>
    <div id="tcId" style="margin:8px 0">${idCardHtml(c,"","tour/logo-192.jpg")}</div>
    <div class="row" style="gap:6px"><label class="sec sm" style="flex:1;text-align:center;padding:8px;border-radius:8px;cursor:pointer">📸 ID फ़ोटो लगाएँ<input id="tcIdF" type="file" accept="image/*" style="display:none"></label><button class="sec sm" id="tcIdSay" style="flex:1">🔊 पहचान सुनें</button></div>
    <button class="sec sm" id="tcVcf" style="width:100%;margin-top:6px">📇 फ़ोन/Google में नाम से सेव करें</button>
    <h3>💬 बात</h3><div id="tcChat" style="max-height:34vh;overflow:auto;display:flex;flex-direction:column;gap:6px"></div>
    <div class="row" style="margin-top:6px"><input id="tcM" maxlength="500" placeholder="संदेश…" style="flex:1"><button id="tcS" style="flex:none;width:auto">भेजें</button></div>
    <div class="row" style="margin-top:6px"><button class="sec sm" id="tcWa">💬 WhatsApp पर भी</button><button class="sec sm" id="tcTg">✈️ Telegram पर भी</button></div>
    <h3 style="margin-top:14px">💰 लेन-देन</h3><div id="tcTx" class="list"></div>
    <div class="row"><select id="txT" style="flex:1"><option value="bill">🧾 बिल</option><option value="jama">✅ जमा</option></select><input id="txA" inputmode="numeric" placeholder="₹" style="flex:1"></div>
    <input id="txN" placeholder="किस लिए (जैसे: गोवा टूर, एडवांस)" maxlength="80" style="margin-top:6px"><button id="txGo" class="ok" style="width:100%;margin-top:6px">➕ लेन-देन जोड़ें</button>
    <h3 style="margin-top:14px">📄 डॉक्यूमेंट</h3><div id="tcDocs"></div></div>`;
  $("#tcx").onclick=close;
  unsub.push(onSnapshot(query(collection(db,"tMsgs"),where("uid","==",c.id),limit(300)),s=>{ const r=s.docs.map(d=>d.data()).sort((a,b)=>(toD(a.at)||new Date())-(toD(b.at)||new Date())); const el=$("#tcChat"); if(!el) return;
    el.innerHTML=r.map(m=>`<div style="max-width:82%;padding:7px 10px;border-radius:12px;${m.from==="a"?"align-self:flex-end;background:#dbe8fb":"align-self:flex-start;background:#eef1f6"}">${esc(m.text)}<div class="muted" style="font-size:11px">${m.from==="a"?"आप":m.from==="w"?"🤝 "+esc(m.wname||"सहयोगी"):esc(c.name)} · ${fmtD(m.at)} ${fmtT(m.at)}</div></div>`).join("")||`<p class="muted">अभी कोई बात नहीं</p>`; el.scrollTop=el.scrollHeight; },()=>{}));
  unsub.push(onSnapshot(query(collection(db,"tTxn"),where("uid","==",c.id),limit(300)),s=>{ const r=s.docs.map(d=>d.data()).sort((a,b)=>(toD(b.at)||0)-(toD(a.at)||0)); let j=0,k=0; r.forEach(x=>{ if(x.type==="jama") j+=+x.amt||0; else k+=+x.amt||0; }); const el=$("#tcTx"); if(!el) return;
    el.innerHTML=`<div class="between"><b>बिल ₹${k.toLocaleString("en-IN")}</b><b style="color:var(--ok)">जमा ₹${j.toLocaleString("en-IN")}</b><b style="color:var(--bad)">बाकी ₹${Math.max(0,k-j).toLocaleString("en-IN")}</b></div>`+r.map(x=>`<div class="between"><span>${x.type==="jama"?"✅ जमा":"🧾 बिल"} · ${esc(x.note||"")}<br><span class="muted">${fmtD(x.at)} ${fmtT(x.at)}</span></span><b>₹${(+x.amt||0).toLocaleString("en-IN")}</b></div>`).join(""); },()=>{}));
  $("#tcIdSay").onclick=()=>wcSay(idSayText(c));
  // 📇 रजिस्टर नाम से कॉन्टैक्ट (vCard) — खोलते ही Google Contacts/फ़ोन में सही नाम से सेव
  $("#tcVcf").onclick=()=>{ const v=x=>String(x||"").replace(/[\r\n;,]/g," ").trim(), nm=v(c.name)||"सदस्य", d=s=>String(s||"").replace(/\D/g,"").slice(-10);
    const L=["BEGIN:VCARD","VERSION:3.0","FN:"+nm+" (DIP "+idOf(c)+")","N:;"+nm+" (DIP "+idOf(c)+");;;","ORG:DIP Tour & Travels"];
    if(d(c.mobile)) L.push("TEL;TYPE=CELL:+91"+d(c.mobile)); if(d(c.wa)&&d(c.wa)!==d(c.mobile)) L.push("TEL;TYPE=WhatsApp:+91"+d(c.wa));
    if(c.mail) L.push("EMAIL:"+v(c.mail)); if(c.tg) L.push("NOTE:Telegram "+v(c.tg)+" · DIP ID "+idOf(c)); else L.push("NOTE:DIP ID "+idOf(c)); L.push("END:VCARD");
    const txt=L.join("\r\n")+"\r\n", fn=(nm.replace(/[^\p{L}\p{M}\p{N} ]/gu,"").trim()||"contact")+".vcf";
    try{ if(window.MCNative&&MCNative.saveFile){ const u8=new TextEncoder().encode(txt); let bin=""; for(let i=0;i<u8.length;i+=8192) bin+=String.fromCharCode.apply(null,u8.subarray(i,i+8192)); MCNative.saveFile(fn,"text/x-vcard",btoa(bin)); }
      else { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([txt],{type:"text/x-vcard"})); a.download=fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
      toast("📇 "+fn+" सेव — उसे खोलें, फिर Google Contacts चुनें"); }catch(_){ toast("सेव नहीं हुआ, दोबारा दबाएँ"); } };
  $("#tcIdF").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; toast("⏳ फ़ोटो लग रही है…");
    try{ const img=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>{ const im=new Image(); im.onload=()=>{ const k=Math.min(1,400/Math.max(im.width,im.height)), cv=document.createElement("canvas"); cv.width=Math.round(im.width*k); cv.height=Math.round(im.height*k); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); res(cv.toDataURL("image/jpeg",0.7)); }; im.onerror=rej; im.src=r.result; }; r.onerror=rej; r.readAsDataURL(f); });
      await addDoc(collection(db,"tDocs"),{uid:c.id,name:ID_PHOTO,img,at:serverTimestamp()}); $("#tcId").innerHTML=idCardHtml(c,img,"tour/logo-192.jpg"); e.target.value=""; toast("✅ ID फ़ोटो लग गई"); }catch(err){ toast(errMsg(err)); } };
  getDocs(query(collection(db,"tDocs"),where("uid","==",c.id),limit(50))).then(s=>{ { const P=s.docs.map(d=>d.data()).filter(x=>x.name===ID_PHOTO).sort((a,b)=>(toD(b.at)||0)-(toD(a.at)||0))[0]; const el2=$("#tcId"); if(P&&el2) el2.innerHTML=idCardHtml(c,P.img,"tour/logo-192.jpg"); } const el=$("#tcDocs"); if(el) el.innerHTML=s.docs.map(d=>{ const x=d.data(); return `<p class="muted">📄 ${esc(x.name)} · ${fmtD(x.at)}</p>${safeImg(x.img)?`<img src="${safeImg(x.img)}" style="max-width:100%;border-radius:10px">`:""}`; }).join("")||`<p class="muted">कोई डॉक्यूमेंट नहीं</p>`; }).catch(()=>{});
  const cur=()=>$("#tcM").value.trim();
  $("#tcS").onclick=async()=>{ const t=cur(); if(!t) return; $("#tcS").disabled=true;
    try{ await addDoc(collection(db,"tMsgs"),{uid:c.id,from:"a",text:t.slice(0,500),at:serverTimestamp()}); tMail("💬 DIP Tour संदेश → "+c.name,{"ग्राहक":c.name,"मोबाइल":c.mobile,"आपका संदेश":t,"समय":new Date().toLocaleString("hi-IN")},c.mail); $("#tcM").dataset.last=t; $("#tcM").value=""; }catch(e){ toast(errMsg(e)); } $("#tcS").disabled=false; };
  const msgText=()=>cur()||$("#tcM").dataset.last||`नमस्ते ${c.name}! DIP Tour & Travels — आपका ऐप: ${TOUR_URL}`;
  $("#tcWa").onclick=()=>window.open(`https://wa.me/91${c.wa||c.mobile}?text=${encodeURIComponent(msgText())}`,"_blank");
  $("#tcTg").onclick=()=>window.open(tgU?`https://t.me/${tgU}`:`https://t.me/share/url?url=${encodeURIComponent(TOUR_URL)}&text=${encodeURIComponent(msgText())}`,"_blank");
  $("#txGo").onclick=async()=>{ const amt=parseInt(($("#txA").value||"").replace(/\D/g,""))||0, type=$("#txT").value, note=$("#txN").value.trim(); if(!amt) return toast("रकम डालें");
    try{ await addDoc(collection(db,"tTxn"),{uid:c.id,type,amt,note,by:me.uid,at:serverTimestamp()}); $("#txA").value=""; $("#txN").value=""; toast("✅ लेन-देन जुड़ा");
      tMail("💰 DIP Tour लेन-देन — "+c.name,{"ग्राहक":c.name,"मोबाइल":c.mobile,"प्रकार":type==="jama"?"जमा":"बिल","रकम ₹":amt,"किस लिए":note||"—","समय":new Date().toLocaleString("hi-IN")},c.mail); }catch(e){ toast(errMsg(e)); } };
};
calcPay = async function calcPay(y, m){
  const s0=new Date(y,m,1), e0=new Date(y,m+1,1), inM=v=>{ const t=toD(v); return t && t>=s0 && t<e0; };
  const W=(await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin"&&u.status!=="pending");
  const D=(await getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(3000)))).docs.map(d=>d.data()).filter(d=>inM(d.start));
  const R=(await getDocs(query(collection(db,"reports"),orderBy("at","desc"),limit(3000)))).docs.map(d=>d.data()).filter(r=>inM(r.at));
  const C=(await getDocs(collection(db,"tCustomers"))).docs.map(d=>({id:d.id,...d.data()}));
  const F=(await getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(3000)))).docs.map(d=>d.data());
  return W.map(u=>{ const p=u.pay||{}, mine=D.filter(d=>d.uid===u.id), days=new Set(mine.map(d=>toD(d.start).toDateString())).size;
    const mins=mine.reduce((t,d)=>t+Math.max(0,((toD(d.end)||new Date())-toD(d.start))/60000),0);
    const myC=C.filter(c=>c.ref===u.id), newC=myC.filter(c=>inM(c.at)).length, ids=new Set(myC.map(c=>c.id));
    const kaam=R.filter(r=>r.uid===u.id).reduce((t,r)=>t+(+r.cnt||0),0);
    const sale=R.filter(r=>r.uid===u.id).reduce((t,r)=>t+(+r.amt||0),0), fups=F.filter(f=>f.uid===u.id && inM(f.at)).length;
    const sal=+p.amt ? (p.per==="day" ? (+p.amt)*days : +p.amt) : 0;
    const com=+p.comm ? (p.ct==="pct" ? Math.round(sale*(+p.comm)/100) : kaam*(+p.comm)) : 0;
    return {name:u.name||"", days, hrs:Math.round(mins/6)/10, newC, fups, kaam, sale, sal, com, total:sal+com, payT:payText(p)||"सैलरी नहीं भरी"}; });
};
payReport = async function payReport(){
  const p=$("#popup"); p.classList.remove("hidden"); const n=new Date(), pm=new Date(n.getFullYear(),n.getMonth()-1,1);
  const mName=d=>d.toLocaleDateString("hi-IN",{month:"long",year:"numeric"});
  p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">💰 सैलरी + कमीशन</h3><button class="sec sm" id="pyX">बंद</button></div>
    <div class="row" style="margin:8px 0;gap:6px"><button class="sec sm" id="pyC">${mName(n)}</button><button class="sec sm" id="pyP">${mName(pm)}</button></div><div id="pyB" class="muted">महीना चुनें</div></div>`;
  $("#pyX").onclick=()=>p.classList.add("hidden");
  const run=async d=>{ const b=$("#pyB"); b.textContent="⏳ हिसाब बन रहा है…";
    try{ const rows=await calcPay(d.getFullYear(), d.getMonth()), rs=v=>"₹"+(+v||0).toLocaleString("en-IN");
      b.innerHTML=`<div class="list">${rows.map(r=>`<div><div class="between"><b>${esc(r.name)}</b><b>${rs(r.total)}</b></div><span class="muted">${r.days} दिन · ${r.hrs} घंटे · नए लाभ मित्र ${r.newC} · काम ${r.kaam} · follow-up ${r.fups} · बिक्री ${rs(r.sale)}<br>सैलरी ${rs(r.sal)} + कमीशन ${rs(r.com)} (${esc(r.payT)})</span></div>`).join("")||"कोई सारथी नहीं"}</div><button class="ok" id="pyE" style="width:100%;margin-top:8px">📥 Excel फ़ाइल</button>`;
      $("#pyE").onclick=()=>{ const q=v=>`"${String(v??"").replace(/"/g,'""')}"`;
        const csv="\ufeff"+[["नाम","ड्यूटी दिन","घंटे","नए लाभ मित्र","काम","follow-up","बिक्री ₹","सैलरी ₹","कमीशन ₹","कुल ₹","सैलरी नियम"]].concat(rows.map(r=>[r.name,r.days,r.hrs,r.newC,r.kaam,r.fups,r.sale,r.sal,r.com,r.total,r.payT])).map(r=>r.map(q).join(",")).join("\r\n");
        saveCsv(`salary-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}.csv`, csv); toast("📥 सैलरी + कमीशन की Excel बनी"); };
    }catch(e){ b.textContent=errMsg(e); } };
  $("#pyC").onclick=()=>run(n); $("#pyP").onclick=()=>run(pm);
};
pageHome = function pageHome(){
  app.innerHTML = `<div class="card" style="border:3px solid #7048e8;background:linear-gradient(135deg,#2a1b5e,#4a2fb0);color:#fff"><h3 style="margin:0">💻 सॉफ्टवेयर का काम — यहीं से</h3><p style="margin:6px 0;font-size:14px;opacity:.95">सारे कनेक्टर, पेज और टूल एक जगह। सीखिए और अपने लोगों को भी सिखाइए — सॉफ्टवेयर का काम हर जगह यहीं से।</p><div class="row" style="gap:6px"><button id="hSoft1" style="flex:1;background:#fff;color:#4a2fb0">📚 सॉफ्टवेयर सीखो</button><button id="hSoft2" style="flex:1;background:#fff;color:#4a2fb0">📋 सारे काम</button><button id="hSoft3" style="flex:1;background:#fff;color:#4a2fb0">🧊 3D</button></div><button id="hHub" style="width:100%;margin-top:8px;background:#fff;color:#4a2fb0;font-weight:800">🏭 काम हब — सब एक जगह</button></div><div class="card" style="border:2px solid #7048e8" id="ownerPhonesCard"><h3 style="margin:0">🔐 मालिक के फ़ोन</h3><p class="muted" style="margin:4px 0">आपके जो फ़ोन मालिक पैनल खोल सकते हैं। नया फ़ोन खुलने पर यहाँ "✅ मंज़ूर" दबाएँ — वहाँ अपने-आप चालू हो जाएगा।</p><div class="list" id="ownerPhones"><p class="muted">लोड हो रहा है…</p></div></div><div class="card hidden" id="devOk" style="border:2px solid #7048e8"></div><div class="card hidden" id="pcReqs" style="border:2px solid #c0262d"></div><div class="card hidden" id="wReqs" style="border:2px solid #f08c00"></div><div class="card"><h3>👷 आज हर सारथी</h3><div class="list" id="wToday"><p class="muted">लोड हो रहा है…</p></div></div><div class="stat"><div id="tapOn" style="cursor:pointer"><span class="muted">अभी ड्यूटी पर 👆</span><b id="sOn">0</b></div><div id="tapLive" style="cursor:pointer;border-color:#c0262d"><span class="muted">🔴 लाइव जाँच 👆</span><b style="font-size:16px">स्क्रीन + चेहरा</b></div><div id="tapAll" style="cursor:pointer"><span class="muted">कुल सारथी 👆</span><b id="sAll">0</b></div></div>
    <div class="card" style="border:2px solid #1a56a8"><h3>📞 सारथी से जुड़ें</h3><div class="list" id="quickW"><p class="muted">लोड हो रहा है…</p></div></div>
    <div class="card"><h3>अभी ड्यूटी पर</h3><div class="list" id="onNow"></div></div>
    <div class="card"><div class="between"><h3 style="margin:0">📝 सारथी रिपोर्ट (ताज़ा)</h3><span><button class="sec sm" id="repXls" style="width:auto">📥 रिपोर्ट Excel</button> <button class="sec sm" id="dutyXls" style="width:auto">📥 ड्यूटी Excel</button> <button class="ok sm" id="payXls" style="width:auto">💰 सैलरी + कमीशन</button></span></div>
      <p class="muted" id="bkInfo" style="margin:6px 0 0">🗄️ 3 महीने (90 दिन) का डेटा रखा जाता है, उससे पुराना रोज़ रात अपने-आप हटता है।</p>${isOwner?`<div class="row" style="gap:6px;margin-top:6px"><button class="sec sm" id="bkMake" style="width:auto">🗄️ पासवर्ड वाला बैकअप</button><button class="sec sm" id="bkOpen" style="width:auto">🔓 बैकअप जाँचें</button><button class="sec sm" id="wkVid" style="width:auto">🎬 हफ़्ते का वीडियो-सार</button></div>`:""}<div class="list" id="repList" style="margin-top:8px"><p class="muted">लोड हो रहा है…</p></div></div>
    <div class="card"><div class="between"><h3 style="margin:0">ड्यूटी रिपोर्ट</h3><input type="date" id="dt" style="width:auto"></div><div class="list" id="rep" style="margin-top:8px"></div></div>
    ${isOwner?`<div class="card"><h3>✈️ मुझे Telegram पर</h3><p class="muted">रोज़ रात 9 बजे पूरे दिन की रिपोर्ट, सुबह 9 बजे आज की follow-up, 2 घंटे खाली बैठने का alert और महीने की 1 तारीख को सैलरी + कमीशन — सीधे आपके Telegram पर।</p><a id="ownTg" href="#" style="display:block;width:100%;background:#229ED9;color:#fff;text-align:center;padding:13px;border-radius:10px;font-weight:700;text-decoration:none;box-sizing:border-box;font-size:16px">✈️ अपना Telegram जोड़ें</a></div>`:""}
    <div class="card"><div class="between"><h3 style="margin:0">🔐 ऐप PIN</h3><button class="sec sm" style="width:auto" onclick="window.__setPin()">${localStorage.getItem("mcPin")?"बदलें / हटाएँ":"PIN लगाएँ"}</button></div><p class="muted" style="margin:4px 0 0">इस फ़ोन पर मालिक पैनल खोलते समय PIN पूछेगा</p></div>
    <div class="card" id="myDutyCard"><h3>मेरी ड्यूटी</h3><button class="sec" id="openMyDuty">मेरी ड्यूटी शुरू/खत्म करें</button></div>`;
  $("#openMyDuty").onclick = () => { clearPage(); pageDuty(); };
  { const B=location.pathname.replace(/[^/]*$/,""); const s1=$("#hSoft1"), s2=$("#hSoft2"); if(s1) s1.onclick=()=>{ try{ window.open(B+"seekho/","_blank"); }catch(_){} }; if(s2) s2.onclick=()=>{ try{ window.open(B+"kaam/","_blank"); }catch(_){} }; const s3=$("#hSoft3"); if(s3) s3.onclick=()=>{ try{ window.open(B+"3d/","_blank"); }catch(_){} }; const hb=$("#hHub"); if(hb) hb.onclick=()=>{ try{ window.showHub&&window.showHub(); }catch(_){} }; }
  if(isOwner){ const meId=(window.__meraPhone||""); psub(onSnapshot(collection(db,"ownerDev"), s=>{ const el=$("#ownerPhones"); if(!el) return; const R=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ok===b.ok?0:a.ok?1:-1));
    el.innerHTML=R.map(r=>`<div class="between" style="padding:6px 0;border-bottom:1px solid #e5e7eb"><span><b>${esc(r.name||"फ़ोन")}</b>${r.id===meId?' <span class="pill ok">यह फ़ोन</span>':""}<br><span class="muted">ID ${esc(String(r.id).slice(-4))} · ${r.ok?"✅ मंज़ूर":"⏳ इंतज़ार"} · ${fmtD(r.at)}</span></span><span>${r.ok?(r.id===meId?"":`<button class="bad sm odv" data-off="${esc(r.id)}" style="width:auto">🗑️ हटाओ</button>`):`<button class="ok sm odv" data-on="${esc(r.id)}" style="width:auto">✅ मंज़ूर</button>`}</span></div>`).join("")||'<p class="muted">अभी कोई फ़ोन नहीं</p>';
    el.querySelectorAll(".odv").forEach(b=>b.onclick=async()=>{ try{ if(b.dataset.on){ await updateDoc(doc(db,"ownerDev",b.dataset.on),{ok:true}); toast("✅ फ़ोन मंज़ूर — अब वहाँ खुल जाएगा"); } else { if(!confirm("यह फ़ोन हटाएँ? वहाँ मालिक पैनल बंद हो जाएगा।")) return; await updateDoc(doc(db,"ownerDev",b.dataset.off),{ok:false}); toast("🗑️ फ़ोन हटाया"); } }catch(e){ toast(errMsg(e)); } }); },()=>{})); }
  /* बैच 6: 🙋 वर्कर की माँगें (छुट्टी मंज़ूर/नामंज़ूर, दिक्कत देखी) + 👷 आज हर वर्कर का काम */
  psub(onSnapshot(query(collection(db,"wreq"),where("status","==","new"),limit(40)), s=>{ const el=$("#wReqs"); if(!el) return; const R=s.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.kind!=="note").sort((a,b)=>(toD(b.at)||0)-(toD(a.at)||0));
    el.classList.toggle("hidden",!R.length); el.innerHTML=`<h3>🙋 माँगें और नए लोग (${R.length})</h3>`+R.map(r=>`<div><div class="between"><span><b>${esc(r.name)}</b> · ${r.kind==="lead"?("🆕 जुड़ना चाहता है"+(r.phone?" · 📱 "+esc(r.phone):"")+(r.tg?' · <a href="https://t.me/'+esc(r.tg)+'" target="_blank" rel="noopener">✈️ जवाब दें</a>':"")):(r.kind==="leave"?"🏖️ छुट्टी "+esc(r.from)+(r.to&&r.to!==r.from?" से "+esc(r.to):"")+" — "+esc(r.text):esc(r.text))}<br><span class="muted">${r.kind==="lead"&&r.text?esc(r.text)+" · ":""}${fmtD(r.at)} ${fmtT(r.at)}</span></span></div>
      <div class="row" style="gap:6px;margin-top:4px">${r.kind==="leave"?`<button class="ok sm" data-wq="${r.id}|ok">✅ मंज़ूर</button><button class="bad sm" data-wq="${r.id}|no">❌ नामंज़ूर</button>`:`<button class="sec sm" data-wq="${r.id}|seen">👀 देख लिया</button>`}</div></div>`).join("");
    el.querySelectorAll("[data-wq]").forEach(b=>b.onclick=async()=>{ const [id,st]=b.dataset.wq.split("|"); try{ await updateDoc(doc(db,"wreq",id),{status:st,seenAt:serverTimestamp()}); toast(st==="ok"?"✅ छुट्टी मंज़ूर":st==="no"?"❌ नामंज़ूर":"👀 ठीक"); }catch(e){ toast(errMsg(e)); } }); },()=>{}));
  (async()=>{ try{ const T0=new Date(); T0.setHours(0,0,0,0);
    const [us,ds,fs]=await Promise.all([getDocs(collection(db,"users")),getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(80))),getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(300)))]);
    const D=ds.docs.map(d=>d.data()).filter(d=>(toD(d.start)||0)>=T0), F=fs.docs.map(d=>d.data()).filter(f=>(toD(f.at)||0)>=T0);
    const W=us.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin"&&u.active!==false&&u.status!=="pending");
    const el=$("#wToday"); if(!el) return;
    el.innerHTML=W.map(u=>{ const md=D.filter(d=>d.uid===u.id), hrs=md.reduce((a,d)=>a+Math.max(0,((toD(d.end)||new Date())-toD(d.start))/36e5),0), on=md.some(d=>!d.end), n=new Set(F.filter(f=>f.uid===u.id).map(f=>f.cust)).size, tg=+(u.pay?.tgt)||0;
      return `<div class="between"><span><b>${esc(u.name)}</b> ${on?'<span class="pill ok">ड्यूटी पर</span>':md.length?'':'<span class="pill bad">आज नहीं आया</span>'}<br><span class="muted">🕘 ${hrs.toFixed(1)} घं · 📝 ${n}${tg?" / "+tg:""} लाभ मित्र</span></span>${tg?`<span style="font-weight:bold;color:${n>=tg?"#2b8a3e":"#f08c00"}">${Math.min(100,Math.round(n*100/tg))}%</span>`:""}</div>`; }).join("")||'<p class="muted">कोई सारथी नहीं</p>';
  }catch(e){ const el=$("#wToday"); if(el) el.innerHTML='<p class="muted">'+esc(errMsg(e))+'</p>'; } })();
  if(isOwner && !window.__wLight){ window.__wLight=1;
    const L=document.createElement("div"); L.id="workLight";
    L.style.cssText="position:fixed;top:calc(env(safe-area-inset-top,0px) + 4px);left:8px;right:8px;z-index:99999;display:flex;align-items:center;gap:8px;padding:11px 12px;border-radius:12px;font-size:15px;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer;color:#fff;background:#15803d";
    L.innerHTML='<span id="wlDot">🟢</span><span id="wlTxt" style="flex:1">काम चल रहा है · सब ठीक</span><span id="wlClk" style="font-variant-numeric:tabular-nums"></span>';
    document.body.appendChild(L);
    let pend=0, leads=0;
    const wlRender=()=>{ const dot=$("#wlDot"),txt=$("#wlTxt"); if(!dot) return; const need=pend+leads;
      if(need>0){ L.style.background="#c0262d"; dot.textContent="🔴"; txt.textContent="लाल — ध्यान चाहिए: "+(pend?pend+" मंज़ूरी ":"")+(leads?leads+" नए लोग":""); }
      else { L.style.background="#15803d"; dot.textContent="🟢"; txt.textContent="हरा — काम चल रहा है, आप आराम से रहिए"; } };
    const wlClk=()=>{ const c=$("#wlClk"); if(c) c.textContent=new Date().toLocaleTimeString("hi-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"}); };
    setInterval(wlClk,1000); wlClk();
    L.onclick=()=>{ try{ window.showReport&&window.showReport(); }catch(_){} };
    try{ psub(onSnapshot(collection(db,"users"), s=>{ pend=s.docs.filter(d=>d.data().role!=="admin"&&d.data().status==="pending").length; wlRender(); },()=>{})); }catch(_){}
    try{ psub(onSnapshot(query(collection(db,"wreq"),where("status","==","new"),limit(40)), s=>{ leads=s.docs.map(d=>d.data()).filter(r=>r.kind!=="note").length; wlRender(); },()=>{})); }catch(_){}
    wlRender();
  }
  { const ot=$("#ownTg"); if(ot){ ot.onclick=(e)=>{ if(ot.getAttribute("href")==="#"){ e.preventDefault(); tgLink({id:OWNER_UID,name:"मालिक (आप)",mobile:""}); } };
      (async()=>{ try{ const a=await getDoc(doc(db,"meta","telegram")); const m=a.exists()?a.data():{}; const b=await getDoc(doc(db,"secrets","tg_"+OWNER_UID)); const t=b.exists()?b.data():{}; const link=(m.bot&&t.code)?`https://t.me/${m.bot}?start=${t.code}`:""; if(link){ ot.setAttribute("href",link); ot.removeAttribute("target"); ot.textContent=t.chat?"✈️ Telegram से जुड़ा ✔ — फिर खोलें":"✈️ Telegram खोलें — यहाँ दबाएँ"; } }catch(_){} })(); } }
  $("#payXls").onclick = () => payReport();
  const dt = $("#dt"); const today = new Date(), todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`; dt.value = todayStr;
  let all = [];
  const render = () => {
    const open = all.filter(r=>!r.end);
    const far = open.filter(r=>r.awayKm>LIMIT_KM);
    $("#sOn").innerHTML = open.length + (far.length?` <span class="pill bad">⚠️ ${far.length} दूर</span>`:"");
    $("#onNow").innerHTML = open.sort((a,b)=>(b.awayKm||0)-(a.awayKm||0)).map(r=>{ const away=r.awayKm>LIMIT_KM, has=r.lastLat!=null;
      return `<div><div class="between"><span>${esc(r.name)}<br><span class="muted">${devName(r.dev)} · ${shiftName(r.shift)} · ${fmtT(r.start)} से${r.lastAt?` · जाँच ${fmtT(r.lastAt)}`:""}</span></span><span class="pill ${away||r.idleAlert?"bad":"ok"}">${away?`⚠️ ${r.awayKm} km दूर`:r.idleAlert?"⚠️ फ़ोन से दूर":fmtDur(r.start)}</span></div>
      ${r.idleAlert?`<p class="pill bad" style="font-size:13px">📵 ${fmtT(r.idleAt)} पर OK नहीं दबाया (1 घंटा हलचल नहीं)</p>`:""}
      ${toD(r.noWorkAt)&&Date.now()-toD(r.noWorkAt)<2*3600e3?`<p class="pill warn" style="font-size:13px">⚠️ 2 घंटे से कोई follow-up/रिपोर्ट नहीं (${fmtT(r.noWorkAt)})</p>`:""}
      ${r.dev==="pc"&&toD(r.scrOff)&&(!toD(r.scrOn)||toD(r.scrOn)<toD(r.scrOff))?`<p class="pill bad" style="font-size:13px">🖥️ ${fmtT(r.scrOff)} से स्क्रीन शेयर बंद</p>`:""}
      <div class="row" style="margin-top:6px"><button class="sm golive" data-uid="${esc(r.uid)}" data-name="${esc(r.name)}" style="background:#c0262d">🔴 लाइव: स्क्रीन + चेहरा + आवाज़</button><button class="sec sm qmsg2" data-uid="${esc(r.uid)}" data-name="${esc(r.name)}">💬 मैसेज</button>${r.vidRec?`<button class="sec sm vidrec" data-rec="${esc(r.vidRec)}">🎥 आखिरी रिकॉर्डिंग देखें</button>`:""}</div><div class="vidbox"></div>
      ${toD(r.watchReq)&&(!toD(r.watchAt)||toD(r.watchAt)<toD(r.watchReq))&&Date.now()-toD(r.watchReq)<5*60000?`<p class="muted">⏳ 30 सेकंड का वीडियो आ रहा है… सारथी का ऐप खुला होना चाहिए</p>`:""}
      ${r.chkAt&&!r.idleAlert?`<p class="muted">📸 आखिरी सेल्फ़ी जाँच: ${fmtT(r.chkAt)} ${safeImg(r.chkImg)?`<img src="${safeImg(r.chkImg)}" style="width:40px;height:40px;object-fit:cover;border-radius:8px;vertical-align:middle">`:""}</p>`:""}
      ${has?`<a href="https://maps.google.com/?q=${r.lastLat},${r.lastLng}" target="_blank" rel="noopener">📍 अभी की जगह देखें</a>`:`<span class="muted">📍 जगह अभी नहीं मिली</span>`}</div>`; }).join("") || `<p class="muted">अभी कोई ड्यूटी पर नहीं</p>`;
    const [y,m,d] = dt.value.split("-").map(Number); const s=new Date(y,m-1,d), e=new Date(y,m-1,d+1);
    const day = all.filter(r=>{const t=toD(r.start); return t && t>=s && t<e;});
    $("#rep").innerHTML = day.map(r=>`<div class="between"><span>${esc(r.name)} · ${shiftName(r.shift)}<br><span class="muted">${fmtT(r.start)} – ${r.end?fmtT(r.end):"चालू"}</span></span><span><span class="pill ${r.end?"":"ok"}">${fmtDur(r.start,r.end)}</span> <button class="sec sm tlBtn" data-id="${esc(r.id)}" style="width:auto">⏱️ टाइमलाइन</button></span></div>`).join("") || `<p class="muted">इस दिन कोई ड्यूटी नहीं</p>`;
  };
  dt.onchange = render;
  psub(onSnapshot(query(collection(db,"duty"),orderBy("start","desc"),limit(300)), s => { all = s.docs.map(d=>({id:d.id,...d.data()})); render(); }, e=>toast(errMsg(e))));
  getDocs(collection(db,"users")).then(us=>{ const el=$("#quickW"); if(!el) return; const W=us.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=="admin"&&u.status!=="pending");
    el.innerHTML = W.map(u=>`<div class="between" style="gap:6px"><b style="flex:1">${esc(u.name)}</b><button class="sec sm qmsg" data-uid="${u.id}" data-name="${esc(u.name)}" style="width:auto">💬</button>${mobDigits(u.mobile)?`<a href="https://wa.me/91${mobDigits(u.mobile)}" target="_blank" rel="noopener"><button class="sec sm" style="width:auto">📹 कॉल</button></a>`:""}<button class="sec sm qwatch" data-uid="${u.id}" data-name="${esc(u.name)}" style="width:auto">🔴 लाइव</button></div>`).join("") || `<p class="muted">अभी कोई सारथी नहीं</p>`;
    el.querySelectorAll(".qmsg").forEach(b=>b.onclick=()=>showMsgBox(b.dataset.uid,b.dataset.name));
    el.querySelectorAll(".qwatch").forEach(b=>b.onclick=()=>showLive(b.dataset.uid,b.dataset.name||"सारथी"));
    if(0) el.querySelectorAll(".qwatch").forEach(b=>b.onclick=async()=>{ try{ const ds=(await getDocs(query(collection(db,"duty"),where("uid","==",b.dataset.uid)))).docs.filter(d=>!d.data().end); if(!ds.length) return toast("यह सारथी अभी ड्यूटी पर नहीं है"); await updateDoc(ds[0].ref,{watchReq:serverTimestamp()}); toast("👁️ स्क्रीन + चेहरे का 30 सेकंड वीडियो माँगा — होम पर 'आखिरी रिकॉर्डिंग देखें' में आएगा"); showScreen(b.dataset.uid, b.dataset.name||"सारथी", ds[0].id); }catch(e){ toast(errMsg(e)); } });
  }).catch(()=>{});
  $("#tapOn").onclick=()=>showWorkerList(true); $("#tapAll").onclick=()=>showWorkerList(false);
  $("#tapLive").onclick=async()=>{ const on=all.filter(r=>!r.end); if(!on.length) return toast("अभी कोई ड्यूटी पर नहीं है");
    if(on.length===1) return showLive(on[0].uid,on[0].name||"सारथी"); const p=$("#popup"); p.classList.remove("hidden");
    p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">🔴 किसे लाइव देखें?</h3><button class="sec sm" id="tlx">बंद</button></div><div class="list">${on.map(r=>`<div class="between"><b>${esc(r.name)}</b><span><button class="sec sm tlm" data-uid="${esc(r.uid)}" data-name="${esc(r.name)}" style="width:auto">💬</button> <button class="sm tlv" data-uid="${esc(r.uid)}" data-name="${esc(r.name)}" style="width:auto;background:#c0262d">🔴 लाइव</button></span></div>`).join("")}</div></div>`;
    $("#tlx").onclick=()=>p.classList.add("hidden"); p.querySelectorAll(".tlv").forEach(b=>b.onclick=()=>showLive(b.dataset.uid,b.dataset.name)); p.querySelectorAll(".tlm").forEach(b=>b.onclick=()=>showMsgBox(b.dataset.uid,b.dataset.name)); };
  // 💻 PC/लैपटॉप पर काम की अनुमति — 30 सेकंड वीडियो देखकर ✅/❌
  /* 🔐 #110 नए फ़ोन/ब्राउज़र की मंज़ूरी (Telegram पर "हाँ ID" से भी) */
  if(isOwner) psub(onSnapshot(query(collection(db,"logins"),limit(300)), s => { const el=$("#devOk"); if(!el) return; const OLD=new Date("2026-12-02T01:00:00+05:30").getTime();
    const A=s.docs.map(d=>({id:d.id,...d.data()})), first={}; A.forEach(x=>{ const t=toD(x.at)?.getTime()||Infinity; if(!(x.uid in first) || t<first[x.uid]) first[x.uid]=t; });
    const R=A.filter(x=>!x.ok && !x.no && (toD(x.at)?.getTime()||Date.now())>=OLD && (toD(x.at)?.getTime()||Infinity)!==first[x.uid]);
    el.classList.toggle("hidden",!R.length);
    el.innerHTML=`<h3>🔐 नए फ़ोन/ब्राउज़र की मंज़ूरी (${R.length})</h3><div class="list">`+R.map(r=>`<div><b>${esc(r.name||"सारथी")}</b> <span class="muted">· ${esc(((String(r.ua||"").match(/\(([^)]+)\)/)||[])[1]||"").split(";").slice(-1)[0].trim()||"डिवाइस")} · ${fmtD(r.at)} ${fmtT(r.at)} · ID ${esc(r.dev)}</span>
      <div class="row" style="margin-top:6px;gap:6px"><button class="ok sm dvok" data-id="${esc(r.id)}">✅ मंज़ूरी दें</button><button class="bad sm dvno" data-id="${esc(r.id)}">❌ मना</button></div></div>`).join("")+`</div>`;
    el.querySelectorAll(".dvok,.dvno").forEach(b=>b.onclick=async()=>{ try{ await updateDoc(doc(db,"logins",b.dataset.id),b.classList.contains("dvok")?{ok:true,okAt:serverTimestamp()}:{no:true,okAt:serverTimestamp()}); toast(b.classList.contains("dvok")?"✅ मंज़ूरी दी":"❌ मना किया"); }catch(e){ toast(errMsg(e)); } }); }, ()=>{}));
  psub(onSnapshot(query(collection(db,"devReq"),where("status","==","pending")), s => { const el=$("#pcReqs"); if(!el) return; const R=s.docs.map(d=>({id:d.id,...d.data()}));
    el.classList.toggle("hidden",!R.length);
    el.innerHTML=`<h3>💻 PC/लैपटॉप पर काम की अनुमति (${R.length})</h3><div class="list">`+R.map(r=>`<div><b>${esc(r.name||"सारथी")}</b> <span class="muted">· ${devName(r.dev)} · ${fmtD(r.at)} ${fmtT(r.at)}</span>
      <div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap"><button class="ok sm pcok" data-id="${esc(r.id)}">✅ आज के लिए अनुमति</button><button class="bad sm pcno" data-id="${esc(r.id)}">❌ मना</button>${r.rec?`<button class="sec sm vidrec" data-rec="${esc(r.rec)}">🎥 30 सेकंड वीडियो देखें</button><span style="flex-basis:100%"></span>`:""}</div></div>`).join("")+`</div>`;
    el.querySelectorAll(".pcok").forEach(b=>b.onclick=async()=>{ const e=new Date(); e.setHours(23,59,59,0); try{ await updateDoc(doc(db,"devReq",b.dataset.id),{status:"ok",okUntil:Timestamp.fromDate(e),by:me.uid,okAt:serverTimestamp()}); toast("✅ आज रात 12 बजे तक PC पर काम की अनुमति दी"); }catch(err){ toast(errMsg(err)); } });
    el.querySelectorAll(".pcno").forEach(b=>b.onclick=async()=>{ if(!confirm("PC पर काम की अनुमति मना करें?")) return; try{ await updateDoc(doc(db,"devReq",b.dataset.id),{status:"no",by:me.uid,okAt:serverTimestamp()}); toast("❌ मना कर दिया"); }catch(err){ toast(errMsg(err)); } });
  }, ()=>{}));
  psub(onSnapshot(collection(db,"users"), s => { $("#sAll").textContent = s.docs.filter(d=>d.data().role!=="admin"&&d.data().status!=="pending").length; }));
  $("#repXls").onclick = async () => { const b=$("#repXls"); b.disabled=true;
    try{ const s=await getDocs(query(collection(db,"reports"),orderBy("at","desc"),limit(1000)));
      const q=v=>`"${String(v??"").replace(/"/g,'""').replace(/\r?\n/g," ")}"`;
      const rows=[["तारीख","समय","नाम","मोबाइल","क्या काम किया","कितने काम/लाभ मित्र","बिक्री/कमाई ₹","दिक्कत/नोट","Gmail"]].concat(s.docs.map(d=>{ const r=d.data(); const t=toD(r.at); return [t?`${String(t.getDate()).padStart(2,"0")}-${String(t.getMonth()+1).padStart(2,"0")}-${t.getFullYear()}`:"",fmtT(r.at),r.name,r.mobile,r.text,r.cnt||0,r.amt||0,r.note,r.mail]; }));
      const csv="\ufeff"+rows.map(r=>r.map(q).join(",")).join("\r\n"); saveCsv(`worker-reports-${todayStr}.csv`, csv); toast(`📥 ${s.size} रिपोर्ट की Excel फ़ाइल बनी`);
    }catch(e){ toast(errMsg(e)); } b.disabled=false; };
  /* 🎬 #54 हफ़्ते का वीडियो-सार — पिछले 7 दिन का हिसाब छोटी स्लाइड-वीडियो में (फ़ोन पर ही बनता है, कोई सर्वर नहीं) */
  { const wv=$("#wkVid"); if(wv) wv.onclick=async()=>{ wv.disabled=true; wv.textContent="⏳ बन रहा है…";
    try{ const T0=Date.now()-7*864e5, inW=v=>(toD(v)?.getTime()||0)>=T0;
      const [us,ds,fs,rs,cs]=await Promise.all([getDocs(collection(db,"users")),getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(600))),getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(2000))),getDocs(query(collection(db,"reports"),orderBy("at","desc"),limit(500))),getDocs(collection(db,"tCustomers"))]);
      const W=us.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.id!==OWNER_UID&&u.role!=="admin");
      const D=ds.docs.map(d=>d.data()).filter(d=>inW(d.start)), F=fs.docs.map(d=>d.data()).filter(f=>inW(f.at)), R=rs.docs.map(d=>d.data()).filter(r=>inW(r.at)), C=cs.docs.map(d=>d.data()).filter(c=>inW(c.at));
      const hrs=id=>D.filter(d=>d.uid===id).reduce((t,d)=>t+Math.max(0,((toD(d.end)||new Date())-toD(d.start))/36e5),0);
      const rows=W.map(u=>({n:u.name||"सारथी",h:hrs(u.id),f:F.filter(f=>f.uid===u.id).length,c:C.filter(c=>c.ref===u.id).length,k:R.filter(r=>r.uid===u.id).reduce((t,r)=>t+(+r.cnt||0),0),dd:new Set(D.filter(d=>d.uid===u.id).map(d=>toD(d.start).toDateString())).size})).sort((a,b)=>b.h-a.h);
      const fd=t=>`${t.getDate()}/${t.getMonth()+1}`, tot=rows.reduce((t,r)=>t+r.h,0);
      const S=[["🎬 हफ़्ते का सार",[fd(new Date(T0))+" से "+fd(new Date())+" तक","MASTER CONNECTOR"]],
        ["📊 पूरी टीम",["⏱️ कुल ड्यूटी: "+tot.toFixed(1)+" घंटे","📞 follow-up: "+F.length,"🧳 नए लाभ मित्र: "+C.length,"📝 रिपोर्ट: "+R.length]],
        ...rows.map(r=>["👷 "+r.n,["⏱️ "+r.h.toFixed(1)+" घंटे · "+r.dd+" दिन","📞 follow-up: "+r.f,"🧳 नए लाभ मित्र: "+r.c,"🔢 काम: "+r.k]]),
        ...(rows.length?[["🏆 सबसे ज़्यादा समय",[rows[0].n,rows[0].h.toFixed(1)+" घंटे"]]]:[]),["🙏 धन्यवाद",["अगले हफ़्ते और बेहतर!"]]];
      const cv=document.createElement("canvas"); cv.width=720; cv.height=1280; const x=cv.getContext("2d");
      const draw=(i)=>{ const g=x.createLinearGradient(0,0,0,1280); g.addColorStop(0,"#14213d"); g.addColorStop(1,"#1a56a8"); x.fillStyle=g; x.fillRect(0,0,720,1280);
        x.fillStyle="#ffd166"; x.font="bold 58px sans-serif"; x.textAlign="center"; x.fillText(S[i][0],360,420);
        x.fillStyle="#fff"; x.font="40px sans-serif"; S[i][1].forEach((l,j)=>x.fillText(l,360,540+j*80));
        x.fillStyle="rgba(255,255,255,.5)"; x.font="26px sans-serif"; x.fillText((i+1)+" / "+S.length,360,1220); };
      const p=$("#popup"); p.classList.remove("hidden"); p.innerHTML=`<div class="card" style="text-align:center"><h3 style="margin:0 0 6px">🎬 हफ़्ते का वीडियो-सार</h3><div id="wkBox"></div><p class="muted" id="wkSt">वीडियो बन रहा है…</p><button class="sec" id="wkX">बंद</button></div>`;
      $("#wkX").onclick=()=>p.classList.add("hidden"); cv.style.cssText="width:100%;max-width:300px;border-radius:12px"; $("#wkBox").appendChild(cv);
      const canRec=cv.captureStream&&window.MediaRecorder; let rec=null, parts=[];
      if(canRec){ try{ const mt=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(m=>MediaRecorder.isTypeSupported(m))||""; rec=new MediaRecorder(cv.captureStream(25),mt?{mimeType:mt,videoBitsPerSecond:600000}:{}); rec.ondataavailable=e=>e.data.size&&parts.push(e.data); rec.start(); }catch(_){ rec=null; } }
      for(let i=0;i<S.length;i++){ draw(i); await new Promise(r=>setTimeout(r,2500)); }
      if(rec){ await new Promise(r=>{ rec.onstop=r; rec.stop(); }); const blob=new Blob(parts,{type:"video/webm"}), name=`hafte-ka-saar-${todayStr}.webm`;
        if(window.MCNative&&MCNative.saveFile){ const u8=new Uint8Array(await blob.arrayBuffer()); let b=""; for(let i=0;i<u8.length;i+=8192) b+=String.fromCharCode.apply(null,u8.subarray(i,i+8192)); MCNative.saveFile(name,"video/webm",btoa(b)); $("#wkSt").textContent="✅ वीडियो Downloads में सेव हुआ"; }
        else { const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.textContent="📥 वीडियो डाउनलोड करें"; a.className="btn"; a.style.cssText="display:block;margin:8px 0;font-weight:bold"; $("#wkSt").replaceWith(a); } }
      else $("#wkSt").textContent="इस फ़ोन में वीडियो सेव नहीं होता — ऊपर स्लाइड देख लीं ✅";
    }catch(e){ toast(errMsg(e)); }
    wv.disabled=false; wv.textContent="🎬 हफ़्ते का वीडियो-सार"; }; }
  /* 🗄️ #57 + #114: पूरा बैकअप एक फ़ाइल में, पासवर्ड से बंद (AES-256) — फ़ाइल को Drive में रख लें; पासवर्ड के बिना कोई नहीं खोल सकता */
  { const enc=new TextEncoder(), b64=u=>{ let s=""; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return btoa(s); }, ub=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
    const key=async(pw,salt)=>crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:200000,hash:"SHA-256"},await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    const mk=$("#bkMake"); if(mk) mk.onclick=async()=>{ const pw=prompt("बैकअप का पासवर्ड रखें (कम से कम 6 अक्षर) — यह याद रखें, इसके बिना फ़ाइल नहीं खुलेगी"); if(!pw) return; if(pw.length<6) return toast("पासवर्ड कम से कम 6 अक्षर का रखें");
      if(prompt("वही पासवर्ड दोबारा लिखें")!==pw) return toast("दोनों पासवर्ड अलग हैं — फिर से करें");
      mk.disabled=true; mk.textContent="⏳ बन रहा है…";
      try{ const C=[["users",0],["duty",3000],["followups",3000],["reports",2000],["tCustomers",3000],["refCodes",0],["custCodes",0],["commands",500],["acks",1000]], out={app:"MASTER CONNECTOR",at:new Date().toISOString(),data:{}}; let n=0;
        for(const [c,l] of C){ try{ const q=await getDocs(l?query(collection(db,c),limit(l)):collection(db,c)); out.data[c]=q.docs.map(d=>({_id:d.id,...d.data()})); n+=q.size; }catch(_){ out.data[c]=[]; } }
        const json=JSON.stringify(out,(k,v)=>v&&typeof v==="object"&&typeof v.toDate==="function"?{__t:v.toDate().toISOString()}:v);
        const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
        const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(pw,salt),enc.encode(json)));
        saveCsv(`MC-backup-${todayStr}.mcbak`, JSON.stringify({v:1,salt:b64(salt),iv:b64(iv),d:b64(ct)}));
        toast(`✅ बैकअप बना: ${n} रिकॉर्ड — फ़ाइल Downloads में है, इसे Google Drive में रख लें`); }catch(e){ toast(errMsg(e)); }
      mk.disabled=false; mk.textContent="🗄️ पासवर्ड वाला बैकअप"; };
    const op=$("#bkOpen"); if(op) op.onclick=()=>{ const f=document.createElement("input"); f.type="file"; f.accept=".mcbak,application/json,text/plain,*/*";
      f.onchange=async()=>{ try{ const j=JSON.parse(await f.files[0].text()); const pw=prompt("बैकअप का पासवर्ड"); if(!pw) return;
        const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:ub(j.iv)},await key(pw,ub(j.salt)),ub(j.d)); const o=JSON.parse(new TextDecoder().decode(pt));
        { const p=$("#popup"); p.innerHTML=`<div class="card"><h3>✅ बैकअप सही है</h3><p class="muted">बना: ${esc(String(o.at||"").slice(0,16).replace("T"," "))}</p>${Object.entries(o.data||{}).map(([k,v])=>`<div class="between"><span>${esc(k)}</span><b>${v.length}</b></div>`).join("")}<button class="sec" id="bkX" style="margin-top:8px">बंद</button></div>`; p.classList.remove("hidden"); $("#bkX").onclick=()=>p.classList.add("hidden"); } }catch(e){ toast("❌ पासवर्ड गलत है या फ़ाइल खराब है"); } }; f.click(); }; }
  $("#dutyXls").onclick = async () => { const b=$("#dutyXls"); b.disabled=true;
    try{ const s=await getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(2000)));
      const q=v=>`"${String(v??"").replace(/"/g,'""').replace(/\r?\n/g," ")}"`, dd=v=>{ const t=toD(v); return t?`${String(t.getDate()).padStart(2,"0")}-${String(t.getMonth()+1).padStart(2,"0")}-${t.getFullYear()}`:""; };
      const rows=[["तारीख","नाम","शिफ्ट","शुरू","खत्म","कुल समय","दूरी km","आखिरी सेल्फ़ी जाँच","फ़ोन से दूर अलर्ट","हाज़िरी रिकॉर्डिंग"]].concat(s.docs.map(d=>{ const r=d.data(); return [dd(r.start),r.name,shiftName(r.shift),fmtT(r.start),r.end?fmtT(r.end):"चालू",fmtDur(r.start,r.end),r.awayKm||0,r.chkAt?fmtT(r.chkAt):"",r.idleAlert?"हाँ "+fmtT(r.idleAt):"",r.vidRec?"हाँ (ऐप में देखें)":""]; }));
      const csv="\ufeff"+rows.map(r=>r.map(q).join(",")).join("\r\n"); saveCsv(`duty-${todayStr}.csv`, csv); toast(`📥 ${s.size} ड्यूटी की Excel फ़ाइल बनी`);
    }catch(e){ toast(errMsg(e)); } b.disabled=false; };
  if(isOwner) getDoc(doc(db,"meta","cleanup")).then(c=>{ if(!c.exists()) return; const m=c.data(), el=$("#bkInfo"); if(el) el.innerHTML=`🗄️ 3 महीने का डेटा रखा जाता है। आखिरी अपने-आप सफ़ाई: <b>${fmtD(m.at)} ${fmtT(m.at)}</b> — ${+m.total||0} पुराने रिकॉर्ड हटे।`; }).catch(()=>{});
  psub(onSnapshot(query(collection(db,"reports"),orderBy("at","desc"),limit(20)), s => { const el=$("#repList"); if(!el) return;
    el.innerHTML = s.docs.map(d=>{ const r=d.data(); return `<div><div class="between"><b>${esc(r.name)}</b><span class="muted">${fmtD(r.at)} ${fmtT(r.at)}</span></div><p style="margin:4px 0">${esc(r.text)}</p><span class="muted">${r.cnt?`🔢 ${+r.cnt} काम · `:""}${r.amt?`₹${(+r.amt).toLocaleString("en-IN")} · `:""}${r.note?`⚠️ ${esc(r.note)}`:""}</span></div>`; }).join("") || `<p class="muted">अभी कोई रिपोर्ट नहीं</p>`; }, ()=>{ const el=$("#repList"); if(el) el.innerHTML='<p class="muted">रिपोर्ट अभी नहीं दिख रहीं (नियम अपडेट बाकी)</p>'; }));
  const iv = setInterval(render, 60000); psub(()=>clearInterval(iv));
};
showKyc = async function showKyc(u,back){
  const p=$("#popup"); p.innerHTML=`<div class="card">लोड हो रहा है…</div>`; p.classList.remove("hidden");
  let k=null; try{ const s=await getDoc(doc(db,"kyc",u.id)); k=s.exists()?s.data():null; }catch(e){ k=null; }
  p.innerHTML = `<div class="card" style="max-height:85vh;overflow:auto"><div class="between"><h3 style="margin:0">🪪 ${esc(u.name)}</h3><span>${back?`<button class="sec sm" id="kb">⬅ वापस</button> `:""}<button class="sec sm" id="kx">बंद</button></span></div>
    ${!k?`<p class="muted">KYC नहीं मिली।</p>`:`
    <p>📱 ${esc(k.mobile)}${k.hours?`<br>💼 ${+k.hours} घंटे का काम`:""}<br>🎂 ${esc(k.dob)} (${ageYears(k.dob)} साल)<br>✉️ ${esc(k.mail)}${k.mailVerified?' <b style="color:#0a7d3b">✔ Google से जुड़ी</b>':''}${k.addr?`<br>🏠 ${esc(k.addr)}${k.home&&isFinite(k.home.lat)?` <a href="https://maps.google.com/?q=${+k.home.lat},${+k.home.lng}" target="_blank" rel="noopener">📍 नक्शा</a>`:""}`:""}${k.tg?`<br>✈️ Telegram: <a href="https://t.me/${esc(k.tg.slice(1))}" target="_blank" rel="noopener"><b>${esc(k.tg)}</b></a>`:""}${k.pw?`<br>🔑 पासवर्ड: <b>${esc(k.pw)}</b> <button class="pwcp" data-pw="${esc(k.pw)}" style="padding:2px 10px;font-size:13px;width:auto">📋 कॉपी</button>`:""}<br>🪪 ${esc(ID_TYPES[k.idType]||k.idType)}: <b>${esc(k.idNo)}</b><br><span class="muted">जमा: ${fmtD(k.at)} ${fmtT(k.at)}</span></p>
    <p class="muted">📸 लाइव फ़ोटो</p><img src="${safeImg(k.selfie)}" style="max-width:100%;border-radius:12px">
    <p class="muted">ID फ़ोटो</p><img src="${safeImg(k.idImg)}" style="max-width:100%;border-radius:12px">
    <p class="muted">🎥 लाइव वीडियो</p><div id="kv"><button class="sec sm" id="kvb">▶️ वीडियो देखें</button></div>`}</div>`;
  $("#kx").onclick=()=>p.classList.add("hidden"); if(back) $("#kb").onclick=back;
  const kvb=$("#kvb"); if(kvb) kvb.onclick = async () => { kvb.disabled=true; kvb.textContent="लोड हो रहा है…";
    try{ const s=await getDoc(doc(db,"kycVideo",u.id)); const d=s.exists()?s.data().vid:"";
      if(!/^data:video\/(webm|mp4);base64,[A-Za-z0-9+/=]+$/.test(d||"")) { $("#kv").innerHTML='<span class="muted">वीडियो नहीं है (पुराना फ़ॉर्म)</span>'; return; }
      $("#kv").innerHTML=`<video src="${d}" controls playsinline style="max-width:100%;border-radius:12px;background:#000"></video>`;
    }catch(e){ $("#kv").innerHTML=`<span class="muted">${esc(errMsg(e))}</span>`; } };
};
showPay = function showPay(u){
  const p=$("#popup"), v=u.pay||{}; p.classList.remove("hidden");
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">💰 ${esc(u.name)} — सैलरी / कमीशन</h3><button class="sec sm" id="px">बंद</button></div>
    <label>सैलरी (₹)</label><div class="row"><input id="pAmt" inputmode="numeric" placeholder="जैसे 12000" value="${+v.amt||""}" style="flex:2"><select id="pPer" style="flex:1"><option value="month">महीना</option><option value="day" ${v.per==="day"?"selected":""}>दिन</option></select></div>
    <label>कमीशन</label><div class="row"><input id="pCom" inputmode="decimal" placeholder="जैसे 5" value="${+v.comm||""}" style="flex:2"><select id="pCt" style="flex:1"><option value="pct">% बिक्री</option><option value="fix" ${v.ct==="fix"?"selected":""}>₹ हर काम</option></select></div>
    <label>नोट (वैकल्पिक)</label><input id="pNote" maxlength="60" placeholder="जैसे: हर काम पर" value="${esc(v.note||"")}">
    <label>🎯 रोज़ का टारगेट (कितने लाभ मित्रों का follow-up)</label><input id="pTgt" inputmode="numeric" maxlength="3" placeholder="जैसे 10 (खाली = कोई टारगेट नहीं)" value="${+v.tgt||""}">
    <div style="margin-top:12px"><button id="pSave" style="width:100%">सेव करें</button></div>
    <p class="muted">सारथी अपने ऐप में अपनी सैलरी/कमीशन देख सकेगा, दूसरों की नहीं।</p></div>`;
  $("#px").onclick=()=>p.classList.add("hidden");
  $("#pSave").onclick=async()=>{ const amt=Math.max(0,parseInt($("#pAmt").value.replace(/\D/g,""))||0), comm=Math.max(0,parseFloat($("#pCom").value)||0);
    if($("#pCt").value==="pct" && comm>100) return toast("कमीशन 100% से ज़्यादा नहीं");
    try{ await updUser(u.id,{pay:{amt,per:$("#pPer").value,comm,ct:$("#pCt").value,note:$("#pNote").value.trim().slice(0,60),tgt:Math.min(500,Math.max(0,parseInt($("#pTgt").value)||0))}}); toast("💰 सेव हुआ"); p.classList.add("hidden"); }catch(e){ toast(errMsg(e)); } };
};
pageWorkers = function pageWorkers(){
  app.innerHTML = `${isOwner?`<div class="card"><h3>नया सारथी जोड़ें</h3>
    <label>नाम</label><input id="wn">
    <label>मोबाइल नंबर या ईमेल (लॉगिन के लिए)</label><input id="we">
    <label>पासवर्ड (अपने-आप बना — चाहें तो बदलें)</label><input id="wp" type="text" style="font-weight:700;letter-spacing:1px">
    <label>शिफ्ट</label><select id="ws"><option value="morning">सुबह</option><option value="evening">शाम</option></select>
    <div style="margin-top:12px"><button id="addW" style="width:100%">सारथी जोड़ें</button></div>
    <p class="muted">पासवर्ड आपके रिकॉर्ड में सेव रहेगा (सारथी लिस्ट में 🔑)। ये मोबाइल नंबर और पासवर्ड सारथी को दे दें।</p></div>
    <div class="card" style="border:2px solid #16a34a"><h3>➕ नंबर डालिए, सही ऐप खुद जाएगा</h3>
    <div class="row" style="gap:8px"><button id="kS" class="ok" style="flex:1">🚗 सारथी</button><button id="kM" class="sec" style="flex:1">🤝 लाभ मित्र</button></div>
    <p class="muted" id="kH" style="margin:8px 0">सारथी को पहले छोटे फ़ॉर्म का लिंक जाएगा, फ़ॉर्म भरते ही वहीं ऐप (APK) मिलेगा।</p>
    <label>मोबाइल नंबर</label><input id="im" inputmode="numeric" placeholder="10 अंक"><div id="kSh">
    <label>शिफ्ट</label><select id="is"><option value="morning">सुबह</option><option value="evening">शाम</option></select></div>
    <div class="row" style="margin-top:12px"><button class="ok" id="inv" style="flex:1">📲 WhatsApp पर भेजें</button><button class="sec" id="invSms" style="flex:1">💬 SMS से भेजें</button></div>
    <div class="list" id="invList" style="margin-top:10px"></div></div>`:""}
    ${isOwner?`<button id="swOpen" style="width:100%;margin-bottom:10px;background:#1c7ed6">💻 सॉफ़्टवेयर टीम: काम दें, हाल देखें</button>`:""}<div class="card"><div class="between"><h3 style="margin:0">सभी लोग</h3>${delSwBtn()}</div><div class="list" id="wl" style="margin-top:8px"></div></div>`;
  if($("#swOpen")) $("#swOpen").onclick=()=>go("swb");
  if(isOwner){
    const joinMsg_=c=>window.__tm.joinMsg(c,""), joinSend_=(m,t,v)=>window.__tm.joinSend(m,t,v);
    let kS=true; const kaun=v=>{ kS=v; $("#kS").className=v?"ok":"sec"; $("#kM").className=v?"sec":"ok"; $("#kSh").style.display=v?"":"none"; $("#kH").textContent=v?"सारथी को पहले छोटे फ़ॉर्म का लिंक जाएगा, फ़ॉर्म भरते ही वहीं ऐप और लिंक, दोनों मिलेंगे।":"लाभ मित्र को ऐप (APK) और सीधा लिंक, दोनों जाएँगे, आपकी ID के साथ। वे सीधे आपके नाम जुड़ेंगे।"; }; $("#kS").onclick=()=>kaun(true); $("#kM").onclick=()=>kaun(false);
    const sendInvite = async (via) => {
      const m=mobDigits($("#im").value); if(!m) return toast("सही 10 अंक का मोबाइल नंबर डालें");
      if(!kS){ try{ await teamLoad(); let c=""; try{ c=await myRefCode(me.uid); }catch(_){} joinSend_(m,mitraMsg(c),via); $("#im").value=""; toast((via==="sms"?"SMS":"WhatsApp")+" खुल रहा है, वहाँ Send दबाएँ"); }catch(e){ toast(errMsg(e)); } return; }
      const code=newCode(); try{ await teamLoad(); }catch(_){ return toast("नेट देखें, फिर दबाएँ"); }
      const b=via==="sms"?$("#invSms"):$("#inv"); b.disabled=true;
      try{
        await setDoc(doc(db,"invites",code),{role:"worker",mobile:m,trial:true,sentBy:via,sentAt:Date.now(),shift:$("#is").value,used:false,exp:Timestamp.fromDate(new Date(Date.now()+7*864e5)),by:me.uid,createdAt:serverTimestamp()});
        joinSend_(m,joinMsg_(code),via);
        $("#im").value=""; toast((via==="sms"?"SMS":"WhatsApp")+" खुल रहा है — वहाँ Send दबाएँ");
      }catch(e){ toast(errMsg(e)); }
      b.disabled=false;
    };
    $("#inv").onclick = () => sendInvite("wa");
    $("#invSms").onclick = () => sendInvite("sms");
    psub(onSnapshot(query(collection(db,"invites"),orderBy("createdAt","desc"),limit(10)), s => {
      const el=$("#invList"); if(!el) return;
      teamLoad().then(()=>{ el.innerHTML = s.docs.map(d=>window.__tm.invRow(d.id,d.data())).join("") || `<p class="muted">अभी कोई लिंक नहीं भेजा</p>`; window.__tm.invBind(el); }).catch(()=>{});
    }, ()=>{}));
  }
  if(isOwner&&$("#trialReset")) $("#trialReset").onclick = async () => {
    const b=$("#trialReset"); if(b.dataset.sure!=="1"){ b.dataset.sure="1"; b.textContent="⚠️ पक्का? दोबारा दबाएँ"; setTimeout(()=>{ b.dataset.sure=""; b.textContent="🧪 ट्रायल डेटा रीसेट करें"; },6000); return; }
    b.disabled=true; let n=0;
    try{
      const ks=await getDocs(query(collection(db,"kyc"),where("trial","==",true))); const uids=ks.docs.map(d=>d.id).filter(u=>u!==OWNER_UID);
      for(const u of uids){
        $("#trialNote").textContent=`⏳ ${++n}/${uids.length} हटा रहा है…`;
        const refs=[doc(db,"users",u),doc(db,"kyc",u),doc(db,"kycVideo",u)];
        for(const c of ["duty","acks","dutyVid","reports"]){ try{ (await getDocs(query(collection(db,c),where("uid","==",u)))).docs.forEach(d=>refs.push(d.ref)); }catch(_){} }
        while(refs.length){ const bt=writeBatch(db); refs.splice(0,400).forEach(r=>bt.delete(r)); await bt.commit(); }
      }
      const iv=await getDocs(query(collection(db,"invites"),where("trial","==",true))); if(iv.size){ const bt=writeBatch(db); iv.docs.forEach(d=>bt.delete(d.ref)); await bt.commit(); }
      $("#trialNote").innerHTML=`✅ ${uids.length} ट्रायल फ़ॉर्म रीसेट हो गए। अब गिनती 1/10 से शुरू।<br>वही मोबाइल नंबर दोबारा जोड़ना हो तो Firebase → Authentication → Users से उसका पुराना लॉगिन भी हटाएँ।`;
    }catch(e){ $("#trialNote").textContent="⚠️ "+errMsg(e); }
    b.disabled=false; b.dataset.sure=""; b.textContent="🧪 ट्रायल डेटा रीसेट करें";
  };
  if(isOwner) if($("#wipeGo")) $("#wipeGo").onclick = async () => {
    if($("#wipeTxt").value.trim()!=="हटाओ") return toast("पहले डिब्बे में 'हटाओ' लिखें");
    const b=$("#wipeGo"); b.disabled=true; let total=0;
    const COLS=["reports","dutyVid","kycVideo","kyc","duty","acks","commands","files","invites","dipPlanReq","dipCustomers","dipDevices","dipRik","users"];
    try{
      for(const c of COLS){
        $("#wipeNote").textContent=`⏳ ${c} साफ़ हो रहा है… (${total} हटे)`;
        const snap=await getDocs(collection(db,c)); let docs=snap.docs.filter(d=>!(c==="users" && d.id===OWNER_UID)); total+=docs.length;
        while(docs.length){ const bt=writeBatch(db); docs.splice(0,400).forEach(d=>bt.delete(d.ref)); await bt.commit(); }
      }
      $("#wipeNote").innerHTML=`✅ पुराना डेटा साफ़ हो गया।<br>आखिरी कदम (एक बार): Firebase → Authentication → Users में पुराने लॉगिन भी हटा दें, ताकि वही मोबाइल नंबर दोबारा जुड़ सके।`;
      $("#wipeTxt").value=""; toast("🧹 सब साफ़");
    }catch(e){ $("#wipeNote").textContent="⚠️ "+errMsg(e); }
    b.disabled=false;
  };
  const genPw = () => { const A="abcdefghjkmnpqrstuvwxyz", r=crypto.getRandomValues(new Uint32Array(8)); let t="Dip-"; for(let i=0;i<4;i++) t+=A[r[i]%A.length]; for(let i=4;i<8;i++) t+=r[i]%10; return t; };
  if(isOwner) $("#wp").value = genPw();
  if(isOwner) $("#addW").onclick = async () => {
    const name=$("#wn").value.trim(), email=loginId($("#we").value), pass=$("#wp").value, shift=$("#ws").value;
    if(!name||!email||!pass) return toast("नाम, मोबाइल नंबर और पासवर्ड भरें");
    if(pass.length<6) return toast("पासवर्ड कम से कम 6 अक्षर का हो");
    const b=$("#addW"); b.disabled=true; b.textContent="जोड़ रहा है…";
    const tmp = initializeApp(firebaseConfig, "tmp"+Date.now());
    try{
      const cred = await createUserWithEmailAndPassword(getAuth(tmp), email, pass);
      await setDoc(doc(db,"users",cred.user.uid),{name,email,mobile:mobDigits($("#we").value)||"",role:"worker",canEdit:false,active:true,shift,createdAt:serverTimestamp()});
      await setDoc(doc(db,"secrets",cred.user.uid),{pw:pass,at:serverTimestamp()}).catch(()=>{}); kycPw[cred.user.uid]=pass;
      toast(`✅ ${name} जोड़ा गया — पासवर्ड: ${pass}`); ["#wn","#we"].forEach(s=>$(s).value=""); $("#wp").value=genPw();
    }catch(e){ toast(errMsg(e)); }
    try{ await signOut(getAuth(tmp)); await deleteApp(tmp); }catch(e){}
    b.disabled=false; b.textContent="सारथी जोड़ें";
  };
  let lastWS=null; window.__mcDelW=()=>{ if(lastWS && $("#wl")) renderWL(lastWS); };
  const renderWL = s => {
    const rows = s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.id===OWNER_UID?-1:b.id===OWNER_UID?1:(a.name||"").localeCompare(b.name||"")));
    $("#wl").innerHTML = rows.map(u=>{
      const owner=u.id===OWNER_UID;
      return `<div><div class="between"><span><b>${esc(u.name)}</b> ${owner?'<span class="pill warn">मुख्य एडमिन</span>':u.canEdit?'<span class="pill warn">👔 टीम लीडर</span>':''} ${u.status==="pending"?'<span class="pill warn">⏳ मंज़ूरी बाकी</span>':u.active===false?'<span class="pill bad">बंद</span>':''}<br><span class="muted">${esc(showId(u.email))} · ${shiftName(u.shift)} शिफ्ट${u.role==="trainee"?" · ट्रेनी":""}</span></span></div>
      ${isOwner&&!owner?`<div class="muted kpw" data-uid="${u.id}" style="margin-top:4px">${u.pw?pwRow(u.pw):"🔑 लॉगिन ID नंबर देख रहा है…"}</div>`:""}
      ${!owner&&payText(u.pay)?`<div class="muted" style="margin-top:4px">💰 ${esc(payText(u.pay))}</div>`:""}
      ${isOwner&&owner?`<div class="row" style="margin-top:8px"><button class="sec sm" data-a="name" data-id="${u.id}">✏️ मेरा नाम बदलें</button></div>`:""}
      ${isOwner&&!owner?`<div class="row" style="margin-top:8px;flex-wrap:wrap">
        <button class="ok sm" data-a="hb" data-id="${u.id}">💰 हिसाब</button>
        <button class="sec sm" data-a="kg" data-id="${u.id}">📂 कागज़</button>
        <button class="${u.active===false?"ok":"bad"} sm" data-a="act" data-id="${u.id}">${u.status==="pending"?"✅ मंज़ूरी दें":u.active===false?"चालू करें":"बंद करें"}</button></div>
        <details data-ob="${u.id}"${(window.__obK||new Set()).has(u.id)?" open":""} style="margin-top:6px"><summary style="cursor:pointer;padding:6px 0;font-size:15px">⚙️ और बटन</summary><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="sec sm" data-a="name" data-id="${u.id}">✏️ नाम</button>
        <button class="sec sm" data-a="shift" data-id="${u.id}">शिफ्ट बदलें</button>
        <button class="sec sm" data-a="pay" data-id="${u.id}">💰 सैलरी/कमीशन/टारगेट</button>
        <button class="sec sm" data-a="note" data-id="${u.id}">⭐ तारीफ़ / ⚠️ सलाह</button>
        <button class="sec sm" data-a="perm" data-id="${u.id}">${u.canEdit?"👔 टीम लीडर ✔ (हटाएँ)":"👔 टीम लीडर बनाएँ"}</button>
        <button class="sm" data-a="ref" data-id="${u.id}" style="background:#0e8a6a">🆔 सारथी ID / लिंक</button>
        <button class="sec sm" data-a="pwr" data-id="${u.id}">🔁 नया पासवर्ड</button>
        <button class="sm" data-a="tg" data-id="${u.id}" style="background:${u.tgLinked?"#0a7d3b":"#229ED9"}">✈️ ${u.tgLinked?"Telegram ✔":"Telegram जोड़ें"}</button>
        <button class="sm" data-a="kind" data-id="${u.id}" style="background:${u.kind==="soft"?"#1c7ed6":"#495057"}">${u.kind==="soft"?"💻 सॉफ़्टवेयर ✔ (मार्केटिंग में करें)":"💻 सॉफ़्टवेयर में करें"}</button>
        ${mcDelOn()?`<button class="bad sm" data-a="del" data-id="${u.id}">🗑️ हटाएँ</button>`:""}</div></details>`:""}</div>`;
    }).join("");
    if(isOwner) $("#wl").querySelectorAll(".kpw").forEach(async el=>{ if(el.querySelector(".pwcp")) return; const id=el.dataset.uid;
      if(!(id in kycPw)) await findPw({id});
      el.innerHTML = kycPw[id] ? pwRow(kycPw[id]) : "🔑 लॉगिन ID नंबर रिकॉर्ड में नहीं — Firebase → Authentication से यह नंबर हटाकर ऊपर 'सारथी जोड़ें' से दोबारा जोड़ें, नया पासवर्ड यहीं दिखेगा"; });
    window.__obK=window.__obK||new Set(); $("#wl").querySelectorAll("[data-ob]").forEach(d=>d.ontoggle=()=>{ if(d.open) window.__obK.add(d.dataset.ob); else window.__obK.delete(d.dataset.ob); });
    $("#wl").querySelectorAll("button[data-a]").forEach(b=>b.onclick=async()=>{
      const u=rows.find(r=>r.id===b.dataset.id); const r=doc(db,"users",u.id);
      try{
        if(b.dataset.a==="shift") await updUser(u.id,{shift:u.shift==="evening"?"morning":"evening"});
        if(b.dataset.a==="kind"){ const so=u.kind==="soft"; if(!confirm(so?u.name+" को वापस मार्केटिंग वाला सारथी बनाएँ?":u.name+" को सॉफ़्टवेयर वाला सारथी बनाएँ? उसके ऐप में लाभ मित्र की जगह \"मेरा काम\" दिखेगा।")) return; await updUser(u.id,{kind:so?"":"soft"}); }
        if(b.dataset.a==="perm"){ if(!confirm(u.canEdit?"इसे टीम लीडर से हटाएँ? इसकी टीम के लोग बने रहेंगे।":"इसे टीम लीडर बनाएँ?\nयह सिर्फ़ अपने जोड़े लोग देखेगा। आपके लोग, नंबर और डेटा नहीं दिखेगा।")) return; await updUser(u.id,{canEdit:!u.canEdit}); }
        if(b.dataset.a==="del"){ if(!mcDelOn()) return; if(!confirm("🗑️ "+(u.name||"इस व्यक्ति")+" को पूरी तरह हटाएँ?\nवह लॉगिन नहीं कर पाएगा। यह वापस नहीं आएगा।")) return;
          await deleteDoc(r); toast("🗑️ हटाया: "+(u.name||"")); return; }
        if(b.dataset.a==="kyc"){ return showKyc(u); }
        if(b.dataset.a==="hb"||b.dataset.a==="kg"){ await teamLoad(); return window.__tm[b.dataset.a==="hb"?"hisabU":"kagazU"](u); }
        if(b.dataset.a==="tg"){ return tgLink(u); }
        if(b.dataset.a==="ref"){ return showRefLink(u); }
        if(b.dataset.a==="pwr"){ if(!confirm(u.name+" का लॉगिन पासवर्ड बदलकर नया बनाऊँ? पुराना काम नहीं करेगा।")) return; await pwReset(u); return; }
        if(b.dataset.a==="pay"){ return showPay(u); }
        if(b.dataset.a==="note"){ const t=(prompt("⭐ तारीफ़ या ⚠️ सलाह लिखें — "+u.name+" को उसके ऐप में दिखेगी (सलाह हो तो शुरू में ! लगाएँ):")||"").trim(); if(!t) return;
          const warn=t.startsWith("!"); await addDoc(collection(db,"wreq"),{uid:u.id,name:u.name||"",kind:"note",text:t.replace(/^!\s*/,"").slice(0,300),tone:warn?"warn":"good",status:"new",at:serverTimestamp(),by:me.uid}); toast(warn?"⚠️ सलाह भेजी":"⭐ तारीफ़ भेजी"); return; }
        if(b.dataset.a==="name"){ const n=(prompt("नया नाम लिखें:", u.name||"")||"").trim().slice(0,40); if(!n || n===u.name) return; await updUser(u.id,{name:n}); if(u.id===me.uid){ profile.name=n; $("#who").textContent=`${n} · मुख्य एडमिन`; } }
        if(b.dataset.a==="act"){ if(!confirm(u.status==="pending"?"KYC देख ली? इस सारथी को मंज़ूरी दें?":u.active===false?"अकाउंट चालू करें?":"अकाउंट बंद करें? ये व्यक्ति लॉगिन नहीं कर पाएगा।")) return; await updUser(u.id,{active:u.active===false,status:u.active===false?"approved":"blocked"}); }
        toast("बदलाव सेव हुआ");
      }catch(e){ toast(errMsg(e)); }
    });
  };
  psub(onSnapshot(collection(db,"users"), s => { lastWS=s; renderWL(s); }, e=>toast(errMsg(e))));
};
pageCmd = function pageCmd(){
  app.innerHTML = `${canEdit?`<div class="card"><h3>नई कमांड भेजें</h3>
    <label>किसे</label><select id="ct"><option value="all">सभी सारथी</option></select>
    <label>संदेश / काम</label><textarea id="cx" maxlength="1000" placeholder="जैसे: आज 10 बजे सभी ट्रेनिंग कॉल पर आएँ"></textarea>
    <label>⏱️ टाइमर — कितने समय में काम पूरा हो</label><select id="cdue"><option value="0">बिना टाइमर (1 घंटे बाद एक बार याद)</option><option value="30">30 मिनट</option><option value="60">1 घंटा</option><option value="120">2 घंटे</option><option value="240">4 घंटे</option><option value="480">8 घंटे</option></select>
    <div style="background:#fff7d6;border:1px solid #f5c518;border-radius:10px;padding:8px 10px;margin-top:8px;font-size:13px">💡 सारथी को भेजना हो → ऊपर "किसे" चुनें और <b>भेजें</b> दबाएँ।<br>📱 किसी भी नंबर पर भेजना हो → नीचे नंबर डालें और WhatsApp या Telegram दबाएँ।</div>
    <label>📱 नंबर पर भेजें (कोई भी)</label><div class="row" style="gap:6px"><input id="cnum" inputmode="numeric" maxlength="13" placeholder="10 अंक" style="flex:2"><button class="ok sm" id="cnWa" style="flex:1">💬 WhatsApp</button><button class="sm" id="cnTg" style="flex:1;background:#229ED9">✈️ Telegram</button></div>
    <label>लिंक (वैकल्पिक: फ़ाइल, वीडियो, कॉल)</label><input id="cl" type="url" placeholder="https://">
    <label class="row" style="color:var(--ink)"><input type="checkbox" id="ca" style="width:auto;flex:none"> <span>सारथी के फ़ोन पर लिंक अपने आप खुल जाए</span></label>
    <div style="margin-top:12px"><button id="cs" style="width:100%">भेजें</button></div>
    <p class="muted">यही कमांड DIP Master AI के ऐप बोर्ड (👷) में भी दिखती है।</p></div>`:""}
    <div class="card"><h3>${canEdit?"भेजी गई कमांड":"मेरी सूचनाएँ"}</h3><div class="list" id="clist"></div></div>
    ${canEdit?`<div class="card" style="border:2px solid #7c3aed"><div class="between"><h3 style="margin:0">🤖 AI काम कर रहा है</h3><span class="muted" id="aiCmdT"></span></div><div id="aiCmd" style="margin-top:6px;min-height:220px"><p class="muted">AI देख रहा है…</p></div></div>`:""}`;
  if(canEdit){ const nMsg=()=>{ const t=$("#cx").value.trim(), l=$("#cl").value.trim(); return [t,l].filter(Boolean).join("\n"); };
    $("#cnWa").onclick=()=>{ const m=mobDigits($("#cnum").value)||(()=>{ try{ const u=users.find(x=>x.id===$("#ct").value); return u?mobDigits(u.mobile):""; }catch(_){ return ""; } })(), t=nMsg(); if(!m) return toast("सही मोबाइल नंबर डालें"); if(!t) return toast("पहले संदेश लिखें"); window.open(`https://wa.me/91${m}?text=${encodeURIComponent(t)}`,"_blank"); };
    $("#cnTg").onclick=()=>{ const m=mobDigits($("#cnum").value)||(()=>{ try{ const u=users.find(x=>x.id===$("#ct").value); return u?mobDigits(u.mobile):""; }catch(_){ return ""; } })(), t=nMsg(); if(!m) return toast("सही मोबाइल नंबर डालें"); if(!t) return toast("पहले संदेश लिखें"); try{ navigator.clipboard.writeText(t); }catch(_){} toast("📋 संदेश कॉपी — Telegram chat खुलते ही पेस्ट करें"); window.open(`https://t.me/+91${m}`,"_blank"); }; }
  let users = [], acks = [], rows = [];
  const aiCmd = async () => { const el=$("#aiCmd"); if(!el) return; try{
      const sum=await aiSummary(); const now=Date.now();
      const sent=rows.length, done=rows.filter(c=>acks.some(a=>a.cmd===c.id&&a.status==="done")).length, seen=rows.filter(c=>acks.some(a=>a.cmd===c.id)).length;
      const stale=rows.filter(c=>!acks.some(a=>a.cmd===c.id) && (toD(c.createdAt)||now) < now-30*60000);
      const L=[...(sum.lines||[]), `📢 कमांड: ${sent} भेजी · ${seen} देखी गईं · ${done} पूरी`];
      if(stale.length) L.push(`⏰ 30 मिनट से किसी ने नहीं देखी: ${stale.slice(0,3).map(c=>`"${esc((c.text||"").slice(0,30))}"`).join(", ")}`);
      el.innerHTML=L.map(l=>`<p style="margin:5px 0">${l}</p>`).join(""); $("#aiCmdT").textContent="⟳ "+fmtT(new Date());
    }catch(_){ el.innerHTML='<p class="muted">AI रिपोर्ट अभी नहीं बनी</p>'; } };
  let aiT=null; const aiSoon=()=>{ clearTimeout(aiT); aiT=setTimeout(aiCmd,1200); };
  if(canEdit){ aiSoon(); const iv=setInterval(aiCmd,60000); psub(()=>{ clearInterval(iv); clearTimeout(aiT); }); }
  const draw = () => { if(canEdit) aiSoon();
    const el=$("#clist"); if(!el) return;
    const act = users.filter(u=>u.role!=="admin" && u.active!==false).length;
    el.innerHTML = rows.map(c=>{ const to=cmdTo(c), link=cmdLink(c);
      const A=acks.filter(a=>a.cmd===c.id), dn=A.filter(a=>a.status==="done"), sn=A.filter(a=>a.status==="seen"), mine=canEdit?null:myAcks[c.id];
      return `<div><div class="between"><span class="muted">${fmtD(c.createdAt)} ${fmtT(c.createdAt)} · ${to==="all"?"सभी":esc(c.toName||users.find(u=>u.id===to)?.name||"एक सारथी")}${c.byName?" · "+esc(c.byName):""}</span>${canEdit?`<button class="sec sm" data-del="${c.id}">हटाएँ</button>`:""}</div>
      <div style="white-space:pre-wrap;margin-top:4px">${linkify(c.text)}</div>${c.dueMin?(()=>{ const t0=toD(c.createdAt)?.getTime()||Date.now(), left=Math.round((t0+c.dueMin*60e3-Date.now())/60e3); const all=to==="all"?act:1; return `<div style="margin-top:4px;font-weight:700;color:${dn.length>=all?"#2e9d5a":left<0?"#c0262d":"#b45309"}">⏱️ टाइमर ${c.dueMin} मिनट · ${dn.length>=all?"✅ सबका काम हो गया":left<0?"🔴 समय निकल गया — याद भेज दी गई":"⏳ "+left+" मिनट बाकी"}</div>`; })():""}${link?`<a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a>`:""}
      ${canEdit?`<div class="muted" style="margin-top:4px">✅ हो गया: ${dn.length}/${to==="all"?act:1}${dn.length?" ("+esc(dn.map(a=>a.name).join(", "))+")":""}<br>👁 सिर्फ़ देखा: ${sn.length}${sn.length?" ("+esc(sn.map(a=>a.name).join(", "))+")":""}</div>${A.filter(a=>a.reply).map(a=>`<div style="margin-top:6px;background:#eef6ff;border-radius:10px;padding:8px"><b>💬 ${esc(a.name)}:</b> ${esc(a.reply)} <span class="muted">${a.replyAt?fmtT(a.replyAt):""}</span><br><button class="sec sm" data-rto="${esc(a.uid)}" data-rname="${esc(a.name)}" style="margin-top:4px;width:auto">↩️ जवाब दें</button></div>`).join("")}`
        : (mine==="done"?`<span class="pill ok">✅ हो गया</span>`:`<button class="ok sm" data-done="${c.id}" style="margin-top:6px">✅ हो गया</button>`)+` <button class="sec sm" data-rep="${c.id}" style="margin-top:6px;width:auto">✍️ जवाब</button>`}</div>`; }).join("") || `<p class="muted">अभी कुछ नहीं</p>`;
    el.querySelectorAll("[data-rep]").forEach(b=>b.onclick=()=>{ const c=rows.find(r=>r.id===b.dataset.rep); if(c) showCommandPopup(c.id,c); });
    el.querySelectorAll("[data-rto]").forEach(b=>b.onclick=()=>replyTo(b.dataset.rto,b.dataset.rname));
    el.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{ if(!confirm("ये कमांड हटाएँ?")) return; const id=b.dataset.del;
      try{ await deleteDoc(doc(db,"commands",id)); acks.filter(a=>a.cmd===id).forEach(a=>deleteDoc(doc(db,"acks",id+"_"+a.uid)).catch(()=>{})); }catch(e){ toast(errMsg(e)); } });
    el.querySelectorAll("[data-done]").forEach(b=>b.onclick=async()=>{ b.disabled=true; try{ await ack(b.dataset.done,"done"); myAcks[b.dataset.done]="done"; markSeen(b.dataset.done); draw(); toast("✅ एडमिन को बता दिया"); }catch(e){ toast(errMsg(e)); b.disabled=false; } });
  };
  if(canEdit){
    let custs=[];
    const fillSel = () => { const sel=$("#ct"); if(!sel) return; const v=sel.value;
      sel.innerHTML=`<optgroup label="👷 सारथी"><option value="all">सभी सारथी</option>`+users.filter(u=>u.id!==OWNER_UID&&u.role!=="admin").map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join("")+`</optgroup>`
        +(custs.length?`<optgroup label="🧳 लाभ मित्र (DIP Tour)"><option value="call">🧳 सभी लाभ मित्र (${custs.length})</option>`+custs.map(c=>`<option value="c:${c.id}">🧳 ${esc(c.name)} · ${esc(c.mobile||"")}</option>`).join("")+`</optgroup>`:"");
      sel.value=v||"all"; if(!sel.value) sel.value="all"; };
    psub(onSnapshot(collection(db,"users"), s => { users = s.docs.map(d=>({id:d.id,...d.data()})); fillSel(); draw(); }));
    if(false) psub(onSnapshot(collection(db,"tCustomers"), s => { custs = s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.name||"").localeCompare(b.name||"")); fillSel(); }, ()=>{}));
    $("#ct").onchange = () => { const v=$("#ct").value; if(v.startsWith("c:")){ const c=custs.find(x=>"c:"+x.id===v); if(c) $("#cnum").value=c.wa||c.mobile||""; } else { const u=users.find(x=>x.id===v); $("#cnum").value=u?(mobDigits(u.mobile)||""):""; } };   // 📱 29-12 मालिक: "किसे" चुनते ही उनका नंबर अपने-आप — WhatsApp/Telegram बटन सीधे चलें
    psub(onSnapshot(query(collection(db,"acks"),orderBy("at","desc"),limit(1500)), s => { acks=s.docs.map(d=>d.data()); draw(); }, ()=>{}));
    $("#cs").onclick = async () => {
      const text=$("#cx").value.trim(), link=$("#cl").value.trim();
      if(!text) return toast("संदेश लिखें");
      if(link && !/^https:\/\//.test(link)) return toast("लिंक https:// से शुरू होना चाहिए");
      const to=$("#ct").value, u=users.find(x=>x.id===to);
      if(to==="call"){ const full=[text,link].filter(Boolean).join("\n"); if(!custs.length) return toast("अभी कोई लाभ मित्र नहीं");
        try{ for(let i=0;i<custs.length;i+=400){ const bt=writeBatch(db); custs.slice(i,i+400).forEach(c=>bt.set(doc(collection(db,"tMsgs")),{uid:c.id,from:"a",text:full.slice(0,500),at:serverTimestamp()})); await bt.commit(); }
          tMail(`📢 सभी ${custs.length} लाभ मित्रों को संदेश`,{"संदेश":full,"किसको":custs.map(c=>c.name).join(", "),"समय":new Date().toLocaleString("hi-IN")});
          toast(`✅ सभी ${custs.length} लाभ मित्रों के ऐप में भेजा`); $("#cx").value=""; $("#cl").value=""; }catch(e){ toast(errMsg(e)); } return; }
      if(to.startsWith("c:")){ const c=custs.find(x=>"c:"+x.id===to); if(!c) return toast("लाभ मित्र नहीं मिला"); const full=[text,link].filter(Boolean).join("\n");
        try{ await addDoc(collection(db,"tMsgs"),{uid:c.id,from:"a",text:full.slice(0,500),at:serverTimestamp()}); tMail("💬 DIP Tour संदेश → "+c.name,{"ग्राहक":c.name,"मोबाइल":c.mobile,"आपका संदेश":full,"समय":new Date().toLocaleString("hi-IN")},c.mail);
          toast(`✅ ${c.name} के ऐप में भेजा — WhatsApp/Telegram पर भी भेजना हो तो नीचे बटन दबाएँ`); }catch(e){ toast(errMsg(e)); } return; }
      try{ await addDoc(collection(db,"commands"),{text,to,toName:u?u.name:"सब",kind:link?"link":"msg",ref:link,autoOpen:$("#ca").checked,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp(),...(+$("#cdue").value?{dueMin:+$("#cdue").value}:{})}); $("#cdue").value="0"; $("#cx").value="";$("#cl").value="";$("#ca").checked=false; toast("कमांड भेजी गई"); }catch(e){ toast(errMsg(e)); }
    };
    psub(onSnapshot(query(collection(db,"commands"),orderBy("createdAt","desc"),limit(60)), s => { rows=sortCmds(s); draw(); }, e=>toast(errMsg(e))));
  } else {
    psub(onSnapshot(myCmdQuery(), s => { rows=sortCmds(s); rows.forEach(c=>{ if(!myAcks[c.id]) markSeen(c.id); }); draw(); }, e=>toast(errMsg(e))));
  }
};
pageDip = function pageDip(){
  const hrs=[...Array(24)].map((_,i)=>`<option value="${i+1}">${i+1} घंटे</option>`).join("");
  app.innerHTML = `<div class="card"><div class="between"><span><h3 style="margin:0">DIP Master AI — सारे लाभ मित्र</h3><span class="muted" id="dipSt">लोड हो रहा है…</span></span><span class="pill" id="dipPill">—</span></div>
      ${canEdit?`<label>कितनी देर चालू रहे</label><select id="dipH"><option value="0">जब तक मैं बंद न करूँ</option>${hrs}</select>
      <div class="row" style="margin-top:10px"><button class="ok" id="dipOn" style="flex:1">▶️ चालू करें</button><button class="bad" id="dipOff" style="flex:1">⏹ बंद करें</button></div>
      <p class="muted" style="margin-top:6px">चालू रहते "चालू करें" दोबारा दबाने से समय बदल/बढ़ जाता है। समय पूरा होते ही सबका ऐप अपने-आप बंद।</p>`:""}</div>
    ${canEdit?`<div class="card"><h3>लाभ मित्रों के लिए मैसेज</h3><p class="muted">बंद होने पर ऐप में दिखेगा।</p><textarea id="dipMsg" maxlength="300"></textarea><div style="margin-top:8px"><button class="sec" id="dipMsgSave" style="width:100%">मैसेज सेव करें</button></div></div>
    <div class="card"><h3>🎁 फ़्री ट्रायल</h3><label class="row" style="align-items:center;gap:8px"><input type="checkbox" id="trOn" style="width:auto"> नए फ़ोन को फ़्री ट्रायल</label>
      <label>ट्रायल के दिन</label><input id="trD" type="number" min="1" max="60" value="7"><div style="margin-top:8px"><button class="sec" id="trSave" style="width:100%">ट्रायल सेटिंग सेव करें</button></div></div>
    <div class="card"><h3>🔑 प्लान दें (Device ID से)</h3><p class="muted">लाभ मित्र के ऐप में बंद स्क्रीन पर उसकी Device ID दिखती है (DIP-XXXXXXXX)।</p>
      <label>Device ID</label><input id="pvId" placeholder="DIP-XXXXXXXX" autocapitalize="characters"><label>नाम (वैकल्पिक)</label><input id="pvN">
      <label>प्लान</label><select id="pvD"><option value="30">30 दिन</option><option value="90">90 दिन</option><option value="180">180 दिन</option><option value="365">365 दिन</option></select>
      <div style="margin-top:10px"><button id="pvGo" style="width:100%">✅ प्लान दें</button></div></div>
    <div class="card"><h3>📝 प्लान की अर्ज़ियाँ <span class="pill warn" id="prN">0</span></h3><p class="muted">ट्रायल खत्म होने पर लाभ मित्र ऐप से फ़ॉर्म भेजते हैं। पैसे मिलने के बाद "✅ प्लान दें" दबाएँ।</p><div class="list" id="prl"></div></div>
    <div class="card"><h3>🔴 लाइव रिकॉर्ड का हिसाब</h3><p class="muted">जिस फ़ोन में DIP Master AI की रिपोर्ट से "मास्टर कंट्रोल को भेजो" चालू है, उसका रोज़ का हिसाब।</p><div class="list" id="drl"></div></div>
    <div class="card"><h3>📱 लाभ मित्रों के फ़ोन</h3><div class="list" id="dvl"></div></div>`:""}`;
  let ctl={}; const tick=()=>{ const on=(ctl.on ?? ctl.enabled)===true, u=ctl.until&&ctl.until.toMillis?ctl.until.toMillis():0, live=on && (!u || Date.now()<u);
    let t = live ? (u?`🟢 चालू — ${Math.max(0,Math.floor((u-Date.now())/36e5))}:${String(Math.max(0,Math.floor((u-Date.now())%36e5/6e4))).padStart(2,"0")} घंटे बाकी`:"🟢 चालू — जब तक आप बंद न करें") : (on&&u?"🔴 बंद — समय पूरा हुआ":"🔴 बंद");
    $("#dipSt") && ($("#dipSt").textContent=t); const p=$("#dipPill"); if(p){ p.textContent=live?"चालू":"बंद"; p.className="pill "+(live?"ok":"bad"); } };
  psub(onSnapshot(doc(db,"dip","control"), s => { ctl = s.exists()? s.data() : {}; tick();
    if(canEdit){ if($("#dipMsg") && document.activeElement!==$("#dipMsg")) $("#dipMsg").value = ctl.msg || ""; $("#trOn").checked = ctl.trial!==false; if(document.activeElement!==$("#trD")) $("#trD").value = ctl.trialDays||7; }
  }, e=>toast(errMsg(e))));
  const iv=setInterval(()=>{ if(!$("#dipSt")) return clearInterval(iv); tick(); },30000);
  if(!canEdit) return;
  const save = (o,ok) => setDoc(doc(db,"dip","control"),{...o,updatedAt:serverTimestamp(),by:me.uid},{merge:true}).then(()=>toast(ok)).catch(e=>toast(errMsg(e)));
  $("#dipOn").onclick = () => { const h=+$("#dipH").value; save({on:true,enabled:true,until:h?Timestamp.fromMillis(Date.now()+h*36e5):null}, h?`${h} घंटे के लिए चालू`:"चालू — जब तक आप बंद न करें"); };
  $("#dipOff").onclick = () => { if(confirm("सारे लाभ मित्रों का DIP Master AI अभी बंद करें?")) save({on:false,enabled:false,until:null},"सबका ऐप बंद किया"); };
  $("#dipMsgSave").onclick = () => save({msg:$("#dipMsg").value.trim()},"मैसेज सेव हुआ");
  $("#trSave").onclick = () => save({trial:$("#trOn").checked, trialDays:Math.max(1,Math.min(60,+$("#trD").value||7))},"ट्रायल सेटिंग सेव हुई");
  const give = async (id,days,name) => { id=(id||"").trim().toUpperCase(); if(!/^DIP-[A-Z0-9]{8}$/.test(id)) return toast("Device ID ऐसी लिखें: DIP-XXXXXXXX");
    try{ const ref=doc(db,"dipDevices",id), cur=await getDoc(ref), d=cur.exists()?cur.data():{}, base=Math.max(Date.now(), d.exp&&d.exp.toMillis?d.exp.toMillis():0);
      await setDoc(ref,{exp:Timestamp.fromMillis(base+days*864e5),on:true,plan:days,...(name?{name}:{}),paidAt:serverTimestamp(),by:me.uid},{merge:true});
      toast(`${id}: ${days} दिन जुड़े`); }catch(e){ toast(errMsg(e)); } };
  psub(onSnapshot(query(collection(db,"dipPlanReq"),limit(200)), s => {
    const el=$("#prl"); if(!el) return; $("#prN").textContent=s.size;
    const rows=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at&&b.at.toMillis?b.at.toMillis():0)-(a.at&&a.at.toMillis?a.at.toMillis():0));
    el.innerHTML = rows.map(v=>`<div><div class="between"><span><b>${esc(v.name||"")}</b> · ${esc(v.mobile||"")}<br><span class="pill warn">${+v.plan||30} दिन</span><span class="muted"> ${esc(v.id)}${v.at?" · "+fmtD(v.at):""}</span></span></div>
      <div class="row" style="margin-top:6px"><button class="ok sm" data-pg="${esc(v.id)}" data-d="${+v.plan||30}" data-n="${esc(v.name||"")}">✅ प्लान दें</button><a class="sec sm" style="text-decoration:none;padding:6px 10px;border-radius:8px" href="tel:${esc(v.mobile||"")}">📞 कॉल</a><button class="sec sm" data-px="${esc(v.id)}">🗑️ हटाएँ</button></div></div>`).join("") || `<p class="muted">अभी कोई अर्ज़ी नहीं</p>`;
    el.querySelectorAll("[data-pg]").forEach(b=>b.onclick=async()=>{ if(!confirm(`${b.dataset.pg} को ${b.dataset.d} दिन का प्लान दें?`)) return; await give(b.dataset.pg,+b.dataset.d,b.dataset.n); deleteDoc(doc(db,"dipPlanReq",b.dataset.pg)).catch(()=>{}); });
    el.querySelectorAll("[data-px]").forEach(b=>b.onclick=()=>{ if(confirm("यह अर्ज़ी हटाएँ?")) deleteDoc(doc(db,"dipPlanReq",b.dataset.px)).catch(e=>toast(errMsg(e))); });
  }, e=>toast(errMsg(e))));
  $("#pvGo").onclick = () => { give($("#pvId").value,+$("#pvD").value,$("#pvN").value.trim()); $("#pvId").value=""; $("#pvN").value=""; };
  let DR=[], DN={}; const drD=()=>{ const el=$("#drl"); if(!el) return; const n=x=>(+x||0).toLocaleString("en-IN",{maximumFractionDigits:2});
    el.innerHTML = DR.slice(0,60).map(v=>{ const [id,d]=v.id.split("_"), pl=+v.pl||0; return `<div><div class="between"><span><b>${esc(d.split("-").reverse().join("-"))}</b> · ${esc(DN[id]||id)}<br><span class="muted">सौदे ${+v.saude||0} · B ${+v.b||0} · S ${+v.s||0}${v.bal?` · बैलेंस ₹${esc(v.bal)}`:""}</span></span><b style="color:${pl<0?"#ef4444":"#22c55e"}">${pl<0?"−":"+"}₹${n(Math.abs(pl))}</b></div></div>`; }).join("") || `<p class="muted">अभी किसी फ़ोन से हिसाब नहीं आया</p>`; };
  psub(onSnapshot(query(collection(db,"dipRik"),limit(500)), s => { DR=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.id.slice(-10).localeCompare(a.id.slice(-10))||a.id.localeCompare(b.id)); drD(); }, ()=>{ const el=$("#drl"); if(el) el.innerHTML='<p class="muted">हिसाब नहीं पढ़ पाया</p>'; }));
  psub(onSnapshot(query(collection(db,"dipDevices"),limit(500)), s => {
    s.docs.forEach(d=>{ if(d.data().name) DN[d.id]=d.data().name; }); drD();
    const el=$("#dvl"); if(!el) return; const now=Date.now(), td=(ctl.trialDays||7)*864e5;
    const rows=s.docs.map(d=>{ const v=d.data(), ex=v.exp&&v.exp.toMillis?v.exp.toMillis():0, fs=v.firstSeen&&v.firstSeen.toMillis?v.firstSeen.toMillis():0;
      const left = ex ? ex-now : (fs ? fs+td-now : 0); const st = v.owner===true ? '<span class="pill ok">⭐ मालिक का फ़ोन — हमेशा चालू</span>' : v.on===false ? '<span class="pill bad">बंद किया</span>'
        : ex ? (left>0?`<span class="pill ok">प्लान · ${Math.ceil(left/864e5)} दिन बाकी</span>`:'<span class="pill bad">प्लान खत्म</span>')
        : (ctl.trial===false?'<span class="pill bad">ट्रायल बंद</span>':left>0?`<span class="pill warn">ट्रायल · ${Math.ceil(left/864e5)} दिन बाकी</span>`:'<span class="pill bad">ट्रायल खत्म</span>');
      return {left, html:`<div><div class="between"><span><b>${esc(d.id)}</b> ${v.name?esc(v.name):""}<br>${st}<span class="muted"> ${fs?"पहली बार: "+fmtD(v.firstSeen):""}${ex?" · तक: "+fmtD(v.exp):""}</span></span></div>
        <div class="row" style="margin-top:6px"><button class="sec sm" data-g="${d.id}" data-d="30">+30</button><button class="sec sm" data-g="${d.id}" data-d="90">+90</button><button class="sec sm" data-g="${d.id}" data-d="180">+180</button><button class="sec sm" data-t="${d.id}" data-v="${v.on===false?1:0}">${v.on===false?"चालू":"बंद"}</button><button class="sm" style="background:#b45309;color:#fff" data-own="${d.id}" data-v="${v.owner===true?0:1}">${v.owner===true?"⭐ हटाओ":"⭐ मेरा फ़ोन"}</button></div></div>`, own:v.owner===true}; });
    rows.sort((a,b)=>(b.own?1:0)-(a.own?1:0) || a.left-b.left);
    el.innerHTML = rows.map(r=>r.html).join("") || `<p class="muted">अभी किसी लाभ मित्र ने ऐप नहीं खोला</p>`;
    el.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>give(b.dataset.g,+b.dataset.d));
    el.querySelectorAll("[data-t]").forEach(b=>b.onclick=async()=>{ try{ await setDoc(doc(db,"dipDevices",b.dataset.t),{on:b.dataset.v==="1"},{merge:true}); }catch(e){ toast(errMsg(e)); } });
    /* ⭐ 22-12 मालिक: अपना फ़ोन — ट्रायल/प्लान के बिना हमेशा चालू (अपने-आप लॉगिन) */
    el.querySelectorAll("[data-own]").forEach(b=>b.onclick=async()=>{ try{ await setDoc(doc(db,"dipDevices",b.dataset.own),{owner:b.dataset.v==="1",on:true},{merge:true}); toast(b.dataset.v==="1"?"⭐ यह फ़ोन अब हमेशा चालू":"⭐ हटाया"); }catch(e){ toast(errMsg(e)); } });
  }, e=>toast(errMsg(e))));
};
startVoiceAlerts = function startVoiceAlerts(){
  if(!canEdit) return;
  const tabGo = k => () => go(k);
  /* ऊपर छोटा 🔔 बटन: दबाएँ → पेंडिंग सुनाओ / चालू-बंद */
  let btn = $("#vaBtn"); if(!btn){ btn = document.createElement("button"); btn.id = "vaBtn";
    btn.style.cssText = "position:fixed;left:12px;bottom:84px;z-index:50;width:auto;padding:8px 12px;border-radius:24px;font-size:15px;box-shadow:0 3px 10px rgba(0,0,0,.25)";
    document.body.appendChild(btn); }
  const paint = () => { btn.textContent = vaOn() ? "🔔 सूचना" : "🔕 बंद"; btn.className = vaOn() ? "ok" : "sec"; };
  paint();
  btn.onclick = async () => {
    const p = $("#popup"); const msg = await vaPending(false);
    p.innerHTML = `<div class="card"><div class="between"><h3 style="margin:0">🔔 बोलकर सूचना</h3><button class="sec sm" id="vpX">बंद</button></div>
      <p class="muted">नई जॉइनिंग, सारथी रिपोर्ट, ड्यूटी शुरू/खत्म, हाज़िरी फ़ोटो न देना, आदेश पूरा और प्लान अर्ज़ी आते ही घंटी बजेगी और फ़ोन बोलकर बताएगा (ऐप खुला या पीछे चलता हो तब)।</p>
      <p><b>${esc(msg)}</b></p>
      <div class="row"><button class="ok sm" id="vpS">🔊 पेंडिंग काम सुनाओ</button><button class="sec sm" id="vpT">${vaOn()?"🔕 सूचना बंद करें":"🔔 सूचना चालू करें"}</button><button class="sec sm" id="vpR">🔔 घंटी जाँचें</button><button class="sec sm" id="vpH">🆘 सारथी अर्ज़ियाँ</button><button class="sec sm" id="vpP">📇 सबका डेटा</button><button class="sec sm" id="vpY">🩺 सिस्टम जाँच</button><button class="sec sm" id="vpA">📜 बदलाव</button><button class="sec sm" id="vpQ">📋 कतार</button>${window.Notification&&Notification.permission!=="granted"?`<button class="sec sm" id="vpN">📲 फ़ोन सूचना की अनुमति</button>`:""}</div></div>`;
    p.classList.remove("hidden");
    $("#vpX").onclick = () => p.classList.add("hidden");
    $("#vpS").onclick = () => vaSay(msg); $("#vpH").onclick = showHelpList; $("#vpP").onclick = () => showPeople(""); $("#vpA").onclick = showAudit; $("#vpQ").onclick = showQueue; $("#vpY").onclick = () => { p.classList.add("hidden"); const f=document.querySelector(".dva-fab"); if(f){ if(!document.querySelector(".dva")) f.click(); setTimeout(()=>{ const i=document.querySelector(".dva input"); if(i){ i.value="सिस्टम जाँचो"; document.querySelector(".dva .go")?.click(); } }, 300); } };
    $("#vpR").onclick = () => { vaRing(); setTimeout(()=>vaSay("घंटी और आवाज़ ठीक चल रही है"), 2500); };
    $("#vpT").onclick = () => { try{ localStorage.setItem(VA_KEY, vaOn() ? "0" : "1"); }catch(_){} paint(); p.classList.add("hidden"); toast(vaOn() ? "🔔 बोलकर सूचना चालू" : "🔕 बोलकर सूचना बंद"); };
    const n = $("#vpN"); if(n) n.onclick = async () => { try{ const r = await Notification.requestPermission(); toast(r==="granted" ? "✅ अनुमति मिल गई" : "अनुमति नहीं मिली"); }catch(_){ toast("इस ऐप में फ़ोन सूचना नहीं चलती — घंटी और आवाज़ चलेंगी"); } };
  };
  /* ⚠️ ड्यूटी पर हैं पर 2 घंटे से कोई काम दर्ज नहीं + ⏰ आज की follow-up — हर 10 मिनट जाँच */
  const workChk = async () => { try{
    const open=[];   /* बॉस 2-12: "2 घंटे से कोई काम नहीं" वाला अलर्ट बंद */
    if(open.length){ const F=(await getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(300)))).docs.map(d=>d.data());
      const R=(await getDocs(query(collection(db,"reports"),orderBy("at","desc"),limit(100)))).docs.map(d=>d.data());
      for(const d of open){ const ms=v=>toD(v)?.getTime()||0, last=Math.max(ms(d.start), ...F.filter(f=>f.uid===d.uid).map(f=>ms(f.at)), ...R.filter(r=>r.uid===d.uid).map(r=>ms(r.at)));
        const gap=Date.now()-last; if(last && gap>2*3600e3){ const k="mcIdle_"+d.id+"_"+Math.floor(gap/(2*3600e3)); if(!localStorage.getItem(k)){ localStorage.setItem(k,"1"); vaPush(`ध्यान दें: ${d.name||"सारथी"} ड्यूटी पर हैं पर ${Math.floor(gap/3600e3)} घंटे से कोई follow-up या रिपोर्ट दर्ज नहीं`, tabGo("home")); } } } }
    const kd="mcFupAdm_"+todayKey(); if(!localStorage.getItem(kd) && new Date().getHours()>=9){ localStorage.setItem(kd,"1");
      const due=dueFups((await getDocs(query(collection(db,"followups"),orderBy("at","desc"),limit(1000)))).docs.map(d=>d.data()));
      if(due.length) vaPush(`आज ${due.length} लाभ मित्रों से follow-up बाकी: ${due.slice(0,4).map(f=>f.cname+(f.wname?" ("+f.wname+")":"")).join(", ")}`, tabGo("tour")); }
  }catch(_){} };
  setTimeout(workChk,20000); const wcIv=setInterval(workChk,10*60000); sub(()=>clearInterval(wcIv));
  /* 💻 PC/लैपटॉप पर काम की अनुमति — आते ही घंटी, जब तक बाकी है हर 5 मिनट याद */
  let pcPend=[];
  sub(onSnapshot(query(collection(db,"devReq"),where("status","==","pending")), s => { pcPend=s.docs.map(d=>d.data());
    s.docChanges().forEach(c=>{ if(c.type!=="removed" && !c.doc.metadata.hasPendingWrites){ const r=c.doc.data(); vaPush(`ध्यान दें: ${r.name||"सारथी"} लैपटॉप/PC पर काम की अनुमति माँग रहे हैं — होम पर 30 सेकंड का वीडियो देखकर अनुमति दें`, tabGo("home")); } }); }, ()=>{}));
  const pcIv=setInterval(()=>{ if(pcPend.length) vaPush(`याद दिलाना: ${pcPend.map(r=>r.name||"सारथी").join(", ")} की PC पर काम की अनुमति बाकी है`, tabGo("home")); },5*60000); sub(()=>clearInterval(pcIv));
  /* नई जॉइनिंग (मंज़ूरी/एक्सेस माँगना) */
  sub(onSnapshot(collection(db,"users"), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { const u = c.doc.data(); if(c.type==="added" && u.status==="pending") { vaPush(`नई जॉइनिंग: ${u.name||"नया सारथी"} — KYC जाँचकर अपने-आप मंज़ूरी दे रहा हूँ`, tabGo("workers")); setTimeout(autoApprove, 8000); }
      if(c.type==="added" && u.status==="auto") vaPush(`नई जॉइनिंग अपने-आप मंज़ूर: ${u.name||"नया सारथी"} — KYC पूरी थी, लॉगिन चालू`, tabGo("workers")); });
  }), ()=>{}));
  /* 🆘 पासवर्ड भूले / नंबर बदला अर्ज़ी */
  sub(onSnapshot(collection(db,"help"), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { const h = c.doc.data(); if((c.type==="added"||c.type==="modified") && !h.done && !c.doc.metadata.hasPendingWrites) vaPush(h.type==="pw" ? `${h.name} (${h.mobile}) पासवर्ड भूल गए — एक टैप में WhatsApp पर भेजें` : `${h.name} का मोबाइल नंबर बदला: ${h.newMobile} — एक टैप में नया खाता बनाएँ`, h.type==="pw" ? ()=>sendPwHelp(c.doc.id, h) : showHelpList); });
  }), ()=>{}));
  /* 💬 24-12: लाभ मित्र का संदेश और सारथी की 🆘 — पहले कोई सूचना नहीं आती थी और जवाब की जगह भी नहीं थी */
  sub(onSnapshot(query(collection(db,"tMsgs"),orderBy("at","desc"),limit(10)), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(async c => { const m=c.doc.data(); if(c.type!=="added" || m.from!=="c" || c.doc.metadata.hasPendingWrites) return; let n="लाभ मित्र"; try{ n=(await getDoc(doc(db,"tCustomers",m.uid))).data().name||n; }catch(_){} vaPush(`${n} का संदेश: ${String(m.text).slice(0,80)}`, ()=>baatKaro(m.uid,n)); });
  }), ()=>{}));
  sub(onSnapshot(query(collection(db,"aiQ"),orderBy("at","desc"),limit(10)), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { const m=c.doc.data(); if(c.type==="added" && String(m.q||"").startsWith("🆘") && !m.a) vaPush(`${m.name||"सारथी"} का काम रुका है: ${String(m.q).replace(/^🆘\s*/,"").slice(0,80)}`, ()=>madadJawab(c.doc.id,m)); });
  }), ()=>{}));
  setTimeout(autoApprove, 5000); watchStuck(); watchSys(); setTimeout(movePwSecrets, 7000);
  /* वर्कर रिपोर्ट */
  sub(onSnapshot(query(collection(db,"reports"),orderBy("at","desc"),limit(5)), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { if(c.type==="added" && !c.doc.metadata.hasPendingWrites){ const r = c.doc.data(); vaPush(`${r.name||"सारथी"} की नई काम रिपोर्ट आई`, tabGo("home")); } });
  }), ()=>{}));
  /* ड्यूटी शुरू/खत्म, हाज़िरी फ़ोटो नहीं दी, दूर गया */
  const dPrev = {};
  sub(onSnapshot(query(collection(db,"duty"),orderBy("start","desc"),limit(30)), vaFirst((s, first) => {
    s.docChanges().forEach(c => { const d = c.doc.data(), id = c.doc.id, p = dPrev[id];
      if(!first){
        if(c.type==="added" && !d.end) vaPush(`${d.name||"सारथी"} ने ड्यूटी शुरू की`, tabGo("home"));
        else if(c.type==="modified" && p){
          if(d.end && !p.end) vaPush(`${d.name||"सारथी"} ने ड्यूटी खत्म की`, tabGo("home"));
          if(d.idleAlert && !p.idleAlert) vaPush(`ध्यान दें: ${d.name||"सारथी"} 1 घंटे से फ़ोन पर नहीं हैं`, tabGo("home"));
          /* बॉस 2-12: "30 km जगह से दूर" वाला अलर्ट बंद */
        } }
      dPrev[id] = { end: !!d.end, idleAlert: !!d.idleAlert, awayKm: +d.awayKm||0 }; });
  }), ()=>{}));
  /* आदेश पूरा */
  sub(onSnapshot(query(collection(db,"acks"),orderBy("at","desc"),limit(20)), vaFirst((s, first) => { if(first){ s.docs.forEach(d=>{ const a=d.data(); if(a.reply) vaRep[d.id]=a.reply; }); return; }
    s.docChanges().forEach(c => { const a = c.doc.data(); if((c.type==="added"||c.type==="modified") && a.reply && vaRep[c.doc.id]!==a.reply){ vaRep[c.doc.id]=a.reply; vaPush(`${a.name||"सारथी"} का जवाब: ${String(a.reply).slice(0,80)}`, ()=>replyTo(a.uid, a.name||"सारथी")); } });
    s.docChanges().forEach(c => { const a = c.doc.data(); if((c.type==="added"||c.type==="modified") && a.status==="done") vaPush(`${a.name||"सारथी"} ने आदेश पूरा किया`, tabGo("cmd")); });
  }), ()=>{}));
  /* DIP प्लान अर्ज़ी */
  if(isOwner) sub(onSnapshot(query(collection(db,"logins"),limit(300)), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { const v = c.doc.data(); if(c.type==="added") vaPush(`${v.name||"सारथी"} ने नए फ़ोन या ब्राउज़र से लॉगिन किया`, tabGo("workers")); });
  }), ()=>{}));
  if(isOwner) sub(onSnapshot(query(collection(db,"dipPlanReq"),limit(200)), vaFirst((s, first) => { if(first) return;
    s.docChanges().forEach(c => { const v = c.doc.data(); if(c.type==="added") vaPush(`नई DIP प्लान अर्ज़ी: ${v.name||""}`, tabGo("dip")); });
  }), ()=>{}));
  /* खुलते ही एक बार पेंडिंग काम बोलकर (दिन में हर 3 घंटे में एक बार से ज़्यादा नहीं) */
  try{ const last = +localStorage.getItem("mcVaSaid")||0; if(vaOn() && Date.now()-last > 3*3600e3) setTimeout(async () => { const m = await vaPending(false); if(/मंज़ूरी|फ़ोटो|अर्ज़|अधूरे/.test(m)) vaPush(m.replace(/^पेंडिंग काम: /,"पेंडिंग काम — "), tabGo("workers")); try{ localStorage.setItem("mcVaSaid", String(Date.now())); }catch(_){} }, 4000); }catch(_){}
};
tgLink = async function tgLink(u){
  const p=$("#popup"); p.innerHTML=`<div class="card">✈️ देख रहा है…</div>`; p.classList.remove("hidden");
  let m={}, t={}; try{ const a=await getDoc(doc(db,"meta","telegram")); m=a.exists()?a.data():{}; }catch(_){} try{ const b=await getDoc(doc(db,"secrets","tg_"+u.id)); t=b.exists()?b.data():{}; }catch(_){}
  const link = m.bot && t.code ? `https://t.me/${m.bot}?start=${t.code}` : "";
  const msg = link ? `नमस्ते ${u.name||""} 🙏\nMASTER CONNECTOR से Telegram पर जुड़ने के लिए यह लिंक खोलें और START दबाएँ:\n${link}\nजुड़ते ही आपका लॉगिन पासवर्ड और आदेश Telegram पर आएँगे।` : "";
  const mob = mobDigits(u.mobile);
  p.innerHTML = `<div class="card"><div class="between"><h3 style="margin:0">✈️ ${esc(u.name)} — Telegram</h3><button class="sec sm" id="tgx">बंद</button></div>
    ${!m.bot ? `<p>⏳ बॉट अभी चालू नहीं हुआ।</p><p class="muted">1) GitHub → master-connector → Settings → Secrets → Actions में <b>TELEGRAM_BOT_TOKEN</b> नाम से BotFather वाली चाबी डालें।<br>2) Actions → <b>Telegram bot</b> → Run workflow (या 15 मिनट रुकें)।<br>फिर यह बटन दोबारा दबाएँ।</p>`
    : !t.code ? `<p>⏳ इस सारथी का कोड अगली बार (15 मिनट में) बनेगा — फिर दबाएँ।</p>`
    : `${t.chat?`<p style="color:#0a7d3b"><b>✅ Telegram से जुड़ा हुआ</b> — आदेश और नया पासवर्ड अपने-आप वहाँ जाते हैं, सारथी का जवाब यहाँ घंटी में आता है।</p>`:`<p>सारथी को यह लिंक भेजें — खोलकर <b>START</b> दबाते ही जुड़ जाएगा (15 मिनट तक लग सकते हैं)।</p>`}
       <a href="${esc(link)}" rel="noopener" style="display:block;width:100%;background:#229ED9;color:#fff;text-align:center;padding:13px;border-radius:10px;font-weight:700;text-decoration:none;box-sizing:border-box;font-size:16px;margin:8px 0">✈️ Telegram खोलें — यहाँ दबाएँ</a>
       <div class="row" style="gap:6px"><button class="sec sm" id="tgc">📋 कॉपी</button>${mob?`<button class="ok sm" id="tgw">💬 WhatsApp पर भेजें</button>`:""}</div>`}
    <p class="muted" style="margin-top:8px">बॉट: ${m.bot?"@"+esc(m.bot):"—"} · जुड़े सारथी: ${+m.linked||0}${m.at?` · आखिरी जाँच ${fmtT(m.at)}`:""}</p></div>`;
  $("#tgx").onclick=()=>p.classList.add("hidden");
  const c=$("#tgc"); if(c) c.onclick=()=>{ try{ navigator.clipboard.writeText(msg); toast("📋 कॉपी हुआ"); }catch(_){ toast("कॉपी नहीं हुआ"); } };
  const w=$("#tgw"); if(w) w.onclick=()=>window.open(`https://wa.me/91${mob}?text=${encodeURIComponent(msg)}`,"_blank");
};
window.showAllMsgs = async function(){
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📨 सब संदेश — एक जगह</h3><button class="sec sm" id="amX">बंद</button></div><p class="muted">लाभ मित्र · सारथी · नए लोग — सब एक साथ, नया ऊपर</p><div class="list" id="amL"><p class="muted">लोड हो रहा है…</p></div></div>`; p.classList.remove("hidden");
  $("#amX").onclick=()=>p.classList.add("hidden");
  try{ const [tm,aq,wr]=await Promise.all([ getDocs(query(collection(db,"tMsgs"),orderBy("at","desc"),limit(40))), getDocs(query(collection(db,"aiQ"),orderBy("at","desc"),limit(40))), getDocs(query(collection(db,"wreq"),orderBy("at","desc"),limit(40))) ]);
    let items=[];
    tm.docs.forEach(d=>{ const x=d.data(); if(x.from==="c") items.push({src:"🧳 लाभ मित्र",name:"",text:x.text||"",at:toD(x.at)}); });
    aq.docs.forEach(d=>{ const x=d.data(); items.push({src:"👷 सारथी",name:x.name||"",text:x.q||"",at:toD(x.at)}); });
    wr.docs.forEach(d=>{ const x=d.data(); if(x.kind!=="note") items.push({src:x.kind==="lead"?"🆕 नया":"🙋 माँग",name:x.name||"",text:x.text||x.phone||"",at:toD(x.at)}); });
    items=items.filter(i=>i.text).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,60);
    $("#amL").innerHTML = items.map(i=>`<div style="padding:7px 0;border-bottom:1px solid #e5e7eb"><b>${i.src}</b> ${esc(i.name||"")} <span class="muted" style="float:right">${i.at?fmtT(i.at):""}</span><br>${esc(String(i.text).slice(0,160))}</div>`).join("")||'<p class="muted">अभी कोई संदेश नहीं</p>';
  }catch(e){ $("#amL").innerHTML='<p class="muted">'+esc(errMsg(e))+'</p>'; }
};
window.showReport = async function(){
  const p=$("#popup"); p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">📊 आज का हाल</h3><button class="sec sm" id="rpX">बंद</button></div><div id="rpL"><p class="muted">गिन रहा हूँ…</p></div></div>`; p.classList.remove("hidden");
  $("#rpX").onclick=()=>p.classList.add("hidden");
  try{ const T0=new Date(); T0.setHours(0,0,0,0);
    const [us,cs,wr,tm]=await Promise.all([ getDocs(collection(db,"users")), getDocs(collection(db,"tCustomers")), getDocs(query(collection(db,"wreq"),where("status","==","new"),limit(100))), getDocs(query(collection(db,"tMsgs"),orderBy("at","desc"),limit(60))) ]);
    const W=us.docs.map(d=>d.data()).filter(u=>u.role!=="admin");
    const sarthi=W.filter(u=>u.status!=="pending"&&u.active!==false).length, pend=W.filter(u=>u.status==="pending").length, labh=cs.size;
    const maang=wr.docs.map(d=>d.data()).filter(r=>r.kind!=="note").length;
    const msgT=tm.docs.map(d=>d.data()).filter(x=>x.from==="c"&&(toD(x.at)||0)>=T0).length;
    $("#rpL").innerHTML=`<div class="list"><div class="between" style="padding:6px 0"><b>🧳 लाभ मित्र</b><b>${labh}</b></div><div class="between" style="padding:6px 0"><b>👥 सारथी</b><b>${sarthi}${pend?' <span class=&quot;muted&quot;>(+'+pend+' मंज़ूरी बाकी)</span>':''}</b></div><div class="between" style="padding:6px 0"><b>🙋 नई माँगें / नए लोग</b><b>${maang}</b></div><div class="between" style="padding:6px 0"><b>📨 आज नए संदेश</b><b>${msgT}</b></div></div><button class="sec sm" id="rpHome" style="margin-top:8px">🏠 पूरी रिपोर्ट होम पर खोलो</button>`;
    $("#rpHome").onclick=()=>{ p.classList.add("hidden"); try{go("home");}catch(_){} };
  }catch(e){ $("#rpL").innerHTML='<p class="muted">'+esc(errMsg(e))+'</p>'; }
};
window.showCmds = function(){ const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📖 कमांड लिस्ट — क्या बोलें</h3><button class="sec sm" id="cmX">बंद</button></div><p class="muted">बोलकर या लिखकर — ये शब्द कहिए</p><div class="list"><div style="margin:10px 0 4px;font-weight:700;color:#14213d">रोज़ के काम</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>काम शुरू करो</b><span class="muted" style="text-align:right;max-width:52%">आज का सारा काम निकाले</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>रिपोर्ट  /  कितने लोग</b><span class="muted" style="text-align:right;max-width:52%">तुरंत गिनती</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>सब संदेश</b><span class="muted" style="text-align:right;max-width:52%">सबके मैसेज एक जगह</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>सारे पन्ने</b><span class="muted" style="text-align:right;max-width:52%">हर पन्ना एक टैप में</span></div><div style="margin:10px 0 4px;font-weight:700;color:#14213d">पन्ने खोलना</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>होम / सारथी / लाभ मित्र खोलो</b><span class="muted" style="text-align:right;max-width:52%">वो पन्ना खुले</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>कमांड / फ़ाइल / DIP खोलो</b><span class="muted" style="text-align:right;max-width:52%">वो पन्ना खुले</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>सॉफ्टवेयर  /  सीखो  /  3D</b><span class="muted" style="text-align:right;max-width:52%">सीखने/3D पन्ना</span></div><div style="margin:10px 0 4px;font-weight:700;color:#14213d">लोग और काम</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>नाम को काम दो</b><span class="muted" style="text-align:right;max-width:52%">उस सारथी को असाइन</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>मंज़ूरी दो</b><span class="muted" style="text-align:right;max-width:52%">नई जॉइनिंग मंज़ूर</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>काम याद रखो</b><span class="muted" style="text-align:right;max-width:52%">कतार में जुड़े</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>कतार चलाओ  /  अगला काम</b><span class="muted" style="text-align:right;max-width:52%">कतार के काम करे</span></div><div style="margin:10px 0 4px;font-weight:700;color:#14213d">सेटिंग</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>मालिक जोड़ें</b><span class="muted" style="text-align:right;max-width:52%">Telegram से जुड़ें</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>आवाज़ धीरे / औरत आवाज़ / पुरुष आवाज़</b><span class="muted" style="text-align:right;max-width:52%">आवाज़ बदले</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>डिलीट बटन चालू करो / बंद करो</b><span class="muted" style="text-align:right;max-width:52%">डिलीट बटन दिखे/छुपे</span></div><div style="margin:10px 0 4px;font-weight:700;color:#14213d">मदद और जाँच</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>सिस्टम ठीक है?</b><span class="muted" style="text-align:right;max-width:52%">पूरी जाँच</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>फलाँ कैसे बनता है</b><span class="muted" style="text-align:right;max-width:52%">सीखो पन्ना</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>वापस ले लो  /  undo</b><span class="muted" style="text-align:right;max-width:52%">पिछला काम वापस</span></div><div style="margin:10px 0 4px;font-weight:700;color:#14213d">बातचीत</div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>माइक बटन दबाएँ</b><span class="muted" style="text-align:right;max-width:52%">लगातार बोलकर बात</span></div><div class="between" style="padding:6px 0;border-bottom:1px solid #eee"><b>ऊपर 📈</b><span class="muted" style="text-align:right;max-width:52%">आज का मार्केट ब्रीफ़</span></div></div></div>`; p.classList.remove("hidden"); $("#cmX").onclick=()=>p.classList.add("hidden"); };
window.showBackup = function(){
  const KEYS=["dipLinks","dipGyan","dipai_tasks","dipai_bday","dipai_tags","dipai_rate","dipai_vg","dipai_sayAl","dpLU","dpLM"];
  const p=$("#popup");
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">💾 बैकअप</h3><button class="sec sm" id="bkX">बंद</button></div><p class="muted">आपकी जमा चीज़ें (लिंक, सीखी बातें, काम, सेटिंग) एक फ़ाइल में। चाबी/पासवर्ड इसमें नहीं जाते — सुरक्षित।</p><button class="ok" id="bkSave" style="width:100%;margin:6px 0">⬇️ बैकअप फ़ाइल लो</button><button class="sec" id="bkShare" style="width:100%;margin-bottom:6px">📤 बैकअप साथी को भेजो (अनीता/सवीना — WhatsApp/Telegram)</button><button class="sec" id="bkLoad" style="width:100%">♻️ फ़ाइल से वापस लाओ</button><input type="file" id="bkFile" accept="application/json,.json" style="display:none"></div>`;
  p.classList.remove("hidden"); $("#bkX").onclick=()=>p.classList.add("hidden");
  $("#bkSave").onclick=()=>{ try{ const data={}; KEYS.forEach(k=>{ const v=localStorage.getItem(k); if(v!=null) data[k]=v; }); const blob=new Blob([JSON.stringify({v:1,at:Date.now(),data:data})],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="30partner-backup-"+new Date().toISOString().slice(0,10)+".json"; document.body.appendChild(a); a.click(); a.remove(); toast("⬇️ बैकअप फ़ाइल बन गई"); }catch(e){ toast(errMsg(e)); } };
  /* 📤 25-12 मालिक (#18): बैकअप कॉपी अनीता + सवीना को — फ़ाइल सीधे WhatsApp/Telegram के शेयर से (आप चुनें किसे); फ़ोन शेयर न दे तो फ़ाइल बनाकर बताए */
  $("#bkShare").onclick=async()=>{ try{ const data={}; KEYS.forEach(k=>{ const v=localStorage.getItem(k); if(v!=null) data[k]=v; }); const nm="30partner-backup-"+new Date().toISOString().slice(0,10)+".json";
      const f=new File([JSON.stringify({v:1,at:Date.now(),data:data})],nm,{type:"application/json"});
      if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"30% Partner बैकअप",text:"🙏 राम राम — 30% Partner का बैकअप (सँभालकर रखें)"}); toast("📤 बैकअप भेजा"); return; }
      const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=nm; document.body.appendChild(a); a.click(); a.remove(); toast("⬇️ फ़ाइल बनी — WhatsApp में 📎 से अनीता/सवीना को भेजें"); }catch(e){ if(!/abort/i.test(String(e&&e.name))) toast(errMsg(e)); } };
  $("#bkLoad").onclick=()=>$("#bkFile").click();
  $("#bkFile").onchange=e=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const j=JSON.parse(r.result); const d=j.data||j; let n=0; Object.keys(d).forEach(k=>{ if(KEYS.indexOf(k)>=0){ localStorage.setItem(k,d[k]); n++; } }); alert("♻️ वापस आ गया — "+n+" चीज़ें। ऐप दोबारा खुलेगा।"); location.reload(); }catch(x){ toast("फ़ाइल सही नहीं"); } }; r.readAsText(f); };
};
window.showGyan = function(){
  const K="dipGyan"; const get=()=>{ try{return JSON.parse(localStorage.getItem(K)||"[]")}catch(_){return[]} }; const save=a=>{ try{localStorage.setItem(K,JSON.stringify(a))}catch(_){} };
  const p=$("#popup");
  const render=()=>{ const a=get();
    p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🧠 सीखी बातें (ज्ञान)</h3><button class="sec sm" id="gyX">बंद</button></div><p class="muted">जो मार्केट/काम से सीखा, यहाँ जमा होता है — मेमोरी बढ़ती जाती है</p><input id="gyT" placeholder="अपनी कोई बात जोड़िए" style="width:100%;padding:9px;margin:4px 0;border:1px solid #ccc;border-radius:8px"><button class="ok sm" id="gyAdd" style="width:100%">➕ जोड़ें</button><div class="list" style="margin-top:8px">`+(a.length?a.map((x,i)=>`<div style="padding:8px 0;border-bottom:1px solid #eee"><b>${esc(x.t||"बात")}</b><div style="white-space:pre-wrap;font-size:14px;margin-top:3px">${esc(String(x.x||"").slice(0,400))}</div><button class="bad sm" data-gd="${i}" style="margin-top:4px">🗑️</button></div>`).join(""):'<p class="muted">अभी कुछ जमा नहीं — 📈 मार्केट लेते ही यहाँ सेव होने लगेगा</p>')+`</div></div>`;
    $("#gyX").onclick=()=>p.classList.add("hidden");
    $("#gyAdd").onclick=()=>{ const v=$("#gyT").value.trim(); if(!v)return; const a2=get(); a2.unshift({t:"✍️ मेरी बात",x:v,at:Date.now()}); save(a2); render(); try{toast("✅ जुड़ा")}catch(_){} };
    p.querySelectorAll("[data-gd]").forEach(b=>b.onclick=()=>{ const a3=get(); a3.splice(+b.dataset.gd,1); save(a3); render(); });
  };
  render(); p.classList.remove("hidden");
};
window.showWelcome = function(){
  const T="राम राम 🙏 हमारे परिवार में आपका दिल से स्वागत है!\n\nआप अब हमारी टीम का हिस्सा हैं। घबराना बिलकुल नहीं — हर काम आसान है, और हम कदम-कदम पर आपके साथ हैं।\n\nशुरू करने के लिए बस ऐप खोलिए, अपना पेज देखिए, और कोई भी सवाल हो तो बेझिझक लिखिए। मिलकर आगे बढ़ेंगे।\n\n— आपकी टीम 🙏"; const p=$("#popup");
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">🙏 स्वागत संदेश</h3><button class="sec sm" id="wcX">बंद</button></div><p class="muted">नए जुड़ने वाले को भेजने के लिए तैयार</p><div style="white-space:pre-wrap;background:#f6f7fb;border-radius:10px;padding:12px;font-size:15px">`+esc(T)+`</div><button class="ok" id="wcC" style="width:100%;margin-top:10px">📋 कॉपी करें</button></div>`;
  p.classList.remove("hidden"); $("#wcX").onclick=()=>p.classList.add("hidden");
  $("#wcC").onclick=()=>{ try{ navigator.clipboard.writeText(T); toast("📋 कॉपी हुआ — WhatsApp/Telegram पर चिपकाइए"); }catch(_){ prompt("कॉपी करें:",T); } };
};
window.showHub = function(){
  const K=["ext3d","links","social","tools","msgs","report","workers","tour","gyan","backup","welcome","cmds","lab","hisab","new","eng","lesson","mytools","code","board","print","kk"]; const B=location.pathname.replace(/[^/]*$/,"");
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🏭 काम हब</h3><button class="sec sm" id="hbX">बंद</button></div><p class="muted">सब एक जगह — काम सीखिए, करिए, देखिए</p><div style="text-align:center"><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="0">🧊 3D स्टूडियो</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="1">🔗 मेरे लिंक</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="2">🌐 सोशल हब</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="3">🧰 फ़्री टूल</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="4">📨 सब संदेश</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="5">📊 रिपोर्ट</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="6">👥 सारथी</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="7">🧳 लाभ मित्र</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="8">🧠 सीखी बातें</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="9">💾 बैकअप</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="10">🙏 स्वागत</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="11">📖 कमांड</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="12">🧪 टेस्ट लैब</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="13">💰 हिसाब</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="14">🆕 नए लोग</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="15">📚 अंग्रेज़ी</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="16">📖 सबक</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="17">🧰 मेरे टूल</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="18">🛠️ कोड बदलो</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="19">📋 काम-बोर्ड</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="20">🖨️ 3D प्रिंट</button><button class="sec" style="width:48%;margin:1%;display:inline-block;font-size:15px;padding:14px 6px" data-hb="21">💻 सॉफ़्टवेयर कारखाना</button></div></div>`; p.classList.remove("hidden");
  $("#hbX").onclick=()=>p.classList.add("hidden");
  p.querySelectorAll("[data-hb]").forEach(b=>b.onclick=()=>{ const k=K[+b.dataset.hb]; p.classList.add("hidden"); try{
    if(k==="ext3d") window.open(B+"3d/","_blank");
    else if(k==="links"&&window.showLinks) window.showLinks();
    else if(k==="social"&&window.showSocial) window.showSocial();
    else if(k==="tools"&&window.showTools) window.showTools();
    else if(k==="msgs"&&window.showAllMsgs) window.showAllMsgs();
    else if(k==="report"&&window.showReport) window.showReport();
    else if(k==="workers") go("workers");
    else if(k==="tour") go("tour");
    else if(k==="gyan"&&window.showGyan) window.showGyan();
    else if(k==="backup"&&window.showBackup) window.showBackup();
    else if(k==="welcome"&&window.showWelcome) window.showWelcome();
    else if(k==="cmds"&&window.showCmds) window.showCmds();
    else if(k==="lab") window.open(B+"test-lab/","_blank");
    else if(k==="hisab"&&window.showHisab) window.showHisab();
    else if(k==="new"&&window.showNew) window.showNew();
    else if(k==="eng"&&window.showEnglish) window.showEnglish();
    else if(k==="lesson"&&window.showLesson) window.showLesson();
    else if(k==="mytools"&&window.showMyTools) window.showMyTools();
    else if(k==="code"&&window.showCodeBadlo) window.showCodeBadlo();
    else if(k==="board"&&window.showKaamBoard) window.showKaamBoard();
    else if(k==="print") window.open(B+"3d/print.html","_blank");
    else if(k==="kk") window.open(B+"kaarkhana/","_blank");
  }catch(_){} });
};
window.showCodeBadlo = function(){
  /* 🛠️ 25-12 इंजन चरण 3 (मालिक: "असली ऐप में खुद कोड बदले — बैकअप, जाँच, वापसी"): यहाँ माँग लिखें → सर्वर (5-10 मिनट) AI से बदलाव बनाकर जाँचता है →
     आप "✅ हाँ, लगाओ" दबाएँ तभी GitHub पर लगता है → गड़बड़ हो तो "↩️ वापस". पूरा रिकॉर्ड: record/code-badlav.md. फ़ाइलें: owner.js (यह), tools/code/badlo.mjs, .github/workflows/code-badlo.yml */
  const F=["index.html","owner.js","ai-agent.js","team.js","sarthi.js","saath.js","soft.js","naam.js","samjhao.js","voice-ai.js","nayaupdate.js","links.html","manual.html","tour/index.html","dip/index.html","dip/admin.html","dip/hub.js","dip/workers.js","dip/connections.js"];
  const NM={"index.html":"मुख्य पैनल (सब)","owner.js":"मालिक पैनल","ai-agent.js":"AI एजेंट","tour/index.html":"लाभ मित्र पैनल","dip/index.html":"बोर्ड (DIP Master AI)","dip/admin.html":"बोर्ड एडमिन","sarthi.js":"सारथी"};
  const ST={new:"⏳ AI बदलाव बना रहा है (5-10 मिनट)",ready:"👀 बदलाव तैयार — देखकर हाँ/ना करें",yes:"⏳ लग रहा है (5-10 मिनट)",done:"✅ लग गया",undo:"⏳ वापस हो रहा है",undone:"↩️ वापस हो गया",fail:"❌ नहीं हुआ",no:"✖ आपने मना किया"};
  const p=$("#popup"); let un=null;
  p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><div class="between"><h3 style="margin:0">🛠️ असली कोड बदलो</h3><button class="sec sm" id="cbX">बंद</button></div>
   <p class="muted">आप लिखिए क्या बदलना है → AI बदलाव बनाकर जाँचेगा → आप ✅ हाँ दबाएँगे तभी लगेगा → गड़बड़ हो तो ↩️ वापस। आपकी हाँ के बिना कुछ नहीं बदलता।</p>
   <label>कौन-सा हिस्सा</label><select id="cbF" style="width:100%;padding:10px;font-size:15px">${F.map(f=>`<option value="${f}">${esc(NM[f]?NM[f]+" — "+f:f)}</option>`).join("")}</select>
   <label>क्या बदलना है (आसान शब्दों में)</label><textarea id="cbA" rows="3" style="width:100%;font-size:15px" placeholder="जैसे: सारथी कार्ड पर 'राम राम' बड़ा दिखे"></textarea>
   <button id="cbGo" style="width:100%;margin-top:6px">🛠️ माँग भेजो</button><div id="cbL" style="margin-top:10px"><p class="muted">लोड हो रहा है…</p></div></div>`;
  p.classList.remove("hidden");
  $("#cbX").onclick=()=>{ try{un&&un()}catch(_){} p.classList.add("hidden"); };
  $("#cbGo").onclick=async()=>{ const ask=($("#cbA").value||"").trim(); if(ask.length<4) return alert("क्या बदलना है, लिखिए"); $("#cbGo").disabled=true;
    try{ await addDoc(collection(db,"codeReq"),{file:$("#cbF").value,ask:ask.slice(0,1500),status:"new",by:me.uid,at:serverTimestamp()}); $("#cbA").value=""; try{toast("✅ माँग गई — 5-10 मिनट में बदलाव तैयार दिखेगा")}catch(_){} }
    catch(e){ alert("माँग नहीं गई: "+(e.message||e)); } $("#cbGo").disabled=false; };
  const B='class="sec sm" style="margin:3px"';
  try{ un=onSnapshot(query(collection(db,"codeReq"),orderBy("at","desc"),limit(12)),sn=>{ const L=$("#cbL"); if(!L) return;
    L.innerHTML=sn.empty?'<p class="muted">अभी कोई माँग नहीं।</p>':sn.docs.map(d=>{ const x=d.data(), t=x.at&&x.at.toDate?x.at.toDate().toLocaleString("hi-IN"):"";
      return `<div style="margin:8px 0;padding:10px;border:1px solid #ddd;border-radius:10px"><b>${esc(ST[x.status]||x.status)}</b> <span class="muted">· ${esc(NM[x.file]||x.file)} · ${t}</span>
       <div style="margin:4px 0">📝 ${esc(x.ask||"")}</div>${x.samjhao?`<div style="margin:4px 0;color:#1b5e20">🤖 ${esc(x.samjhao)}</div>`:""}${x.why?`<div style="color:#b71c1c">${esc(x.why)}</div>`:""}
       ${x.status==="ready"?`<details><summary>बदलाव देखो (− पुराना, + नया)</summary><pre style="white-space:pre-wrap;font-size:12px;max-height:240px;overflow:auto;background:#f6f6f6;padding:6px">${esc(x.diff||"")}</pre></details><button ${B} data-cy="${d.id}">✅ हाँ, लगाओ</button><button ${B} data-cn="${d.id}">❌ ना</button>`:""}
       ${x.status==="done"&&x.sha&&!x.why?`<button ${B} data-cu="${d.id}">↩️ वापस (पुराना लाओ)</button>`:""}</div>`; }).join("");
    L.querySelectorAll("[data-cy]").forEach(b=>b.onclick=()=>updateDoc(doc(db,"codeReq",b.dataset.cy),{status:"yes",yesAt:serverTimestamp()}).then(()=>{try{toast("✅ लग रहा है — 5-10 मिनट")}catch(_){}}).catch(e=>alert(e.message||e)));
    L.querySelectorAll("[data-cn]").forEach(b=>b.onclick=()=>updateDoc(doc(db,"codeReq",b.dataset.cn),{status:"no"}).catch(e=>alert(e.message||e)));
    L.querySelectorAll("[data-cu]").forEach(b=>b.onclick=()=>{ if(!confirm("यह बदलाव हटाकर पुराना रूप वापस लाएँ?")) return; updateDoc(doc(db,"codeReq",b.dataset.cu),{status:"undo"}).catch(e=>alert(e.message||e)); });
  },e=>{ const L=$("#cbL"); if(L) L.innerHTML='<p class="muted">सूची नहीं खुली: '+esc(e.message||String(e))+' (नियम 2-3 मिनट में लागू होंगे)</p>'; }); }catch(e){}
};
window.showKaamBoard = function(){
  /* 📋 25-12 मालिक (#33 मीटिंग-बोर्ड): कितना हुआ / कितना बाकी / कब हुआ — record/baki-kaam.md से (हर काम के बाद Claude वहीं लिखता है). फ़ाइल: owner.js (showKaamBoard) */
  const p=$("#popup"), B=location.pathname.replace(/[^/]*$/,"");
  p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><div class="between"><h3 style="margin:0">📋 काम-बोर्ड</h3><span><button class="sec sm" id="kbR">🔄</button> <button class="sec sm" id="kbX">बंद</button></span></div><div id="kbB"><p class="muted">लोड हो रहा है…</p></div></div>`;
  p.classList.remove("hidden"); $("#kbX").onclick=()=>p.classList.add("hidden"); $("#kbR").onclick=()=>window.showKaamBoard();
  fetch(B+"record/baki-kaam.md?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{
    const L=t.split("\n"), pend=(t.match(/कुल बाकी:\s*करीब\s*(\d+)/)||[])[1]||"?";
    const done=L.filter(l=>/^- \*\*(सुबह|दोपहर|शाम|रात)\s*\d{1,2}:\d{2}\s*पूरा:\*\*/.test(l)).map(l=>{ const m=l.match(/^- \*\*([^*]+?)\s*पूरा:\*\*\s*(.*)$/); return {t:m[1],x:m[2].replace(/\*\*/g,"")}; });
    const sec=[]; let cur=null; L.forEach(l=>{ const h=l.match(/^## (🟡|👉|🧠)\s*(.+)$/); if(h){ cur={h:h[1]+" "+h[2],it:[]}; sec.push(cur); return; } if(/^## /.test(l)){ cur=null; return; } const it=l.match(/^(\d+)\.\s+(.+)$/); if(cur&&it) cur.it.push({ok:/^✅/.test(it[2]),x:it[1]+". "+it[2].replace(/^✅\s*/,"").replace(/\*\*/g,"")}); });
    const left=sec.reduce((a,s)=>a+s.it.filter(i=>!i.ok).length,0); const pendN=left||pend;
    $("#kbB").innerHTML=`<div style="display:flex;gap:8px;margin:8px 0"><div style="flex:1;text-align:center;padding:10px;border-radius:10px;background:#e8f5e9"><div style="font-size:26px;font-weight:700">${done.length}</div><div class="muted">आज पूरे</div></div><div style="flex:1;text-align:center;padding:10px;border-radius:10px;background:#fff3e0"><div style="font-size:26px;font-weight:700">${esc(String(pendN))}</div><div class="muted">बाकी</div></div></div>`
     +(done.length?`<b>✅ आज पूरे (समय के साथ)</b>`+done.map(d=>`<div style="margin:4px 0;padding:6px 8px;border-left:4px solid #2e7d32;background:#f4fbf4">⏱️ <b>${esc(d.t)}</b> — ${esc(d.x.slice(0,220))}</div>`).join(""):"")
     +`<b style="display:block;margin-top:10px">🟡 बाकी काम (हिस्से पर दबाएँ)</b>`+sec.filter(s=>s.it.length).map(s=>{ const lf=s.it.filter(i=>!i.ok).length; return `<details style="margin:6px 0;border:1px solid #eee;border-radius:10px;padding:6px 8px"><summary><b>${esc(s.h)}</b> · बाकी ${lf} / ${s.it.length}</summary>${s.it.map(i=>`<div style="margin:3px 0;${i.ok?"color:#2e7d32;text-decoration:line-through":""}">${i.ok?"✅ ":""}${esc(i.x)}</div>`).join("")}</details>`; }).join("")
     +`<p class="muted" style="margin-top:8px">हर काम पूरा होने पर यह बोर्ड अपने-आप बदलता है (🔄 दबाकर ताज़ा करें)।</p>`;
  }).catch(e=>{ const b=$("#kbB"); if(b) b.innerHTML='<p class="muted">बोर्ड नहीं खुला ('+esc(String(e))+') — नेट देखें, फिर 🔄</p>'; });
};
window.showTools = function(){
  const U=["https://www.capcut.com","https://www.canva.com","https://pixverse.ai","https://www.photopea.com","https://gemini.google.com","LINKS"];
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🧰 फ़्री टूल हब</h3><button class="sec sm" id="toX">बंद</button></div><p class="muted">सब फ़्री — वीडियो, डिज़ाइन, AI। एक टैप में खोलिए</p><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="0">🎬 CapCut — वीडियो एडिट ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="1">🎨 Canva — पोस्टर/डिज़ाइन ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="2">✨ PixVerse — AI वीडियो ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="3">🖼️ Photopea — फ़्री फ़ोटो एडिट ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="4">🤖 Gemini — AI मदद ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-to="5">🔗 मेरे लिंक ▶</button></div>`; p.classList.remove("hidden");
  $("#toX").onclick=()=>p.classList.add("hidden");
  p.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{ const u=U[+b.dataset.to]; if(u==="LINKS"){ p.classList.add("hidden"); try{window.showLinks&&window.showLinks()}catch(_){} return; } try{window.open(u,"_blank")}catch(_){} });
};
window.showSocial = function(){
  const U=["https://studio.youtube.com","https://www.facebook.com","https://www.instagram.com","https://web.telegram.org","https://web.whatsapp.com","LINKS"];
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🌐 सोशल हब</h3><button class="sec sm" id="soX">बंद</button></div><p class="muted">सब सोशल साइट एक जगह — एक टैप में खोलिए</p><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="0">📺 YouTube Studio ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="1">📘 Facebook ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="2">📸 Instagram ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="3">✈️ Telegram ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="4">💬 WhatsApp ▶</button><button class="sec" style="width:100%;margin:4px 0;text-align:left;font-size:16px" data-so="5">🔗 मेरे लिंक ▶</button></div>`; p.classList.remove("hidden");
  $("#soX").onclick=()=>p.classList.add("hidden");
  p.querySelectorAll("[data-so]").forEach(b=>b.onclick=()=>{ const u=U[+b.dataset.so]; if(u==="LINKS"){ p.classList.add("hidden"); try{window.showLinks&&window.showLinks()}catch(_){} return; } try{window.open(u,"_blank")}catch(_){} });
};
window.showLinks = function(){
  const K="dipLinks"; const get=()=>{ try{return JSON.parse(localStorage.getItem(K)||"[]")}catch(_){return[]} }; const save=a=>{ try{localStorage.setItem(K,JSON.stringify(a))}catch(_){} };
  const p=$("#popup");
  const render=()=>{ const a=get();
    p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🔗 मेरे लिंक</h3><button class="sec sm" id="lkX">बंद</button></div><p class="muted">वीडियो, API या सोशल लिंक यहाँ रखिए — एक टैप में कॉपी</p><input id="lkT" placeholder="नाम (जैसे यूट्यूब वीडियो)" style="width:100%;padding:9px;margin:4px 0;border:1px solid #ccc;border-radius:8px"><input id="lkU" placeholder="लिंक यहाँ पेस्ट करें" style="width:100%;padding:9px;margin:4px 0;border:1px solid #ccc;border-radius:8px"><button class="ok sm" id="lkAdd" style="width:100%">➕ जोड़ें</button><div class="list" style="margin-top:8px">`+(a.length?a.map((x,i)=>`<div style="padding:7px 0;border-bottom:1px solid #eee"><b>${esc(x.t||"लिंक")}</b><br><span class="muted" style="font-size:12px;word-break:break-all">${esc(x.u)}</span><div class="row" style="gap:6px;margin-top:4px"><button class="sec sm" data-lc="${i}">📋 कॉपी</button><button class="sec sm" data-lo="${i}">↗ खोलो</button><button class="bad sm" data-ld="${i}">🗑️</button></div></div>`).join(""):'<p class="muted">अभी कोई लिंक नहीं</p>')+`</div></div>`;
    $("#lkX").onclick=()=>p.classList.add("hidden");
    $("#lkAdd").onclick=()=>{ const t=$("#lkT").value.trim(),u=$("#lkU").value.trim(); if(!u)return; const a2=get(); a2.unshift({t:t,u:u}); save(a2); render(); try{toast("✅ लिंक जुड़ा")}catch(_){} };
    p.querySelectorAll("[data-lc]").forEach(b=>b.onclick=()=>{ const u=get()[+b.dataset.lc].u; try{navigator.clipboard.writeText(u); toast("📋 कॉपी हुआ")}catch(_){ prompt("कॉपी करें:",u) } });
    p.querySelectorAll("[data-lo]").forEach(b=>b.onclick=()=>{ try{window.open(get()[+b.dataset.lo].u,"_blank")}catch(_){} });
    p.querySelectorAll("[data-ld]").forEach(b=>b.onclick=()=>{ const a3=get(); a3.splice(+b.dataset.ld,1); save(a3); render(); });
  };
  render(); p.classList.remove("hidden");
};
window.showNew = async function(){
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🆕 नए लोग (2 दिन)</h3><button class="sec sm" id="nwX">बंद</button></div><div id="nwL"><p class="muted">देख रहा हूँ…</p></div></div>`; p.classList.remove("hidden");
  $("#nwX").onclick=()=>p.classList.add("hidden");
  try{ const T=Date.now()-2*864e5;
    const [cs,us]=await Promise.all([ getDocs(collection(db,"tCustomers")), getDocs(collection(db,"users")) ]);
    let items=[];
    cs.docs.forEach(d=>{ const x=d.data(), t=toD(x.at)||0; if(t>=T) items.push({n:x.name||x.mobile||"लाभ मित्र",r:"🧳 लाभ मित्र",at:t}); });
    us.docs.forEach(d=>{ const x=d.data(); if(x.role==="admin") return; const t=toD(x.at||x.joinedAt)||0; if(t>=T) items.push({n:x.name||x.mobile||"सारथी",r:"👥 सारथी"+(x.status==="pending"?" (मंज़ूरी बाकी)":""),at:t}); });
    items.sort((a,b)=>b.at-a.at);
    $("#nwL").innerHTML = items.length ? '<p class="muted">कुल '+items.length+' नए</p><div class="list">'+items.map(i=>`<div style="padding:7px 0;border-bottom:1px solid #eee"><b>${esc(i.n)}</b> <span class="muted">· ${i.r}</span><br><span class="muted" style="font-size:12px">${i.at?fmtD(i.at)+" "+fmtT(i.at):""}</span></div>`).join("")+'</div>' : '<p class="muted">पिछले 2 दिन में कोई नया नहीं जुड़ा।</p>';
  }catch(e){ $("#nwL").innerHTML='<p class="muted">'+esc(errMsg(e))+'</p>'; }
};
window.showHisab = function(){
  const K="dipHisab"; const get=()=>{ try{return JSON.parse(localStorage.getItem(K)||"[]")}catch(_){return[]} }; const save=a=>{ try{localStorage.setItem(K,JSON.stringify(a))}catch(_){} };
  const p=$("#popup");
  const render=()=>{ const a=get(); let mila=0,baki=0; a.forEach(x=>{ const n=+x.amt||0; if(x.done) mila+=n; else baki+=n; });
    p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">💰 हिसाब</h3><button class="sec sm" id="hsX">बंद</button></div><div class="stat" style="margin:6px 0"><div><span class="muted">✅ मिला</span><b>₹${mila}</b></div><div style="border-color:#f08c00"><span class="muted">⏳ बाकी</span><b>₹${baki}</b></div></div><input id="hsName" placeholder="किसका / किस बात का" style="width:100%;padding:9px;margin:4px 0;border:1px solid #ccc;border-radius:8px"><div style="display:flex;gap:6px"><input id="hsAmt" type="number" placeholder="₹ रकम" style="flex:1;padding:9px;border:1px solid #ccc;border-radius:8px"><button class="ok sm" id="hsAdd" style="width:auto;padding:0 16px">➕ जोड़ें</button></div><div class="list" style="margin-top:8px">`+(a.length?a.map((x,i)=>`<div class="between" style="padding:7px 0;border-bottom:1px solid #eee"><span><b>₹${+x.amt||0}</b> <span class="muted">${esc(x.note||"")}</span><br><span class="muted" style="font-size:12px">${x.at?fmtD(x.at):""}</span></span><span style="display:flex;gap:5px"><button class="sec sm" data-hd="${i}">${x.done?"✅ मिला":"⏳ बाकी"}</button><button class="bad sm" data-hx="${i}">🗑️</button></span></div>`).join(""):'<p class="muted">अभी कोई हिसाब नहीं</p>')+`</div></div>`;
    $("#hsX").onclick=()=>p.classList.add("hidden");
    $("#hsAdd").onclick=()=>{ const amt=+($("#hsAmt").value||0); if(!amt){ toast("रकम डालिए"); return; } const a2=get(); a2.unshift({amt:amt,note:($("#hsName").value||"").trim(),done:false,at:Date.now()}); save(a2); render(); };
    p.querySelectorAll("[data-hd]").forEach(b=>b.onclick=()=>{ const a3=get(); a3[+b.dataset.hd].done=!a3[+b.dataset.hd].done; save(a3); render(); });
    p.querySelectorAll("[data-hx]").forEach(b=>b.onclick=()=>{ const a4=get(); a4.splice(+b.dataset.hx,1); save(a4); render(); });
  };
  render(); p.classList.remove("hidden");
};
window.showEnglish = function(){
  const W=[["नमस्ते","Hello","हैलो"],["धन्यवाद","Thank you","थैंक यू"],["हाँ","Yes","येस"],["नहीं","No","नो"],["कैसे हो","How are you","हाउ आर यू"],["मैं ठीक हूँ","I am fine","आई एम फ़ाइन"],["आपका नाम क्या है","What is your name","व्हाट इज़ योर नेम"],["कृपया","Please","प्लीज़"],["माफ़ कीजिए","Sorry","सॉरी"],["कितना","How much","हाउ मच"],["पानी","Water","वॉटर"],["खाना","Food","फ़ूड"],["समय","Time","टाइम"],["आज","Today","टुडे"],["कल","Tomorrow","टुमॉरो"],["पैसा","Money","मनी"],["काम","Work","वर्क"],["अच्छा","Good","गुड"],["बड़ा","Big","बिग"],["छोटा","Small","स्मॉल"],["यहाँ","Here","हियर"],["वहाँ","There","देयर"],["क्यों","Why","व्हाय"],["कब","When","व्हेन"],["कहाँ","Where","व्हेयर"],["कौन","Who","हू"],["मदद","Help","हेल्प"],["दोस्त","Friend","फ्रेंड"],["घर","Home","होम"],["फ़ोन","Phone","फ़ोन"],["समझ गया","Understood","अंडरस्टुड"],["मुझे चाहिए","I need","आई नीड"],["मैं आऊँगा","I will come","आई विल कम"],["बैठिए","Please sit","प्लीज़ सिट"],["चलो चलें","Let us go","लेट अस गो"],["एक मिनट","One minute","वन मिनट"],["बहुत अच्छा","Very good","वेरी गुड"],["मिलते हैं","See you","सी यू"],["तैयार","Ready","रेडी"],["हो गया","Done","डन"]]; const ls2=k=>{try{return +localStorage.getItem(k)||0}catch(_){return 0}};
  let off = ls2("dipEngOff");
  const p=$("#popup");
  const render=()=>{ const day=Math.floor(Date.now()/864e5); let start=((day*5)+off*5)%W.length; let five=[]; for(let i=0;i<5;i++) five.push(W[(start+i)%W.length]);
    p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📚 अंग्रेज़ी सीखो</h3><button class="sec sm" id="enX">बंद</button></div><p class="muted">आज के 5 — हिंदी → English (बोलने का तरीक़ा)</p><div class="list">`+five.map(w=>`<div style="padding:9px 0;border-bottom:1px solid #eee"><b>${esc(w[0])}</b> → <b style="color:#1c7ed6">${esc(w[1])}</b><br><span class="muted">बोलिए: ${esc(w[2])}</span></div>`).join("")+`</div><button class="sec sm" id="enMore" style="width:100%;margin-top:8px">🔄 और 5 शब्द</button></div>`;
    $("#enX").onclick=()=>p.classList.add("hidden");
    $("#enMore").onclick=()=>{ off++; try{localStorage.setItem("dipEngOff",off)}catch(_){} render(); };
  };
  render(); p.classList.remove("hidden");
};
window.showLesson = function(){
  const T=[["काम शुरू करो","बोलिए 'काम शुरू करो' — AI आज का सारा काम (follow-up, मैसेज, याद) निकाल देता है। हर काम पर ✅ Allow दबाइए।"],["सब संदेश","बोलिए 'सब संदेश' — लाभ मित्र, सारथी और नए लोग, सबके संदेश एक ही जगह, नया ऊपर।"],["रिपोर्ट","बोलिए 'रिपोर्ट' — तुरंत गिनती: कितने लाभ मित्र, कितने सारथी, नई माँगें, आज के संदेश।"],["काम हब","होम पर '🏭 काम हब' दबाइए — 3D, लिंक, सोशल, टूल, संदेश, सब एक जगह से।"],["मेरे लिंक","बोलिए 'मेरे लिंक' — वीडियो/API/सोशल लिंक सेव कीजिए, एक टैप में कॉपी।"],["सोशल हब","बोलिए 'सोशल हब' — YouTube, Facebook, Instagram, Telegram, WhatsApp एक जगह से खुलें।"],["फ़्री टूल","बोलिए 'फ़्री टूल' — CapCut, Canva, PixVerse, Photopea, Gemini — सब फ़्री, एक जगह।"],["सीखी बातें","बोलिए 'ज्ञान' — मार्केट/काम से जो सीखा वो जमा रहता है। किसी भी AI जवाब पर 💾 याद रखो दबाकर सेव कीजिए।"],["बैकअप","बोलिए 'बैकअप' — अपनी सारी चीज़ें एक फ़ाइल में बचाइए, फ़ोन बदले तो वापस लाइए।"],["टेस्ट लैब","बोलिए 'टेस्ट लैब' — AI से कोई टूल बनवाइए, चलाकर देखिए, सेव/डाउनलोड कीजिए। लाइव ऐप सुरक्षित।"],["हिसाब","बोलिए 'हिसाब' — किसके कितने पैसे आए/बाकी, जोड़ते जाइए, कोई लेनदेन न भूलें।"],["नए लोग","बोलिए 'नए लोग' — पिछले 2 दिन में कौन-कौन जुड़े, एक नज़र में।"],["सफ़ाई","बोलिए 'सफ़ाई' — लिंक/टूल/सीखी बातों की दोहरी चीज़ें एक टैप में हट जाएँ।"],["अंग्रेज़ी सीखो","बोलिए 'अंग्रेज़ी सीखो' — रोज़ 5 शब्द हिंदी से English, बोलने के तरीक़े के साथ।"],["ब्लूप्रिंट","बोलिए 'ब्लूप्रिंट' — पूरा सिस्टम एक पन्ने पर: क्या है, कौन सी फ़ाइल, टूटे तो कैसे ठीक करें।"]];
  let off = (function(){try{return +localStorage.getItem("dipLesOff")||0}catch(_){return 0}})();
  const p=$("#popup");
  const render=()=>{ const day=Math.floor(Date.now()/864e5); const t=T[((day+off)%T.length+T.length)%T.length];
    p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">📖 आज का सबक</h3><button class="sec sm" id="leX">बंद</button></div><div style="background:#f6f7fb;border-radius:10px;padding:14px;margin-top:6px"><div style="font-size:18px;font-weight:800;color:#4a2fb0">${esc(t[0])}</div><div style="margin-top:8px;font-size:15px">${esc(t[1])}</div></div><button class="sec sm" id="leMore" style="width:100%;margin-top:10px">🔄 अगला सबक</button></div>`;
    $("#leX").onclick=()=>p.classList.add("hidden");
    $("#leMore").onclick=()=>{ off++; try{localStorage.setItem("dipLesOff",off)}catch(_){} render(); };
  };
  render(); p.classList.remove("hidden");
};
window.showShubh = function(){
  const NM=["श्री दिव्य","जय लक्ष्मी","शुभ लाभ","दिव्य ज्योति","श्री वृद्धि","मंगल कार्य","शुभ दृष्टि","दिव्य सफलता","श्री गणेश कृपा","जय सिया राम"]; const CL=["नारंगी / लाल (रविवार)","सफ़ेद (सोमवार)","लाल (मंगलवार)","हरा (बुधवार)","पीला (गुरुवार)","सफ़ेद / गुलाबी (शुक्रवार)","नीला (शनिवार)"];
  let off=(function(){try{return +localStorage.getItem("dipShOff")||0}catch(_){return 0}})();
  const p=$("#popup");
  const render=()=>{ const d=new Date(); const col=CL[d.getDay()]; const dd=d.getDate(); let luck=dd; while(luck>9) luck=String(luck).split("").reduce((a,b)=>a+(+b),0);
    const day=Math.floor(Date.now()/864e5); let st=((day+off)*2)%NM.length; const picks=[NM[st%NM.length],NM[(st+1)%NM.length],NM[(st+2)%NM.length],NM[(st+3)%NM.length]];
    p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">🕉️ शुभ</h3><button class="sec sm" id="shX">बंद</button></div><div style="background:#fff7e6;border:1px solid #ffe0a3;border-radius:10px;padding:12px;margin:6px 0"><div>🎨 आज का शुभ रंग: <b>${esc(col)}</b></div><div style="margin-top:4px">🔢 आज का शुभ अंक: <b>${luck}</b></div></div><div style="font-weight:700;margin:8px 0 4px">चैनल/काम के लिए शुभ नाम:</div><div class="list">`+picks.map(n=>`<div style="padding:6px 0;border-bottom:1px solid #eee"><b>${esc(n)}</b></div>`).join("")+`</div><button class="sec sm" id="shMore" style="width:100%;margin-top:8px">🔄 और नाम</button></div>`;
    $("#shX").onclick=()=>p.classList.add("hidden");
    $("#shMore").onclick=()=>{ off++; try{localStorage.setItem("dipShOff",off)}catch(_){} render(); };
  };
  render(); p.classList.remove("hidden");
};
window.showNotes = function(){
  const p=$("#popup"); let v=""; try{v=localStorage.getItem("dipNotes")||""}catch(_){}
  p.innerHTML=`<div class="card"><div class="between"><h3 style="margin:0">📝 मेरे नोट</h3><button class="sec sm" id="ntX">बंद</button></div><p class="muted">कुछ भी लिखिए — अपने-आप सेव। (पूरा पासवर्ड यहाँ न लिखें)</p><textarea id="ntT" style="width:100%;height:260px;border:1px solid #ccc;border-radius:10px;padding:10px;font-size:15px">`+esc(v)+`</textarea><div class="muted" id="ntS" style="font-size:12px;margin-top:4px">सेव है ✅</div></div>`;
  p.classList.remove("hidden"); $("#ntX").onclick=()=>p.classList.add("hidden");
  const t=$("#ntT"); t.oninput=()=>{ try{ localStorage.setItem("dipNotes",t.value); $("#ntS").textContent="सेव है ✅"; }catch(_){ $("#ntS").textContent="सेव नहीं हुआ"; } };
};
window.showMyTools = function(){
  /* ⚙️ 25-12 इंजन चरण 2 (मालिक: "खुद कोड बदले — बैकअप + जाँच + वापसी"): बनाया टूल 📌 ऐप में लगाओ →
     पहले बंद डिब्बे में 2.5 सेकंड चलाकर जाँच (गलती हो तो नहीं लगेगा) · पुराना रूप बैकअप में (5 तक) · ↩️ एक टैप में वापसी · ✖ हटाओ.
     असली ऐप-फ़ाइलें नहीं छूता — टूल अलग बंद डिब्बे में चलता है, इसलिए ऐप कभी नहीं टूटता. फ़ाइल: owner.js (showMyTools, dipPins) */
  const J=(k)=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch(_){return[]}}, SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
  const a=J("dipTools"), pins=J("dipPins"), p=$("#popup"), B='class="sec sm" style="margin:2px"';
  const check=code=>new Promise(res=>{ const f=document.createElement("iframe"); f.setAttribute("sandbox","allow-scripts"); f.style.cssText="position:fixed;left:-9999px;width:300px;height:300px";
    let done=false; const fin=r=>{ if(done) return; done=true; window.removeEventListener("message",on); try{f.remove()}catch(_){} res(r); };
    const on=e=>{ if(e.source!==f.contentWindow||!e.data||!e.data.chk) return; fin(e.data.err?{ok:false,err:e.data.err}:{ok:true}); };
    window.addEventListener("message",on); setTimeout(()=>fin({ok:false,err:"जाँच का जवाब नहीं आया"}),6000);
    f.srcdoc="<script>window.onerror=function(m){parent.postMessage({chk:1,err:String(m)},'*')};setTimeout(function(){parent.postMessage({chk:1,ok:1},'*')},2500)<\/script>"+String(code||""); document.body.appendChild(f); });
  const run=(t,back)=>{ p.innerHTML=`<div class="card" style="max-height:92vh;overflow:auto"><div class="between"><h3 style="margin:0">${esc(t.name||"टूल")}</h3><button class="sec sm" id="mtB">◀ वापस</button></div><iframe id="mtF" sandbox="allow-scripts" style="width:100%;height:430px;border:1px solid #ccc;border-radius:10px;background:#fff"></iframe></div>`; const f=$("#mtF"); if(f) f.srcdoc=t.code||""; $("#mtB").onclick=()=>window.showMyTools(); };
  p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">🧰 मेरे बनाए टूल</h3><button class="sec sm" id="mtX">बंद</button></div>`
   +`<p class="muted">📌 ऐप में लगाने से पहले अपने-आप जाँच · पुराना रूप बैकअप · ↩️ एक टैप में वापसी (ऐप कभी नहीं टूटता)</p>`
   +(pins.length?`<b>📌 ऐप में लगे टूल</b>`+pins.map((t,i)=>`<div style="margin:6px 0;padding:8px;border:1px solid #cfe3cf;border-radius:10px;background:#f4fbf4"><b>${esc(t.name||"टूल")}</b> <span class="muted">· ${new Date(t.at||0).toLocaleString("hi-IN")}${(t.prev||[]).length?" · बैकअप "+t.prev.length:""}</span><div><button ${B} data-pr="${i}">▶️ चलाओ</button>${(t.prev||[]).length?`<button ${B} data-pb="${i}">↩️ पिछला वापस</button>`:""}<button ${B} data-px="${i}">✖ हटाओ</button></div></div>`).join(""):"")
   +`<b style="display:block;margin-top:8px">🧪 बनाए हुए (टेस्ट लैब से)</b>`
   +(a.length?a.map((t,i)=>`<div style="margin:6px 0;padding:8px;border:1px solid #ddd;border-radius:10px"><b>${esc(t.name||"टूल")}</b><div><button ${B} data-mt="${i}">▶️ चलाओ</button><button ${B} data-mp="${i}">📌 ऐप में लगाओ</button></div></div>`).join(""):'<p class="muted">अभी कोई टूल नहीं — 🧪 टेस्ट लैब में बनाकर 💾 सेव कीजिए, फिर यहाँ चलेंगे।</p>')+`</div>`;
  p.classList.remove("hidden"); $("#mtX").onclick=()=>p.classList.add("hidden");
  p.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>run(a[+b.dataset.mt]));
  p.querySelectorAll("[data-pr]").forEach(b=>b.onclick=()=>run(pins[+b.dataset.pr]));
  p.querySelectorAll("[data-mp]").forEach(b=>b.onclick=async()=>{ const t=a[+b.dataset.mp]; b.disabled=true; b.textContent="⏳ जाँच…";
    const r=await check(t.code); if(!r.ok){ b.disabled=false; b.textContent="📌 ऐप में लगाओ"; return alert("❌ नहीं लगाया — टूल में गलती: "+r.err+"\n(ऐप पहले जैसा है। टेस्ट लैब में 'ठीक करो' बोलें)"); }
    const ps=J("dipPins"), k=ps.findIndex(x=>x.name===t.name);
    if(k>=0){ const o=ps[k]; o.prev=[{code:o.code,at:o.at}].concat(o.prev||[]).slice(0,5); o.code=t.code; o.at=Date.now(); } else ps.unshift({name:t.name||"टूल",code:t.code,at:Date.now(),prev:[]});
    SV("dipPins",ps); try{toast("📌 जाँच ठीक — ऐप में लग गया"+(k>=0?" (पुराना बैकअप में)":""))}catch(_){} window.showMyTools(); });
  p.querySelectorAll("[data-pb]").forEach(b=>b.onclick=()=>{ const ps=J("dipPins"), o=ps[+b.dataset.pb]; if(!o||!(o.prev||[]).length) return; const pv=o.prev.shift(); o.code=pv.code; o.at=pv.at||Date.now(); SV("dipPins",ps); try{toast("↩️ पिछला रूप वापस")}catch(_){} window.showMyTools(); });
  p.querySelectorAll("[data-px]").forEach(b=>b.onclick=()=>{ if(!confirm("यह टूल ऐप से हटाएँ? (टेस्ट लैब में बना रहेगा)")) return; const ps=J("dipPins"); ps.splice(+b.dataset.px,1); SV("dipPins",ps); window.showMyTools(); });
};
window.cleanDupes = function(){
  let removed=0;
  const dedup=(key,keyOf)=>{ try{ const a=JSON.parse(localStorage.getItem(key)||"[]"); const seen={}; const b=a.filter(x=>{ const k=keyOf(x); if(seen[k]) return false; seen[k]=1; return true; }); removed+=a.length-b.length; localStorage.setItem(key,JSON.stringify(b)); }catch(_){} };
  dedup("dipLinks",x=>String(x.u||"").trim());
  dedup("dipTools",x=>String(x.name||"")+"|"+String(x.code||"").slice(0,200));
  dedup("dipGyan",x=>String(x.x||"").slice(0,200));
  try{ toast("🧹 सफ़ाई हो गई — "+removed+" दोहरी चीज़ें हटाईं"); }catch(_){ alert("🧹 "+removed+" दोहरी चीज़ें हटाईं"); }
};
window.showPages = function(){
  const B=location.pathname.replace(/[^/]*$/,"");
  const P=[{n:"🏠 होम",t:"go",v:"home"},{n:"👥 सारथी पैनल",t:"go",v:"workers"},{n:"🧳 लाभ मित्र पैनल",t:"go",v:"tour"},{n:"📢 कमांड",t:"go",v:"cmd"},{n:"📁 फ़ाइलें",t:"go",v:"files"},{n:"⚡ DIP बोर्ड",t:"go",v:"dip"},{n:"📨 सब संदेश",t:"fn",v:"msg"},{n:"🎓 ट्रेनिंग",t:"ext",v:"training/"},{n:"📚 सॉफ्टवेयर सीखो",t:"ext",v:"seekho/"},{n:"📋 सारे काम",t:"ext",v:"kaam/"},{n:"🧊 3D बनाओ",t:"ext",v:"3d/"}];
  const p=$("#popup"); p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📋 सारे पन्ने</h3><button class="sec sm" id="pgX">बंद</button></div><p class="muted">एक-एक खोलकर देखिए — हर पन्ना चालू है ✅</p><div class="list">`+P.map((x,i)=>`<div class="between" style="padding:8px 0;border-bottom:1px solid #e5e7eb"><b>${x.n}</b><button class="sec sm" data-pg="${i}">खोलो ▶</button></div>`).join("")+`</div></div>`; p.classList.remove("hidden");
  $("#pgX").onclick=()=>p.classList.add("hidden");
  p.querySelectorAll("[data-pg]").forEach(b=>b.onclick=()=>{ const x=P[+b.dataset.pg]; p.classList.add("hidden"); try{ if(x.t==="go") go(x.v); else if(x.t==="ext") window.open(B+x.v,"_blank"); else if(x.v==="msg"&&window.showAllMsgs) window.showAllMsgs(); }catch(_){} });
};
showQueue = async function showQueue(){
  const p=$("#popup"); const Q=qLoad();
  const live=Q.filter(x=>x.st==="wait"||x.st==="run"), old=Q.filter(x=>!(x.st==="wait"||x.st==="run")).slice(-15).reverse();
  p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📋 काम की कतार</h3><button class="sec sm" id="qX">बंद</button></div>
    <p class="muted">🎙️ बोलें: "कतार में जोड़ो: … फिर …", "कतार चलाओ", "2 नंबर पहले करो"। AI एक-एक करके करेगा और हर काम की रिपोर्ट यहाँ लिखेगा।</p>
    <div class="row" style="gap:6px;margin:6px 0"><input id="qIn" placeholder="नया काम लिखें, जैसे: Raj को काम दो" style="flex:1"><button class="ok sm" id="qAddB" style="width:auto">➕</button></div>
    <h3 style="margin:10px 0 4px">बाकी (${live.length})</h3>
    ${live.map((x,i)=>`<div style="border-bottom:1px solid #e5e7eb;padding:7px 0;display:flex;gap:8px;align-items:center"><b style="min-width:1.6em">${i+1}.</b><span style="flex:1">${QST[x.st][0]} ${esc(x.text)}<br><span class="muted">जोड़ा: ${esc(x.at)}</span></span>${i?`<button class="sec sm" data-qup="${x.id}" style="width:auto">⬆️ पहले</button>`:""}<button class="sec sm" data-qdel="${x.id}" style="width:auto">🗑️</button></div>`).join("")||"<p class='muted'>कोई बाकी काम नहीं</p>"}
    ${live.length?`<button class="ok" id="qRun" style="width:100%;margin-top:8px">▶️ कतार चलाओ (AI से)</button>`:""}
    <h3 style="margin:14px 0 4px">रिपोर्ट</h3>
    ${old.map(x=>`<div style="border-bottom:1px solid #e5e7eb;padding:6px 0"><b>${QST[x.st][0]} ${esc(x.text)}</b> <span class="muted">${esc(x.end||"")}</span>${x.res?`<br><span class="muted">👉 ${esc(String(x.res).slice(0,200))}</span>`:""}</div>`).join("")||"<p class='muted'>अभी कोई रिपोर्ट नहीं</p>"}
    ${old.length?`<button class="sec sm" id="qClr" style="margin-top:8px">🧹 पुरानी रिपोर्ट साफ़ करें</button>`:""}</div>`;
  p.classList.remove("hidden");
  $("#qX").onclick=()=>p.classList.add("hidden");
  $("#qAddB").onclick=()=>{ const t=$("#qIn").value.trim(); if(t.length<3) return toast("काम लिखें"); qAdd(qSplit(t)); showQueue(); };
  p.querySelectorAll("[data-qup]").forEach(b=>b.onclick=()=>{ const Q=qLoad(); const i=Q.findIndex(x=>String(x.id)===b.dataset.qup); if(i<0) return; const [it]=Q.splice(i,1); const j=Q.findIndex(x=>x.st==="wait"); Q.splice(j<0?Q.length:j,0,it); qSave(Q); showQueue(); });
  p.querySelectorAll("[data-qdel]").forEach(b=>b.onclick=()=>{ qSave(qLoad().filter(x=>String(x.id)!==b.dataset.qdel)); showQueue(); });
  const r=$("#qRun"); if(r) r.onclick=()=>{ p.classList.add("hidden"); const f=document.querySelector(".dva-fab"); if(f){ if(!document.querySelector(".dva")) f.click(); setTimeout(()=>{ const i=document.querySelector(".dva input"); if(i){ i.value="कतार चलाओ"; document.querySelector(".dva .go")?.click(); } },300); } };
  const c=$("#qClr"); if(c) c.onclick=()=>{ qSave(qLoad().filter(x=>x.st==="wait"||x.st==="run")); showQueue(); };
};
aiAction = async function aiAction(q){
  if(!canEdit) return null;
  // 🔗 लिंक जाँच (20-12) — सिर्फ़ मालिक: "लिंक जाँचो <लिंक/ID/नंबर>"
  { const LRX=/^\s*(?:लिंक|link|कनेक्टर)\s*(?:की\s*)?(?:जाँचो|जांचो|जाँच|जांच|चेक|check)(?:\s*(?:करो|करें|कीजिए))?\s*[:：\-–]?/i, qs=String(q||"").normalize("NFC");
    if(LRX.test(qs)){ if(!isOwner) return "🔒 लिंक जाँच सिर्फ़ मालिक के लिए है।"; const CA=window.ConnectorAudit; if(!CA) return "🔗 लिंक जाँच अभी लोड नहीं हुई — पेज दोबारा खोलें।";
      const items=CA.extractItems(qs.replace(LRX,"")); const R=CA.auditConnectorBatch(items);
      return { text: CA.toHindi(R), say: R.totalChecked ? `${R.totalChecked} में से ${R.totalChecked-R.brokenCount} सही, ${R.brokenCount} टूटे।` : "कोई लिंक नहीं मिला।" }; } }
  const t=" "+String(q).toLowerCase()+" ", has=re=>re.test(t), Q=qLoad();
  if(isOwner && has(/डिलीट|delete|हटाने\s*का|मिटाने\s*का/) && has(/बटन|ऑप्शन|option|button/) && has(/चालू|ऑन|on\b|दो|दिखा|बंद|ऑफ|off|हटा/)){
    const on=!has(/बंद|ऑफ|off\b|छुपा|हटाओ/); mcDelSet(on); return on?"🗑️ डिलीट बटन चालू — अब हर सारथी और लाभ मित्र पर 🗑️ हटाएँ दिखेगा।":"🗑️ डिलीट बटन बंद।"; }
  // ▶️ चलाओ
  if((has(/कतार|क्यू|queue|लाइन/) && has(/चलाओ|शुरू|चालू|करो|पूरा/) && !has(/जोड़|डाल/)) || has(/अगला काम|next task/)){
    const r=await qRunNext(); if(!r) return "📋 कतार में कोई बाकी काम नहीं। जोड़ने के लिए बोलें: \"कतार में जोड़ो: …\"";
    if(typeof r==="string") return r; return {...r, text:"▶️ कतार शुरू\n\n"+r.text}; }
  // 📋 दिखाओ
  if(has(/कतार|क्यू|queue/) && has(/दिखा|बता|सूची|लिस्ट|क्या है|देख|रिपोर्ट/) && !has(/जोड़|डाल/)){
    return { text: qText(Q), say: (()=>{ const n=Q.filter(x=>x.st==="wait"||x.st==="run").length; return n?`कतार में ${n} काम बाकी हैं।`:"कतार में कोई बाकी काम नहीं।"; })(), buttons:[{label:"📋 कतार खोलें", run: async()=>{ setTimeout(showQueue,200); return "📋 कतार खोल दी।"; }}, ...(Q.some(x=>x.st==="wait")?[{label:"▶️ कतार चलाओ", run: async()=>{ const r=await qRunNext(); return r||"कोई बाकी काम नहीं"; }}]:[])] }; }
  // ➕ जोड़ो
  if(has(/कतार|क्यू|queue|लिस्ट|लाइन|बाद में/) && has(/जोड़|डाल|रख|add|बाद में/)){
    const body=String(q).replace(/^\s*(?:इसे\s+|ये\s+|यह\s+)?(?:कतार|क्यू|queue|लिस्ट|लाइन)\s*(?:में)?\s*(?:जोड़ो|जोड़ें|जोड़ दो|डालो|डाल दो|रखो|add)?\s*[:：\-–]?\s*/i,"").replace(/\s*(?:को\s+)?(?:कतार|क्यू|लिस्ट|लाइन)\s*में\s*(?:जोड़ो|डालो|रखो|जोड़ दो)\s*$/i,"").replace(/^\s*बाद में\s*[:：\-–]?\s*/,"").trim();
    const items=qSplit(body); if(!items.length) return { text:"कौन सा काम कतार में जोड़ूँ? बोलिए।", next: async a=>{ const n=qAdd(qSplit(a)); return `➕ ${n} काम कतार में जोड़ा।\n\n`+qText(qLoad()); } };
    const n=qAdd(items); return { text:`➕ ${n} काम कतार में जोड़े।\n\n`+qText(qLoad()), say:`${n} काम कतार में जोड़े। चलाऊँ? हाँ बोलें।`, confirm:true, buttons:[{label:"▶️ हाँ, कतार चलाओ", run: async()=>{ const r=await qRunNext(); return r||"कोई बाकी काम नहीं"; }},{label:"⏸️ बाद में", run: async()=>"ठीक है, कतार में रखा है। जब चाहें बोलें: कतार चलाओ"}] }; }
  // ⬆️ पहले करो
  if(has(/पहले/) && has(/करो|कीजिए|करें|कर दो|रखो/) && Q.some(x=>x.st==="wait")){
    const W=Q.filter(x=>x.st==="wait"); const num=(String(q).match(/(\d+)/)||[])[1]; let it=null;
    if(num) it=W[+num-1];
    if(!it){ const ws=String(q).split(/\s+/).map(skel).filter(s=>s.length>=2); let best=0; W.forEach(x=>{ const xs=String(x.text).split(/\s+/).map(skel); const sc=ws.filter(w=>xs.some(n=>n===w||(w.length>=3&&n.startsWith(w)))).length; if(sc>best){ best=sc; it=x; } }); if(best<1) it=null; }
    if(it){ const i=Q.indexOf(it); Q.splice(i,1); const j=Q.findIndex(x=>x.st==="wait"); Q.splice(j<0?Q.length:j,0,it); qSave(Q);
      return { text:`⬆️ "${it.text}" सबसे ऊपर कर दिया।\n\n`+qText(qLoad()), say:"सबसे ऊपर कर दिया। अभी करूँ? हाँ बोलें।", confirm:true, buttons:[{label:"▶️ हाँ, अभी करो", run: async()=>{ const r=await qRunNext(); return r||"कोई बाकी काम नहीं"; }},{label:"⏸️ बाद में", run: async()=>"ठीक है।"}] }; }
    const body=String(q).replace(/(?:ये|यह|इसे)?\s*(?:काम)?\s*पहले\s*(?:करो|कीजिए|करें|कर दो)\s*[:：\-–]?\s*/,"").trim();
    if(body.length>2){ qAdd([body], true); const r=await qRunNext(); return r||"कोई बाकी काम नहीं"; }
  }
  return aiAction0(q);
};
aiAction0 = async function aiAction0(q){
  if(!canEdit) return null;
  const t = " " + String(q).toLowerCase() + " ";
  const has = re => re.test(t);
  const users = (await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.id!==OWNER_UID && u.role!=="admin");
  const pick = (fn, verb) => { const m = findUsers(q, users);
    if(m.length === 1) return fn(m[0]);
    const list = m.length ? m : users;
    return { text: m.length ? `${m.length} लोग मिले — किसका ${verb}?` : `किसका ${verb}? नाम पर दबाएँ (या नाम साफ़ बोलें)`, buttons: list.slice(0,8).map(u => ({ label: u.name, run: async () => fn(u) })) }; };
  const ownerOnly = () => isOwner ? null : "यह काम सिर्फ़ मुख्य एडमिन कर सकते हैं।";
  const yes = (text, run) => ({ text: text + "\n\n✅ हाँ दबाएँ या बोलें \"हाँ\"", say: text + "। करूँ? हाँ या नहीं बोलें।", confirm: true, buttons: [{ label: "✅ हाँ, करो", run }, { label: "❌ नहीं", run: async () => "ठीक है, नहीं किया।" }] });

  if(has(/सारे पन्ने|सब पन्ने|सब पेज|सारे पेज|पेज दिखाओ|कौन सा पेज|सब पन्ना|all page/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showPages&&window.showPages(); }catch(_){} },150); return "📋 सारे पन्ने खोल रहा हूँ — एक-एक टैप करके देख लीजिए, हर पन्ना चालू है।"; }
  if(has(/रिपोर्ट|report|कितने लोग|कितने सारथी|कितने लाभ|आज का हाल|गिनती|कुल लोग/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showReport&&window.showReport(); }catch(_){} },150); return "📊 आज का हाल गिन रहा हूँ — लाभ मित्र, सारथी, नई माँगें, आज के संदेश।"; }
  if(has(/कमांड लिस्ट|कौन सा कमांड|कौन से कमांड|क्या बोलूँ|क्या बोलू|क्या कहूँ|कमांड बताओ|कमांड सीख|कमांड गाइड/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showCmds&&window.showCmds(); }catch(_){} },150); return "📖 कमांड लिस्ट खोल रहा हूँ — कौन सा शब्द क्या करता है, सब एक जगह।"; }
  if(has(/मेरे लिंक|लिंक सेव|लिंक बॉक्स|लिंक रख|save link|लिंक वाला/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showLinks&&window.showLinks(); }catch(_){} },150); return "🔗 मेरे लिंक खोल रहा हूँ — वीडियो/API/सोशल लिंक रखिए, एक टैप में कॉपी।"; }
  if(has(/सोशल हब|सोशल साइट|सब सोशल|सोशल खोल|social hub|सोशल मीडिया/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showSocial&&window.showSocial(); }catch(_){} },150); return "🌐 सोशल हब खोल रहा हूँ — YouTube, Facebook, Instagram, Telegram, WhatsApp, सब एक जगह।"; }
  if(has(/टूल हब|फ़्री टूल|फ्री टूल|टूल्स|tool hub|सारे टूल/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showTools&&window.showTools(); }catch(_){} },150); return "🧰 फ़्री टूल हब खोल रहा हूँ — CapCut, Canva, PixVerse, Photopea, Gemini, सब फ़्री एक जगह।"; }
  if(has(/काम हब|मेन हब|सॉफ्टवेयर हब|सब एक जगह|main hub|बड़ा हब|हब खोल/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showHub&&window.showHub(); }catch(_){} },150); return "🏭 काम हब खोल रहा हूँ — 3D, लिंक, सोशल, टूल, सारथी, संदेश, सब एक जगह।"; }
  if(has(/स्वागत|स्वागत संदेश|welcome|नए को संदेश|नया जुड़/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showWelcome&&window.showWelcome(); }catch(_){} },150); return "🙏 स्वागत संदेश तैयार है — कॉपी करके नए जुड़ने वाले को भेज दीजिए।"; }
  if(has(/ज्ञान|सीखी बात|सीखी हुई|मेरी मेमोरी|क्या सीखा|knowledge/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showGyan&&window.showGyan(); }catch(_){} },150); return "🧠 सीखी बातें खोल रहा हूँ — मार्केट/काम से जो सीखा, सब जमा।"; }
  if(has(/बैकअप|backup|डेटा बचा|वापस लाओ|सब सेव कर/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showBackup&&window.showBackup(); }catch(_){} },150); return "💾 बैकअप खोल रहा हूँ — एक फ़ाइल में सब बचाइए, कभी भी वापस लाइए।"; }
  if(has(/ख़ुद सुधार|खुद सुधार|सुधार सुझाव|खुद ठीक|अपने आप ठीक|सेल्फ फिक्स|self fix/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.DipAgent&&window.DipAgent.selfFix&&window.DipAgent.selfFix(); }catch(_){} },150); return "🔧 ख़ुद सुधार — AI अभी सिस्टम के सुधार सुझा रहा है (अपने-आप लागू नहीं, आप देखकर तय करेंगे)।"; }
  if(has(/ब्लूप्रिंट|blueprint|नक्शा|ढाँचा|पूरा नक्शा/i)){ const B=location.pathname.replace(/[^/]*$/,""); try{ window.open(B+"blueprint/","_blank"); }catch(_){} return "📘 ताज़ा ब्लूप्रिंट खोल रहा हूँ — आज का पूरा सिस्टम एक पन्ने पर।"; }
  if(has(/टेस्ट लैब|सेल्फ कोड|सेल्फ-कोड|कोड लैब|खुद कोड बनाओ|code lab/i)){ if(!isOwner) return ownerOnly(); const B=location.pathname.replace(/[^/]*$/,""); try{ window.open(B+"test-lab/","_blank"); }catch(_){} return "🧪 सेल्फ-कोड टेस्ट लैब खोल रहा हूँ — यहाँ बच्चा (AI) ख़ुद कोड लिखकर चलाकर दिखाएगा, लाइव ऐप सुरक्षित।"; }
  if(has(/सफ़ाई|सफाई|डुप्लीकेट हटा|दोहरी हटा|दोहरा हटा|clean|डुप्लिकेट हटा/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.cleanDupes&&window.cleanDupes(); }catch(_){} },100); return "🧹 सफ़ाई चला रहा हूँ — लिंक, टूल और सीखी बातों की दोहरी चीज़ें हटा रहा हूँ।"; }
  if(has(/नए लोग|नया कौन|आज जुड़े|नई जॉइनिंग|कौन जुड़ा|नए सदस्य/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showNew&&window.showNew(); }catch(_){} },150); return "🆕 नए लोग देख रहा हूँ — पिछले 2 दिन में जो जुड़े।"; }
  if(has(/हिसाब|पेमेंट|लेनदेन|पैसे का हिसाब|कितने पैसे|payment/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showHisab&&window.showHisab(); }catch(_){} },150); return "💰 हिसाब खोल रहा हूँ — किसके कितने आए/बाकी, जोड़ते जाइए।"; }
  if(has(/अंग्रेज़ी|अंग्रेजी|इंग्लिश|english सीख|english sikh|इंग्लिश सीख/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showEnglish&&window.showEnglish(); }catch(_){} },150); return "📚 अंग्रेज़ी सीखो खोल रहा हूँ — आज के 5 शब्द, बोलने के तरीक़े के साथ।"; }
  if(has(/आज का सबक|सबक|रोज़ सीख|रोज सीख|टिप|lesson|एक सीख/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showLesson&&window.showLesson(); }catch(_){} },150); return "📖 आज का सबक खोल रहा हूँ — एक फ़ीचर आसान हिंदी में।"; }
  if(has(/शुभ नाम|शुभ रंग|मुहूर्त|शुभ अंक|शुभ/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showShubh&&window.showShubh(); }catch(_){} },150); return "🕉️ शुभ — आज का शुभ रंग, अंक और नाम सुझाव।"; }
  if(has(/मेरे नोट|नोटपैड|लिख लो|नोट खोल|मेरी डायरी/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showNotes&&window.showNotes(); }catch(_){} },150); return "📝 मेरे नोट खोल रहा हूँ — कुछ भी लिखिए, अपने-आप सेव।"; }
  if(has(/मेरे टूल|मेरी सॉफ्टवेयर|मेरे बनाए|my tools|अपने टूल/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showMyTools&&window.showMyTools(); }catch(_){} },150); return "🧰 मेरे बनाए टूल खोल रहा हूँ — यहीं ऐप में चलाइए।"; }
  // 📂 पेज खोलने के सीधे कमांड (बिना AI, तुरंत) — "X खोलो/दिखाओ/पेज"
  if(has(/खोल|दिखा|ओपन|open|जाओ|चलो|पेज/)){ const B=location.pathname.replace(/[^/]*$/,"");
    if(has(/सॉफ्टवेयर|software/)){ try{ go("home"); }catch(_){} setTimeout(()=>{ try{ window.open(B+"kaam/","_blank"); }catch(_){} },150); return "💻 सॉफ्टवेयर — होम पर ऊपर कार्ड है, और 'सारे काम' पन्ना भी खोल रहा हूँ।"; }
    if(has(/मास्टर|master/)){ try{ go("home"); }catch(_){} return "🏠 मास्टर कनेक्टर (होम) खोल दिया।"; }
    if(has(/सारथी|वर्कर|worker/)){ try{ go("workers"); }catch(_){} return "👥 सारथी पेज खोल दिया।"; }
    if(has(/लाभ\s*मित्र|कस्टमर|customer|ग्राहक/)){ try{ go("tour"); }catch(_){} return "🧳 लाभ मित्र पेज खोल दिया।"; }
    if(has(/कमांड|हुक्म/)){ try{ go("cmd"); }catch(_){} return "📢 कमांड पेज खोल दिया।"; }
    if(has(/फ़ाइल|फाइल|file/)){ try{ go("files"); }catch(_){} return "📁 फ़ाइलें खोल दीं।"; }
    if(has(/dip|डिप|बोर्ड/)){ try{ go("dip"); }catch(_){} return "⚡ DIP पेज खोल दिया।"; }
    if(has(/होम|home|मुख्य|पहला/)){ try{ go("home"); }catch(_){} return "🏠 होम खोल दिया।"; }
    if(has(/रिपोर्ट|report/)){ try{ go("home"); }catch(_){} return "📊 रिपोर्ट होम पर है — सारथी रिपोर्ट, ड्यूटी, कमाई सब वहीं दिख रही है।"; }
  }

  // ✈️ सर्वर ऑटो पोस्ट (चैनल सेट + चालू/बंद)
  if(has(/सर्वर\s*(ऑटो\s*)?पोस्ट|ऑटो\s*पोस्ट\s*चैनल/)){ if(!isOwner) return ownerOnly(); if(/बंद|रोको|off/i.test(t)){ setDoc(doc(db,"pLive","autopost"),{on:false},{merge:true}); return "⏹️ सर्वर ऑटो पोस्ट बंद।"; } const m=t.match(/@[A-Za-z][A-Za-z0-9_]{3,}/); if(!m) return "किस चैनल में पोस्ट हो? ऐसे बोलिए: सर्वर पोस्ट चैनल @mychannel"; setDoc(doc(db,"pLive","autopost"),{channel:m[0],on:true,by:me.uid,at:serverTimestamp()},{merge:true}); return "✅ चैनल "+m[0]+" सेट, सर्वर ऑटो पोस्ट चालू — अब रोज़ अपने-आप (24/7) पोस्ट जाएगी, ऐप बंद हो तब भी।\n⚠️ एक बार पक्का कर लें: उस बॉट को उस चैनल में Admin बनाया है? तभी पोस्ट जाएगी।"; }
  // 🎬 कॉमेडी
  if(has(/कॉमेडी|कोमेडी|हँसी|हंसी|स्किट|comedy|skit/)){ const B=location.pathname.replace(/[^/]*$/,""); setTimeout(()=>{ try{ window.open(B+"hansi/","_blank"); }catch(_){} },120); return "🎬 कॉमेडी स्किट का पन्ना खोल रहा हूँ — 4 दोस्तों के साथ शूट कीजिए। और चाहिए तो बोलिए, बना दूँगा।"; }
  // 📚 सीखो
  if(has(/3\s*d\b|3\s*डी|थ्री\s*डी|3d स्टूडियो/i)){ const B=location.pathname.replace(/[^/]*$/,""); try{ window.open(B+"3d/","_blank"); }catch(_){} return "🧊 3D स्टूडियो खोल दिया — नाम लिखिए, थीम चुनिए, फिर स्क्रीनशॉट या स्क्रीन-रिकॉर्ड करके पोस्ट कीजिए।"; }
  if(has(/सब संदेश|सारे संदेश|सब मैसेज|सब तरफ़? नज़र|सब तरफ नजर|all message|इनबॉक्स/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showAllMsgs&&window.showAllMsgs(); }catch(_){} },150); return "📨 सब जगह के संदेश एक पैनल में खोल रहा हूँ — लाभ मित्र, सारथी, नए लोग — सब एक साथ, नया ऊपर।"; }
  if(has(/सीखो|सीखना|सीखूँ|सीखूं|सीखें|सिखाओ|learn|कैसे बनता|सॉफ्टवेयर सीख/)){ const B=location.pathname.replace(/[^/]*$/,""); return { text:"📚 सीखने के दो पन्ने तैयार हैं — देखकर सीखिए, अपने लोगों को भी दिखाइए:", say:"सीखने के दो पन्ने खोल रहा हूँ।", buttons:[{label:"📚 सॉफ्टवेयर सीखो (आसान)", run:async()=>{ try{ window.open(B+"seekho/","_blank"); }catch(_){} return "📚 खोल दिया।"; }},{label:"📋 30% Partner के सारे काम", run:async()=>{ try{ window.open(B+"kaam/","_blank"); }catch(_){} return "📋 खोल दिया।"; }}] }; }
  // 🔊 आवाज़
  if(has(/काम शुरू|सारा काम|ऑटो चलाओ|सब काम करो|अपने आप काम|आज का काम करो/i)){ setTimeout(()=>{ try{ window.DipAgent && window.DipAgent.work(); }catch(_){} },150); return "▶️ आज का सारा काम निकाल रहा हूँ — follow-up, मैसेज और याद, एक-एक करके। हर काम पर ✅ Allow दबाइए, या ⚙️ में Auto-Allow चालू करके सब अपने-आप करवाइए।"; }
  if(has(/telegram जोड़|टेलीग्राम जोड़|मालिक जोड़|एडमिन जोड़|मुझे जोड़|अपना telegram|बोट से जोड़|मालिक और एडमिन/i)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ tgLink({id:OWNER_UID,name:"मालिक (आप)",mobile:""}); }catch(_){} },150); return "✈️ आपका Telegram जोड़ने का लिंक खोल रहा हूँ। उसे दबाइए → Telegram खुलेगा → नीचे START दबाइए → आप मालिक के रूप में जुड़ जाएँगे। फिर सारे वर्कर/कस्टमर मैसेज और रिपोर्ट यहीं आपके पास आएँगे।"; }
  if(has(/आवाज़|आवाज|awaz|voice|धीरे बोल|मर्द आवाज|औरत आवाज|महिला आवाज|पुरुष आवाज/)){ setTimeout(()=>{ try{ window.showVoice&&window.showVoice(); }catch(_){} },150); return "🔊 आवाज़ की सेटिंग खोल रहा हूँ — मर्द/औरत और रफ़्तार चुनिए, तुरंत सुनकर देखिए।"; }
  // 🧠 याददाश्त
  if(has(/याददाश्त|यादाश्त|yaad|याद रख|याद रखो|याद कर लो/)){ if(!isOwner) return ownerOnly(); setTimeout(()=>{ try{ window.showYaad&&window.showYaad(); }catch(_){} },200); return "🧠 याददाश्त खोल रहा हूँ — यहाँ आपकी दुनिया की ज़रूरी बातें रहती हैं, 30% Partner इन्हें याद रखकर जवाब देता है। जब चाहें बदल सकते हैं।"; }
  // 🩺 सिस्टम जाँच / गड़बड़ी / हाल
  if(has(/सिस्टम|गड़बड़|गडबड|समस्या|प्रॉब्लम|problem|दिक्कत|हाल|स्थिति|स्टेटस|status|सब ठीक|क्या चल/) && !has(/कैसे/)) return sysReport(await sysCheck());
  // 🌙 आज की रिपोर्ट
  if(has(/रिपोर्ट|report/) && has(/आज|रात|दिन|पूरी|daily/)) return await dayReport();
  // 📜 बदलाव / ↩️ वापस
  if(has(/वापस ले|undo|अनडू|गलती से/)){ if(!isOwner) return ownerOnly(); const L=(await auditList(24)).filter(a=>!a.undone);
    if(!L.length) return "पिछले 24 घंटे में वापस लेने लायक कोई बदलाव नहीं।";
    return { text:"कौन सा बदलाव वापस लूँ?", buttons: L.slice(0,8).map(a=>({ label:`${a.name}: ${a.act}`, run: async()=>undoAudit(a) })) }; }
  if(has(/बदलाव|बदला|हिस्ट्री|history|रिकॉर्ड|किसने/) && !has(/नंबर|शिफ्ट|नाम|कैसे/)){ const L=await auditList(24);
    return { text: L.length ? `📜 पिछले 24 घंटे के ${L.length} बदलाव:\n`+L.slice(0,10).map(a=>`• ${a.name}: ${a.act} — ${a.byName}${a.undone?" (↩️ वापस)":""}`).join("\n") : "📜 पिछले 24 घंटे में कोई बदलाव नहीं।", buttons:[{label:"📜 पूरा रिकॉर्ड / वापस लें", run: async()=>{ setTimeout(showAudit,200); return "📜 रिकॉर्ड खोल दिया।"; }}] }; }

  // 📇 किसी का पूरा डेटा (मोबाइल, WhatsApp, Gmail, Telegram…)
  if(has(/डेटा|डाटा|data|जानकारी|डिटेल|detail|नंबर|ईमेल|मेल|gmail|जीमेल|टेलीग्राम|telegram|व्हाट्सएप|व्हाट्सऐप|whatsapp|संपर्क|कॉन्टैक्ट|contact|पता/) && !has(/पासवर्ड|आदेश|कमांड|काम दो|मंज़ूरी|मंजूरी|अनुमति|शिफ्ट|बदल|कैसे|खाता बंद|खाता चालू/)){
    const all = await allPeople();
    if(has(/सब|सभी|all|लिस्ट|list/) && !findUsers(q, all).length){ setTimeout(()=>showPeople(""), 300); return `📇 सबका डेटा खोल रहा हूँ — ${all.length} लोग (सारथी + लाभ मित्र)। ऊपर नाम लिखकर खोजें, 📥 Excel से फ़ाइल।`; }
    const m = findUsers(q, all);
    const card = x => ({ text: pText(x), say: `${x.name} की जानकारी स्क्रीन पर है।`, buttons: pLinks(x).map(([l,h]) => ({ label: l, run: async () => { window.open(h, "_blank"); return pText(x); } })) });
    if(m.length === 1) return card(m[0]);
    if(m.length > 1) return { text: `${m.length} लोग मिले — किसका डेटा?`, buttons: m.slice(0,8).map(x => ({ label: `${x.name} (${x.kind.split(" ")[1]||""})`, run: async () => card(x) })) };
    setTimeout(()=>showPeople(""), 300); return "नाम नहीं मिला — 📇 सबका डेटा खोल दिया, ऊपर नाम या नंबर लिखकर खोजें।";
  }

  // ▶️ रुका/पेंडिंग काम पूरा करो — AI खुद आगे बढ़ाए
  if(has(/रुका|रुके|अधूर|पेंडिंग|बाकी काम|कंटिन्यू|continue|आगे बढ़/) && has(/पूरा|कर|कंटिन्यू|continue|बढ़|निपटा|दिला/))
    return yes("मैं ये करूँगा: (1) KYC पूरी वाली जॉइनिंग मंज़ूर (2) 2 घंटे से अधूरे आदेश वाले हर सारथी को 🔁 याद का आदेश (3) सारथी अर्ज़ियों की सूची खोलूँगा", async () => {
      const out = [];
      if(isOwner){ const before = users.filter(u=>u.status==="pending").length; await autoApprove(); const after = (await getDocs(collection(db,"users"))).docs.filter(d=>d.data().status==="pending").length; out.push(`✅ ${before-after} जॉइनिंग मंज़ूर${after?`, ${after} की KYC अधूरी — 🪪 देखें`:""}`); }
      const st = await stuckCmds(); let n = 0;
      for(const c of st) for(const name of c.left){ const u = users.find(x=>x.name===name); if(!u) continue;
        await addDoc(collection(db,"commands"),{text:`🔁 याद: ${c.text}\n(${c.hrs} घंटे से अधूरा — काम करके ✅ हो गया दबाएँ)`,to:u.id,toName:u.name,kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"🤖 AI",createdAt:serverTimestamp()}); n++; }
      out.push(n ? `🔁 ${n} सारथी को अधूरे आदेश की याद भेजी` : "✅ कोई आदेश 2 घंटे से अधूरा नहीं");
      let hs = []; try{ hs = (await getDocs(collection(db,"help"))).docs.map(d=>d.data()).filter(h=>!h.done); }catch(_){}
      if(hs.length){ out.push(`🆘 ${hs.length} अर्ज़ी बाकी — सूची खोल दी, WhatsApp बटन दबाएँ`); setTimeout(showHelpList, 1500); } else out.push("✅ कोई सारथी अर्ज़ी बाकी नहीं");
      return "रिपोर्ट:\n" + out.join("\n"); });

  // 🆘 अर्ज़ियाँ
  if(has(/अर्ज़ी|अर्जी|अर्ज़ियाँ|अर्जियां/)) { setTimeout(showHelpList, 300); return "🆘 सारथी अर्ज़ियाँ खोल रहा हूँ — पासवर्ड वाली पर 📲 WhatsApp, नंबर वाली पर 🔁 नया खाता दबाएँ।"; }

  // 🧑‍🔧 "Raj को काम दो / सौंपो" → AI पूछे कौन सा काम → आप बोलें → ✅ ओके → काम शुरू (वर्कर के फ़ोन में घंटी)
  if(has(/काम/) && has(/दो|दें|सौंप|असाइन|assign|देना/) && !has(/कैसे|क्या|कितन|बाकी|रुका|पूरा करो/)){
    const files = await getDocs(query(collection(db,"files"),orderBy("createdAt","desc"),limit(100))).then(s=>s.docs.map(d=>({id:d.id,...d.data()}))).catch(()=>[]);
    const give = u => ({ text: `${u?u.name:"सबको"} को कौन सा काम देना है? बोलिए या लिखिए (फ़ाइल का नाम बोलेंगे तो फ़ाइल भी साथ जाएगी)`, say: `${u?u.name:"सबको"} को कौन सा काम देना है? बोलिए।`,
      next: async task => { task = String(task).trim(); if(task.length < 3) return "काम साफ़ बोलिए — फिर से 'काम दो' बोलें।";
        const ts = String(task).split(/\s+/).map(skel).filter(x=>x.length>=3);
        const f = files.find(x => { const fs = String(x.title||"").split(/\s+/).map(skel); return ts.some(w => fs.some(n => n && (n===w || n.startsWith(w)))); });
        return yes(`${u?u.name:"सबको"} को काम: "${task}"${f?`\n📎 फ़ाइल साथ: ${f.title}`:""}\nभेजते ही सारथी के फ़ोन में घंटी बजेगी, 2 घंटे में पूरा न हुआ तो अपने-आप याद।`, async () => {
          await addDoc(collection(db,"commands"),{text:task,to:u?u.id:"all",toName:u?u.name:"सब",kind:f?"link":"msg",ref:f&&/^https?:/.test(f.url||"")?f.url:"",autoOpen:false,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()});
          return `✅ काम शुरू — ${u?u.name:"सबको"} को भेज दिया: "${task}"${f?` (📎 ${f.title})`:""}\nपूरा होते ही आपको घंटी + रिपोर्ट मिलेगी।`; }); } });
    if(has(/सब|सभी|all/)) return give(null);
    return pick(u => give(u), "काम");
  }

  // 📢 आदेश भेजो
  const cm = String(q).match(/(?:आदेश|कमांड|हुक्म|मैसेज)\s*(?:भेजो|दो|भेजें)?\s*[:：\-–]?\s*(?:कि\s+)?(.{3,})$/);
  if(cm && has(/आदेश|कमांड|हुक्म|मैसेज/)){
    const text = cm[1].trim(), before = String(q).slice(0, cm.index);
    const toAll = /सब|सभी|all/.test(before) || !findUsers(before, users).length;
    const send = async u => { await addDoc(collection(db,"commands"),{text,to:u?u.id:"all",toName:u?u.name:"सब",kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()}); return `✅ आदेश भेज दिया — ${u?u.name:"सबको"}: "${text}"\nपूरा होने पर घंटी बजेगी।`; };
    if(toAll) return yes(`सबको आदेश भेजूँ: "${text}"`, () => send(null));
    return pick(u => yes(`${u.name} को आदेश भेजूँ: "${text}"`, () => send(u)), "आदेश");
  }

  // ✅ मंज़ूरी
  if(has(/मंज़ूरी|मंजूरी|approve|जॉइनिंग/) && !has(/कैसे|क्या|कहाँ/)){
    const e = ownerOnly(); if(e) return e;
    const pend = users.filter(u=>u.status==="pending");
    if(!pend.length) return "✅ कोई मंज़ूरी बाकी नहीं।";
    const ok = async u => { await updUser(u.id,{active:true,status:"auto",autoAt:serverTimestamp()}); return `✅ ${u.name} को मंज़ूरी दे दी — अब लॉगिन कर सकता है। पासवर्ड भेजना हो तो बोलें "${u.name} का पासवर्ड भेजो"।`; };
    if(has(/सब|सभी|all/)) return yes(`${pend.length} लोगों को मंज़ूरी दूँ: ${pend.map(u=>u.name).join(", ")}`, async () => { for(const u of pend) await ok(u); return `✅ ${pend.length} को मंज़ूरी दे दी: ${pend.map(u=>u.name).join(", ")}`; });
    const m = findUsers(q, pend); if(m.length===1) return yes(`${m[0].name} को मंज़ूरी दूँ?`, () => ok(m[0]));
    return { text: "किसको मंज़ूरी दूँ?", buttons: pend.map(u => ({ label: u.name, run: async () => ok(u) })).concat([{ label: "✅ सबको", run: async () => { for(const u of pend) await ok(u); return `✅ ${pend.length} को मंज़ूरी दे दी`; } }]) };
  }

  // 👑 एडमिन अनुमति
  if(has(/अनुमति|परमिशन|permission|एडमिन बना/) && !has(/कैसे|क्या/)){
    const e = ownerOnly(); if(e) return e; const off = has(/हटा|वापस|बंद|ले लो/);
    return pick(u => yes(`${u.name} की एडमिन (पूरी) अनुमति ${off?"हटाऊँ":"दूँ — वह सब कुछ देख और बदल सकेगा"}?`, async () => {
      const d = off ? {canEdit:false} : {canEdit:true, active:true}; if(!off && u.status==="pending") d.status="auto";
      await updUser(u.id, d); return `✅ ${u.name} की एडमिन अनुमति ${off?"हटा दी":"दे दी"}।`; }), "अनुमति");
  }

  // 🔒 खाता बंद / चालू
  if(has(/खाता|अकाउंट|account|ब्लॉक/) && has(/बंद|ब्लॉक|चालू|खोल/) && !has(/कैसे|क्या/)){
    const e = ownerOnly(); if(e) return e; const on = has(/चालू|खोल/) && !has(/बंद|ब्लॉक/);
    return pick(u => yes(`${u.name} का खाता ${on?"चालू":"बंद"} करूँ?${on?"":" वह तुरंत लॉग आउट होगा।"}`, async () => {
      await updUser(u.id, on ? {active:true} : {active:false}); return `✅ ${u.name} का खाता ${on?"चालू":"बंद"} कर दिया।`; }), on?"खाता चालू":"खाता बंद");
  }

  // 🕘 शिफ्ट
  if(has(/शिफ्ट/) && has(/सुबह|शाम|morning|evening/) && !has(/कैसे|क्या/)){
    const e = ownerOnly(); if(e) return e; const sh = has(/शाम|evening/) ? "evening" : "morning";
    return pick(u => yes(`${u.name} की शिफ्ट ${shiftName(sh)} करूँ?`, async () => { await updUser(u.id,{shift:sh}); return `✅ ${u.name} की शिफ्ट ${shiftName(sh)} कर दी।`; }), "शिफ्ट");
  }

  // 🔁 नया पासवर्ड बनाओ (लॉगिन "गलत पासवर्ड" बताए तो)
  if(has(/पासवर्ड|password/) && has(/नया|बदल|रीसेट|reset|ठीक/) && !has(/कैसे|कहाँ/)){
    if(!isOwner) return ownerOnly();
    return pick(u => yes(`${u.name} का लॉगिन पासवर्ड बदलकर नया बनाऊँ? पुराना काम नहीं करेगा।`, async () => { const w=await pwReset(u); return `🔁 ${u.name} का नया पासवर्ड ~${w} मिनट में बन जाएगा।\nफिर बोलें: "${u.name} का पासवर्ड भेजो" → WhatsApp पर भेजें।`; }), "नया पासवर्ड");
  }

  // 🔑 पासवर्ड भेजो / बताओ
  if(has(/पासवर्ड|password/) && has(/भेज|सेंड|send|बता|दो|दिखा/) && !has(/कैसे|कहाँ|भूल/)){
    if(!isOwner) return ownerOnly();
    return pick(async u => { const pw = await findPw(u), mob = u.mobile || String(u.email).split("@")[0];
      if(!pw) return `${u.name} का पासवर्ड रिकॉर्ड में नहीं। बोलें "नया पासवर्ड कैसे बनाएँ" — मैं तरीका बताऊँगा।`;
      const send = has(/भेज|सेंड|send/);
      return { text: `${u.name}\nमोबाइल: ${mob}\nपासवर्ड: ${pw}`, say: `${u.name} का पासवर्ड स्क्रीन पर है।${send?" Telegram पर भेजने के लिए बटन दबाएँ।":""}`,
        buttons: [{ label: "✈️ Telegram पर नया पासवर्ड", run: async () => { const w = await pwReset(u); return `✈️ ${u.name} का नया पासवर्ड ~${w} मिनट में बनेगा और Telegram बॉट से उसी को जाएगा (Telegram से जुड़ा हो तो)। WhatsApp पर नहीं जाएगा।`; } },
                  { label: "📋 कॉपी", run: async () => { try{ await navigator.clipboard.writeText(pw); }catch(_){} return "📋 पासवर्ड कॉपी हो गया।"; } }] }; }, "पासवर्ड");
  }
  return null;
};
allPeople = async function allPeople(){
  const out = [];
  try{ const us = (await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.id!==OWNER_UID && u.role!=="admin");
    for(const u of us){ let k = {}; if(isOwner && u.invite) try{ k = (await getDoc(doc(db,"kyc",u.id))).data() || {}; }catch(_){}
      const mob = u.mobile || k.mobile || (String(u.email).endsWith("@"+MOB_DOMAIN) ? String(u.email).split("@")[0] : "");
      out.push({ kind:"👷 सारथी", name:u.name, mobile:mob, wa:mob, mail:k.mail || (String(u.email).includes("@") && !String(u.email).endsWith("@"+MOB_DOMAIN) ? u.email : ""), tg:k.tg||"",
        extra:[`${shiftName(u.shift)} शिफ्ट`, u.status==="pending"?"⏳ मंज़ूरी बाकी":u.active===false?"🔒 बंद":"✅ चालू", u.canEdit?"👑 एडमिन अनुमति":"", k.addr?`🏠 ${k.addr}`:"", k.dob?`🎂 ${k.dob}`:"", k.hours?`💼 ${k.hours} घंटे`:"", payText(u.pay)?`💰 ${payText(u.pay)}`:""].filter(Boolean).join(" · ") }); } }catch(_){}
  try{ (await getDocs(query(collection(db,"dipPlanReq"),limit(200)))).docs.forEach(d=>{ const v=d.data(); out.push({ kind:"⚡ DIP लाभ मित्र", name:v.name, mobile:v.mobile, wa:v.mobile, mail:"", tg:"", extra:`${d.id} · ${+v.plan||30} दिन प्लान की अर्ज़ी` }); }); }catch(_){}
  return out.filter(p=>p.name);
};
showPeople = async function showPeople(pre){
  const p=$("#popup"); p.innerHTML=`<div class="card">लोड हो रहा है…</div>`; p.classList.remove("hidden");
  const all = await allPeople();
  p.innerHTML=`<div class="card" style="max-height:88vh;overflow:auto"><div class="between"><h3 style="margin:0">📇 सबका डेटा (${all.length})</h3><button class="sec sm" id="ppX">बंद</button></div>
    <input id="ppQ" placeholder="नाम / नंबर / Gmail से खोजें" value="${esc(pre||"")}" style="margin:8px 0">
    <details id="ppMsgBox" style="margin:4px 0 8px"><summary style="cursor:pointer;font-weight:700">📢 सबको मैसेज भेजें</summary>
      <textarea id="ppMsg" rows="2" placeholder="मैसेज लिखें — जैसे: कल सुबह 9 बजे मीटिंग है" style="width:100%;margin-top:6px">${esc(pMsg)}</textarea>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
        <button class="ok sm" id="ppApp" style="width:auto">📲 ऐप में सब सारथी को (बिना टैप, घंटी के साथ)</button>
        <button class="sec sm" id="ppWaNext" style="width:auto">💬 WhatsApp पर एक-एक करके</button>
        <button class="sec sm" id="ppMail" style="width:auto">✉️ Gmail से सबको एक साथ</button></div>
      <p class="muted" style="margin:6px 0 0">WhatsApp और Telegram किसी ऐप को अपने-आप भेजने नहीं देते — खुलने पर वहाँ <b>भेजें ➤</b> दबाना पड़ता है। बिना टैप के: पहला बटन (ऐप में आदेश)।</p></details>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="sec sm" data-pk="">सब</button><button class="sec sm" data-pk="👷 सारथी">👷 सारथी</button><button class="sec sm" data-pk="⚡ DIP लाभ मित्र">⚡ DIP लाभ मित्र</button><button class="sec sm" id="ppCsv">📥 Excel</button></div>
    <div id="ppL"></div></div>`;
  let kind="";
  const draw=()=>{ const q=$("#ppQ").value.trim().toLowerCase(), qs=skel(q);
    const rows=all.filter(x=>(!kind||x.kind===kind) && (!q || [x.name,x.mobile,x.wa,x.mail,x.tg].join(" ").toLowerCase().includes(q) || (qs.length>=2 && String(x.name).split(/\s+/).map(skel).some(n=>n.startsWith(qs)))));
    $("#ppL").innerHTML = rows.map(x=>`<div style="border-bottom:1px solid #e5e7eb;padding:8px 0"><b>${esc(x.name)}</b> <span class="pill">${esc(x.kind)}</span><br>
      <span class="muted">📱 ${esc(x.mobile||"—")} · ✉️ ${esc(x.mail||"—")} · ✈️ ${esc(x.tg||"—")}${x.extra?`<br>${esc(x.extra)}`:""}</span>
      <div class="row" style="margin-top:4px;gap:6px;flex-wrap:wrap">${pLinks(x).map(([l,h])=>`<a class="sec sm" style="text-decoration:none;padding:4px 10px;border-radius:8px;white-space:nowrap" href="${esc(h)}" target="_blank" rel="noopener">${l}</a>`).join("")}</div></div>`).join("") || "<p class='muted'>कोई नहीं मिला</p>"; };
  $("#ppQ").oninput=draw; p.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{ kind=b.dataset.pk; draw(); });
  $("#ppMsg").oninput=e=>{ pMsg=e.target.value; draw(); };
  const vis=()=>{ const q=$("#ppQ").value.trim().toLowerCase(); return all.filter(x=>(!kind||x.kind===kind) && (!q || [x.name,x.mobile,x.mail].join(" ").toLowerCase().includes(q))); };
  $("#ppApp").onclick=async()=>{ const t=$("#ppMsg").value.trim(); if(t.length<2) return toast("पहले मैसेज लिखें");
    try{ await addDoc(collection(db,"commands"),{text:t,to:"all",toName:"सब",kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()}); toast("✅ सब सारथी के ऐप में भेज दिया — घंटी बजेगी, पढ़ा/पूरा 📢 कमांड में दिखेगा"); }catch(e){ toast(errMsg(e)); } };
  let waI=0; $("#ppWaNext").onclick=()=>{ const t=$("#ppMsg").value.trim(); if(t.length<2) return toast("पहले मैसेज लिखें"); pMsg=t;
    const L=vis().filter(x=>mobDigits(x.wa)||mobDigits(x.mobile)); if(!L.length) return toast("किसी का WhatsApp नंबर नहीं");
    if(waI>=L.length) waI=0; const x=L[waI++]; window.open("https://wa.me/91"+(mobDigits(x.wa)||mobDigits(x.mobile))+"?text="+encodeURIComponent(t),"_blank");
    $("#ppWaNext").textContent = waI<L.length ? `💬 अगला: ${L[waI].name} (${waI}/${L.length})` : `✅ सब ${L.length} हो गए — फिर से शुरू`; };
  $("#ppMail").onclick=()=>{ const t=$("#ppMsg").value.trim(); if(t.length<2) return toast("पहले मैसेज लिखें"); const M=[...new Set(vis().map(x=>x.mail).filter(Boolean))]; if(!M.length) return toast("किसी का Gmail नहीं");
    location.href="mailto:?bcc="+encodeURIComponent(M.join(","))+"&subject="+encodeURIComponent("DIP")+"&body="+encodeURIComponent(t); };
  $("#ppX").onclick=()=>p.classList.add("hidden");
  $("#ppCsv").onclick=()=>{ const c=v=>`"${String(v||"").replace(/"/g,'""')}"`; const csv="﻿प्रकार,नाम,मोबाइल,WhatsApp,Gmail,Telegram,जानकारी\n"+all.map(x=>[x.kind,x.name,x.mobile,x.wa,x.mail,x.tg,x.extra].map(c).join(",")).join("\n");
    const b64=btoa(unescape(encodeURIComponent(csv))); const name=`सबका-डेटा-${new Date().toISOString().slice(0,10)}.csv`;
    try{ if(window.MCNative&&MCNative.saveFile){ MCNative.saveFile(name,"text/csv",b64); return; } }catch(_){}
    const a=document.createElement("a"); a.href="data:text/csv;base64,"+b64; a.download=name; a.click(); };
  draw();
};
dayReport = async function dayReport(){
  const now=new Date(), day0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(), td=x=>(toD(x)?.getTime()||0)>=day0;
  const [ds,cs,as,us]=await Promise.all([getDocs(query(collection(db,"duty"),orderBy("start","desc"),limit(200))),getDocs(query(collection(db,"commands"),orderBy("createdAt","desc"),limit(60))),getDocs(query(collection(db,"acks"),orderBy("at","desc"),limit(1500))),getDocs(collection(db,"users"))]);
  const duty=ds.docs.map(d=>d.data()).filter(d=>td(d.start)), names=[...new Set(duty.map(d=>d.name))];
  const cmds=cs.docs.map(d=>({id:d.id,...d.data()})).filter(c=>td(c.createdAt)), acks=as.docs.map(d=>d.data());
  const doneN=cmds.filter(c=>acks.some(a=>a.cmd===c.id && a.status==="done")).length;
  const newJ=us.docs.map(d=>d.data()).filter(u=>td(u.createdAt)&&u.role!=="admin");
  let au=[]; try{ au=await auditList(24); }catch(_){}
  const L=[`🕘 आज ड्यूटी पर आए: ${names.length} — ${names.join(", ")||"कोई नहीं"}`, `📢 आज के आदेश: ${cmds.length}, जिनमें से ${doneN} पर किसी ने ✅ किया`, `👋 नई जॉइनिंग: ${newJ.length}${newJ.length?" — "+newJ.map(u=>u.name).join(", "):""}`, `📜 बदलाव: ${au.length}${au.length?" — "+au.slice(0,3).map(a=>`${a.name}: ${a.act}`).join("; "):""}`];
  const r = await sysCheck(); const bad=r.I.filter(x=>!x.info);
  return { text:"🌙 आज की रिपोर्ट\n"+L.join("\n")+"\n\n"+(bad.length?`⚠️ ध्यान दें:\n`+bad.map(x=>`${x.sev} ${x.text}`).join("\n"):"✅ कोई गड़बड़ी नहीं"), say:`आज की रिपोर्ट। ${names.length} सारथी ड्यूटी पर आए। ${cmds.length} आदेश, ${doneN} पूरे। ${newJ.length} नई जॉइनिंग। ${bad.length?bad.length+" बातें ध्यान देने की।":"कोई गड़बड़ी नहीं।"}`, buttons: sysReport(r).buttons };
};
/* 💬 लाभ मित्र से बात: संदेश + फ़ोटो + जवाब (जवाब उसके ऐप के "💬 बात करें" में) */
async function baatKaro(uid,name){
  const p=$("#popup"); p.classList.remove("hidden"); p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><div class="between"><h3 style="margin:0">💬 ${esc(name)}</h3><button class="sec sm" id="bkX">बंद</button></div><p class="muted" id="bkI" style="margin:4px 0"></p><div id="bkL" class="list">लोड हो रहा है…</div><div id="bkF"></div><button class="sec" id="bkP" style="width:100%;margin-top:8px">📸 भेजी हुई फ़ोटो देखें</button><textarea id="bkT" rows="3" maxlength="500" style="width:100%;margin-top:8px" placeholder="जवाब लिखें"></textarea><button class="ok" id="bkG" style="width:100%;margin-top:6px">📨 जवाब भेजें</button></div>`;
  getDoc(doc(db,"tCustomers",uid)).then(d=>{ const c={id:uid,...(d.data()||{})}; const e=$("#bkI"); if(e) e.textContent="🆔 "+idOf(c)+(c.mobile?" · 📞 "+c.mobile:""); }).catch(()=>{});
  const un=onSnapshot(query(collection(db,"tMsgs"),where("uid","==",uid),limit(200)),s=>{ const el=$("#bkL"); if(!el) return un(); const R=s.docs.map(d=>d.data()).sort((a,b)=>(toD(a.at)||new Date())-(toD(b.at)||new Date())).slice(-25); el.innerHTML=R.map(m=>`<div style="background:${m.from==="c"?"#fff4e6":"#ebfbee"};border-radius:10px;padding:7px 9px;color:#111">${esc(m.text)}<div class="muted" style="font-size:12px">${m.from==="c"?esc(name):m.from==="w"?"🤝 "+esc(m.wname||"सारथी"):"आप"} · ${fmtD(m.at)}</div></div>`).join("")||"अभी कोई बात नहीं"; },e=>{ const el=$("#bkL"); if(el) el.textContent=errMsg(e); });
  $("#bkX").onclick=()=>{ try{ un(); }catch(_){} p.classList.add("hidden"); };
  $("#bkP").onclick=async()=>{ const el=$("#bkF"); el.textContent="फ़ोटो आ रही हैं…"; try{ const D=(await getDocs(query(collection(db,"tDocs"),where("uid","==",uid),limit(12)))).docs.map(d=>d.data()).sort((a,b)=>(toD(b.at)||0)-(toD(a.at)||0)); el.innerHTML=D.map(x=>`<p class="muted" style="margin:8px 0 2px">${esc(x.name||"फ़ोटो")} · ${fmtD(x.at)}</p>${safeImg(x.img)?`<img src="${safeImg(x.img)}" alt="" style="max-width:100%;border-radius:10px">`:""}`).join("")||`<p class="muted">कोई फ़ोटो नहीं</p>`; }catch(e){ el.textContent=errMsg(e); } };
  $("#bkG").onclick=async()=>{ const t=$("#bkT").value.trim(), b=$("#bkG"); if(!t) return toast("जवाब लिखें"); b.disabled=true; try{ await addDoc(collection(db,"tMsgs"),{uid,from:"a",text:t.slice(0,500),at:serverTimestamp()}); $("#bkT").value=""; toast("✅ जवाब चला गया"); }catch(e){ toast(errMsg(e)); } b.disabled=false; };
}
/* 🆘 सारथी का रुका काम: स्क्रीनशॉट + जवाब (उसकी सूची में और ऊपर लाल पट्टी में) */
function madadJawab(id,m){
  const p=$("#popup"); p.classList.remove("hidden"); p.innerHTML=`<div class="card" style="max-height:90vh;overflow:auto"><h3 style="margin:0">🆘 ${esc(m.name||"सारथी")}</h3><p style="white-space:pre-wrap">${esc(String(m.q||"").replace(/^🆘\s*/,""))}</p>${safeImg(m.scr)?`<img src="${safeImg(m.scr)}" alt="भेजा हुआ स्क्रीनशॉट" style="max-width:100%;border-radius:10px">`:""}<textarea id="mjT" rows="3" maxlength="500" style="width:100%;margin-top:8px" placeholder="जवाब लिखें"></textarea><button class="ok" id="mjG" style="width:100%;margin-top:6px">📨 जवाब भेजें</button><button class="sec" id="mjX" style="width:100%;margin-top:6px">बंद</button></div>`;
  $("#mjX").onclick=()=>p.classList.add("hidden");
  $("#mjG").onclick=async()=>{ const t=$("#mjT").value.trim(), b=$("#mjG"); if(!t) return toast("जवाब लिखें"); b.disabled=true; try{ await addDoc(collection(db,"commands"),{text:t,to:m.uid,toName:m.name||"",kind:"msg",ref:"",autoOpen:false,by:me.uid,byName:"30% Partner",createdAt:serverTimestamp()}); await updateDoc(doc(db,"aiQ",id),{a:t,aAt:serverTimestamp()}); p.classList.add("hidden"); toast("✅ जवाब पहुँच गया"); }catch(e){ toast(errMsg(e)); b.disabled=false; } };
}
