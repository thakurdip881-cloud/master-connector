/* 🔌 कनेक्टर हब (बॉस 2-12) — सारे AI/कनेक्टर एक साझा सिस्टम से जुड़े
   इसी 30% Partner ऐप में (वही com.dip.partner, नया ऐप/APK पहचान नहीं). पुराना कोई काम हटाया/बदला नहीं —
   यह फ़ाइल पुराने काम के ऊपर सिर्फ़ "देखती, बाँटती और जोड़ती" है:
   1) 📚 क्षमता सूची — हर कनेक्टर क्या कर सकता है
   2) 🧭 हुक्म किस कनेक्टर का है — अपने-आप पहचान (बाँटना)
   3) 📋 साझा टास्क रजिस्टर: मिला → सौंपा → चल रहा → पूरा / रुका (+ कारण)
   4) 🔁 साझा जानकारी (DipHub): एक कनेक्टर का नतीजा दूसरे तक (जैसे Claude को हुक्म के साथ हाल का काम)
   5) 🩺 हर कनेक्टर की सेहत जाँच + 📡 जुड़ाव टूटने (नेट/सर्वर) की रिपोर्ट
   6) 🎤 आवाज़: सबसे सही सुना हुआ शब्द चुनना, 🔊 बोलने की रफ़्तार (धीमा/सामान्य/तेज़)
   7) 📊 लाइव डैशबोर्ड
   कम डेटा: अपने-आप जाँच दिन में 1 बार; बाकी सब फ़ोन के अंदर. कुछ भी लगाना/भेजना = पहले ✅ Allow.
   चाबी/Token कभी न दिखते, न बदलते, न किसी रिपोर्ट में जाते.
   बोलें: "डैशबोर्ड" / "कनेक्टर जाँचो" / "कनेक्टर रिपोर्ट" / "कनेक्टर टेस्ट" */
(function(){
  if (window.DipHub) return;
  const fn = n => { try { return typeof eval(n) === "function"; } catch(e) { return false; } };
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const tm = t => new Date(t).toLocaleTimeString("hi-IN", {hour: "2-digit", minute: "2-digit"});
  const pv = p => { try { return (A && A.pkgVer && A.pkgVer(p)) || ""; } catch(e) { return ""; } };
  const SECRET = /(\b\d{6,12}:[0-9A-Za-z_\-]{30,}|AIza[0-9A-Za-z_\-]{20,}|gh[pousr]_[0-9A-Za-z]{20,}|github_pat_[0-9A-Za-z_]{20,})/g;
  const noSecret = t => String(t || "").replace(SECRET, "[छिपाया]");
  const FAIL = /(रुका|नहीं हो पाया|नहीं गया|नहीं मिला|नहीं मिली|टूट|गलती|खराब|⚠️|❌|fail|error)/i;

  // ===== 🔁 साझा संदेश-व्यवस्था (हर कनेक्टर/पेज इसी से बात करे) =====
  const subs = {};
  const bus = {
    on(type, f){ (subs[type] = subs[type] || []).push(f); return () => { subs[type] = subs[type].filter(x => x !== f); }; },
    emit(type, data){ (subs[type] || []).concat(subs["*"] || []).forEach(f => { try { f(data, type); } catch(e) {} }); }
  };

  // ===== 📚 क्षमता सूची (हर कनेक्टर क्या कर सकता है) — क्रम = पहचान की प्राथमिकता =====
  const CAP = [
    {k: "gemini_media", w: "gemini", i: "🖼️", n: "स्क्रीनशॉट/वीडियो पढ़ना (Gemini)", can: ["स्क्रीनशॉट/फ़ोटो पूरा पढ़कर रिपोर्ट", "वीडियो देखकर रिपोर्ट (कौन सा ऐप/टूल/कोड)", "रिपोर्ट प्रोजेक्ट + GitHub में सेव", "रिपोर्ट से Claude को काम"], rx: /स्क्रीन\s*शॉट|स्क्रीनशॉट|फ़ोटो|फोटो|वीडियो|screenshot|photo|video|image/i},
    {k: "ocr", w: "ocr", i: "🔤", n: "बिना नेट पढ़ना (Google ML Kit)", can: ["फ़ोटो/स्क्रीनशॉट का हिंदी+English text फ़ोन में ही", "नेट बंद हो तो अपने-आप", "बोलें: बिना नेट पढ़ो"], rx: /(बिना\s*नेट\s*पढ़|text\s*निकालो|टेक्स्ट\s*निकालो)/i},
    {k: "masterconnector", w: "masterconnector", i: "👷", n: "मास्टर कनेक्टर (Firebase)", can: ["कौन ड्यूटी पर/दूर/नहीं आया", "नई जॉइनिंग, मंज़ूरी", "सबको/एक वर्कर को आदेश", "ग्राहक/वर्कर सूची, follow-up"], rx: /मास्टर|वर्कर|ड्यूटी|जॉइनिंग|आदेश|ग्राहक|कस्टमर|worker|duty|customer|master/i},
    {k: "claude", w: "claude", i: "🧡", n: "Claude (ऐप बनाना/ठीक करना)", can: ["ऐप में नया बटन/पेज/फ़ीचर", "कमियाँ ठीक करना (कंटिन्यू)", "नया APK अपडेट (वही ऐप)", "हर कदम की रिपोर्ट"], rx: /claude|क्लॉड|क्लाउड|कंटिन्यू|continue|ऐप\s*(में|को|बनाओ|ठीक)|बटन|पेज\s*(बनाओ|जोड़ो)|फ़ीचर|feature|apk|एपीके|कोड(?:\s|$)|code/i},
    {k: "remote", w: "remote", i: "🖥️", n: "रिमोट मदद (सामने वाले की हाँ से)", can: ["मदद का लिंक WhatsApp/Telegram से (Allow से)", "RustDesk/AnyDesk/TeamViewer से उसकी स्क्रीन देखना-चलाना", "फ़ाइल नाम से Google/Drive खोज", "🔴 बंद + हर सत्र का रिकॉर्ड"], rx: /रिमोट|remote|(फ़ोन|फोन)\s*(कंट्रोल|नियंत्रण)/i},
    {k: "income", w: "income", i: "💰", n: "कमाई मैनेजर", can: ["रोज़ की कमाई का हिसाब + कौन सा काम ज़्यादा कमा रहा", "YouTube/Facebook/Telegram पोस्ट Gemini से", "Telegram चैनल में बॉट से पोस्ट (Allow से)", "रेफ़रल/एफ़िलिएट लिंक, अपना सामान + UPI लिंक", "Telegram बॉट के मैसेज पढ़ना"], rx: /कमाई|इनकम|income|(पोस्ट|वीडियो|कंटेंट)\s*(बनाओ|तैयार)|एफ़िलिएट|एफिलिएट|affiliate|रेफ़रल\s*लिंक|सामान\s*बेचो|(टेलीग्राम|telegram)\s*(के\s*)?(मैसेज|संदेश)\s*(पढ़ो|लाओ)/i},
    {k: "files", w: "files", i: "🗂️", n: "सब एक जगह (फ़ाइल खोज, स्टोरेज, ऐप रिकॉर्ड, सुरक्षा)", can: ["फ़ोन की सारी फ़ाइलें नाम/तरह से खोजना, तारीखवार", "Google Drive में खोज", "स्टोरेज सीमा + सूचना", "ऐप का तारीखवार इंस्टॉल/अपडेट रिकॉर्ड", "अनुमतियाँ + बैकअप"], rx: /(फ़ाइल|फाइल|फ़ोटो|फोटो|पीडीएफ)\s*(खोजो|ढूँढो|ढूंढो)|सब\s*एक\s*जगह|स्टोरेज|storage|ऐप\s*(का\s*)?(रिकॉर्ड|हिसाब)|सुरक्षा|अनुमति|सोशल\s*खाते/i},
    {k: "safai", w: "safai", i: "🧹", n: "सफ़ाई / डुप्लीकेट फ़ाइल", can: ["डबल फ़ाइल ढूँढना", "पुराने APK हटाना (आपकी हाँ पर)"], rx: /सफ़ाई|सफाई|डुप्लीकेट|डबल\s*फ़ाइल|duplicate|junk/i},
    {k: "alarm", w: "alarm", i: "⏰", n: "अलार्म / याद दिलाना", can: ["अलार्म, टाइमर", "रोज़ की याद"], rx: /अलार्म|टाइमर|याद\s*दिला|alarm|timer|remind/i},
    {k: "phone", w: "phone", i: "📞", n: "फ़ोन कॉल", can: ["नंबर पर कॉल खोलना"], rx: /कॉल\s*(करो|लगाओ)|फ़ोन\s*(करो|लगाओ)|call/i},
    {k: "whatsapp", w: "whatsapp", i: "🟢", n: "WhatsApp", can: ["मैसेज तैयार करके खोलना (भेजें आप दबाएँ)", "लिंक भेजना"], rx: /व्हाट्स|वॉट्स|whatsapp/i},
    {k: "telegram", w: "telegram", i: "✈️", n: "Telegram", can: ["मैसेज/ID पर खोलना", "बॉट"], rx: /टेलीग्राम|telegram/i},
    {k: "facebook", w: "facebook", i: "📘", n: "Facebook", can: ["पोस्ट तैयार करके खोलना"], rx: /फ़ेसबुक|फेसबुक|facebook/i},
    {k: "github", w: "github", i: "🐙", n: "GitHub", can: ["रिपो खोलना", "बिल्ड (APK) देखना"], rx: /गिटहब|github/i},
    {k: "chrome", w: "chrome", i: "🌐", n: "Chrome", can: ["वेबसाइट/खोज खोलना"], rx: /क्रोम|chrome|वेबसाइट|website/i},
    {k: "chatgpt", w: "chatgpt", i: "💬", n: "ChatGPT", can: ["सवाल कॉपी करके ChatGPT खोलना"], rx: /चैट\s*जी\s*पी\s*टी|चैटजीपीटी|chat\s*gpt/i},
    {k: "automate", w: "automate", i: "🤝", n: "Automate (स्क्रीन वाला काम)", can: ["स्क्रीन पर लिखना/बटन दबाना"], rx: /automate|ऑटोमेट/i},
    {k: "handsfree", w: "partner", i: "🙌", n: "हाथ-मुक्त (लगातार आवाज़)", can: ["बोलो → काम → जवाब बोलकर → फिर सुनना", "बोलें: हाथ-मुक्त चालू / बस"], rx: /हाथ\s*-?\s*मुक्त/i},
    {k: "backup", w: "backup", i: "🗄️", n: "बैकअप", can: ["फ़ोन में बैकअप", "ऑनलाइन बैकअप"], rx: /बैकअप|backup/i},
    {k: "book", w: "book", i: "📇", n: "नंबर डायरी", can: ["नंबर सेव/ढूँढना"], rx: /नंबर\s*(डायरी|सेव)|डायरी/i},
    {k: "gemini", w: "gemini", i: "✨", n: "Gemini (बात और जवाब)", can: ["कोई भी सवाल/लिखना", "मैसेज/पोस्ट लिखना", "हिसाब, सलाह", "बाकी सब हुक्म"], rx: /.*/}
  ];
  const capOf = k => CAP.find(c => c.k === k) || CAP.find(c => c.w === k) || {k, w: k, i: "⚙️", n: (typeof WK !== "undefined" && WK[k] ? WK[k][1] : k), can: []};
  function route(t){ t = String(t || ""); const c = CAP.find(c => c.rx.test(t)) || CAP[CAP.length - 1]; return c.k; }

  // ===== 📋 साझा टास्क रजिस्टर =====
  let T = J("hub_tasks", []); if (!Array.isArray(T)) T = [];
  let cur = null;
  const ST = {received: ["📥", "मिला"], assigned: ["🧭", "सौंपा"], progress: ["⚙️", "चल रहा"], done: ["✅", "पूरा"], failed: ["❌", "रुका"]};
  const saveT = () => put("hub_tasks", JSON.stringify(T.slice(0, 60)));
  function newTask(text, media){
    const k = media ? "gemini_media" : route(text);
    const t = {id: "T" + Date.now().toString(36).slice(-5), text: noSecret(String(text || (media ? "फ़ाइल पढ़ो" : ""))).slice(0, 160), at: Date.now(), st: "received", pred: k, by: [], steps: [], err: ""};
    T.unshift(t); cur = t; saveT(); bus.emit("task:new", t);
    t.st = "assigned"; t.steps.push({t: Date.now(), m: "सौंपा → " + capOf(k).n}); saveT(); bus.emit("task:assign", t);
    if (open_) draw(); return t;
  }
  function step(k, st, live){
    if (!cur || (k === "backup" && cur.pred !== "backup")) { bus.emit("bg", {k, st}); return; }
    const w = (k === "partner" || (k === "backup" && cur.pred !== "backup")) ? null : k; if (w && !cur.by.includes(w)) cur.by.push(w);   // बैकअप पीछे अपने-आप चलता है — उसे इस काम का ज़िम्मेदार न गिनें
    cur.last = Date.now(); if (live) cur.live = Date.now();
    if (cur.st === "assigned") cur.st = "progress";
    const L = cur.steps[cur.steps.length - 1]; if (!(L && L.m === st)) cur.steps.push({t: Date.now(), k, m: noSecret(String(st)).slice(0, 120)});
    if (cur.steps.length > 12) cur.steps.splice(1, cur.steps.length - 12);
    if (!live && FAIL.test(st) && !/✅/.test(st)) cur.err = cur.err || noSecret(String(st)).slice(0, 160);
    bus.emit("task:step", {task: cur, k, st}); if (open_) draw();
  }
  function lastAnswer(since){
    const ms = [...document.querySelectorAll("#chat .m")].filter(e => !e.classList.contains("u") && !e.classList.contains("dots"));
    const e = ms.pop(); return e ? noSecret((e.innerText || "").trim()).slice(0, 300) : "";
  }
  function finish(){
    const t = cur; if (!t) return; cur = null;
    t.end = Date.now(); t.st = t.err ? "failed" : "done";
    if (!t.by.length) t.by.push(capOf(t.pred).w);
    t.result = lastAnswer(t.at); saveT();
    const ctx = J("hub_ctx", []); ctx.unshift({at: t.end, k: t.by[0], text: t.text, ok: !t.err, result: t.err || t.result}); put("hub_ctx", JSON.stringify(ctx.slice(0, 20)));
    bus.emit(t.err ? "task:fail" : "task:done", t); bus.emit("result", {k: t.by[0], task: t});
    // मालिक को साफ़ सूचना — एक बार
    if (t.test) {}
    else if (t.err) { try { toast("❌ काम रुका: " + t.err.slice(0, 60)); } catch(e) {} }
    else if (t.end - t.at > 15000) { try { toast("✅ काम पूरा (" + capOf(t.by[0]).n + ")"); } catch(e) {} }
    if (open_) draw();
  }
  setInterval(() => {   // काम पूरा हुआ? (फ़ोन के अंदर, नेट नहीं)
    if (!cur) return; const now = Date.now(), b = (typeof busy !== "undefined" && busy);
    const quiet = now - (cur.live || cur.at) > 4000 && now - (cur.last || cur.at) > 2500;
    if (!b && quiet && now - cur.at > 3000) finish();
    else if (now - cur.at > 180000) { cur.err = cur.err || "3 मिनट में जवाब नहीं आया (नेट धीमा/सर्वर रुका)"; finish(); }
  }, 1500);


  // ===== 🧩 बड़ा हुक्म → छोटे कदम =====
  // "फिर / उसके बाद / then" = पिछले पर निर्भर (पिछला रुका तो यह नहीं चलेगा); "1. 2. 3." सूची = अलग-अलग (एक रुके तो बाकी चलें)
  // बिना Gemini के (फ़्री, नेट नहीं) — सिर्फ़ साफ़ अलग करने वाले शब्दों पर, ताकि मैसेज का text न टूटे
  function split(text){
    const t = String(text || "").trim(); if (t.length < 8) return null;
    const lines = t.split(/\n+/).map(x => x.trim()).filter(Boolean);
    if (lines.length >= 2 && lines.every(x => /^(\d+[.)]|[-•])\s*\S/.test(x))) return lines.map(x => ({text: x.replace(/^(\d+[.)]|[-•])\s*/, ""), dep: false}));
    if (/[:："“”'"]/.test(t)) return null;   // मैसेज/text वाला हुक्म — कभी न तोड़ें
    const parts = t.split(/\s*(?:[,।]?\s*(?:और\s+)?फिर\s+|[,।]?\s*उसके\s+बाद\s+|[,.]?\s*and\s+then\s+|[,.]?\s*then\s+)/i).map(x => x.trim()).filter(Boolean);
    if (parts.length >= 2 && parts.every(x => x.split(/\s+/).length >= 2)) return parts.map((x, i) => ({text: x, dep: i > 0}));
    return null;
  }
  let PQ = null;   // चल रही योजना
  function startPlan(text, parts){
    const P = {id: "P" + Date.now().toString(36).slice(-5), text: noSecret(text).slice(0, 160), at: Date.now(), st: "progress", plan: 1, by: [], err: "", steps: [],
      kids: parts.map((x, i) => ({n: i + 1, text: x.text, dep: x.dep, st: "pending", pred: route(x.text)}))};
    P.pred = P.kids[0].pred; P.by = [...new Set(P.kids.map(k => capOf(k.pred).w))];
    P.steps.push({t: Date.now(), m: "🧩 " + parts.length + " कदम बने: " + P.kids.map(k => k.n + ") " + capOf(k.pred).n).join(" · ")});
    T.unshift(P); saveT(); PQ = P; bus.emit("plan:new", P); if (open_) draw();
    setTimeout(nextStep, 300); return P;
  }
  function nextStep(){
    const P = PQ; if (!P) return;
    if ((typeof busy !== "undefined" && busy) || cur) return setTimeout(nextStep, 1200);
    const k = P.kids.find(x => x.st === "pending");
    if (!k){ PQ = null; P.end = Date.now(); const f = P.kids.filter(x => x.st === "failed" || x.st === "skipped");
      P.st = f.length === P.kids.length ? "failed" : "done"; P.err = f.length ? f.length + " कदम नहीं हुए" : "";
      P.steps.push({t: Date.now(), m: "🏁 पूरे " + P.kids.filter(x => x.st === "done").length + "/" + P.kids.length}); saveT();
      try { toast("🧩 योजना: " + P.kids.filter(x => x.st === "done").length + "/" + P.kids.length + " कदम पूरे"); } catch(e) {}
      bus.emit(P.st === "done" ? "task:done" : "task:fail", P); if (open_) draw(); return; }
    const prev = P.kids[k.n - 2];
    if (k.dep && prev && prev.st !== "done"){ k.st = "skipped"; k.err = "पिछला कदम (" + prev.n + ") नहीं हुआ"; saveT(); return setTimeout(nextStep, 100); }
    k.st = "running"; saveT(); P.steps.push({t: Date.now(), m: "▶️ कदम " + k.n + ": " + k.text.slice(0, 60)});
    planKid = k; o_send(k.text);
  }
  let planKid = null, o_send = null;
  bus.on("task:done", t => { if (planKid && t.text === noSecret(planKid.text).slice(0, 160)){ planKid.st = "done"; planKid.tid = t.id; planKid = null; if (PQ){ PQ.by = [...new Set(PQ.by.concat(t.by))]; saveT(); } setTimeout(nextStep, 600); } });
  bus.on("task:fail", t => { if (planKid && t.text === noSecret(planKid.text).slice(0, 160)){ planKid.st = "failed"; planKid.err = t.err; planKid.tid = t.id; planKid = null; saveT(); setTimeout(nextStep, 600); } });
  // ===== पुराने काम से जोड़ (लपेटना — पुराना वैसा ही चलता है) =====
  if (fn("send")){ const o = send; o_send = t => window.send(t, true); window.send = function(text, fromPlan){
    const bz = (typeof busy !== "undefined" && busy), med = (typeof media !== "undefined" && media);
    if (!bz && !fromPlan && !med && !PQ){ const parts = split(text); if (parts){ try { add("u", text); $("q").value = ""; } catch(e) {} startPlan(text, parts); return; } }
    if (!bz && ((text || "").trim() || med)) { if (cur) finish();
      const tx = String(text || "").trim(), dup = tx && T.find(t => t.text === noSecret(tx).slice(0, 160) && Date.now() - t.at < 10 * 60e3 && !t.test);
      const nt = newTask(text, med); if (fromPlan) nt.inPlan = 1; if (dup) { nt.dupOf = dup.id; nt.steps.push({t: Date.now(), m: "👯 यही काम " + tm(dup.at) + " पर भी मिला था (" + (ST[dup.st] || ["", dup.st])[1] + ")"}); saveT(); } }
    return o.apply(this, arguments); }; }
  // 🔁 नेट/फ़्री सीमा से रुका Gemini सवाल — 1 बार अपने-आप दोबारा (सिर्फ़ सवाल-जवाब; मैसेज/भेजना/हटाना कभी नहीं)
  bus.on("task:fail", t => {
    if (t.test || t.retried || t.pred !== "gemini" || (window.DipLimit && DipLimit.dayLimited && DipLimit.dayLimited()) || !/(नेट|429|सीमा|लिमिट|व्यस्त|50[0-4]|timeout|3 मिनट)/i.test(t.err || "") || t.inPlan || !t.text) return;
    t.retried = 1; t.steps.push({t: Date.now(), m: "🔁 1 मिनट में 1 बार दोबारा कोशिश"}); saveT();
    setTimeout(() => { if ((typeof busy !== "undefined" && busy) || (A && A.online && !A.online())) { t.steps.push({t: Date.now(), m: "🔁 दोबारा नहीं — नेट/काम चालू"}); saveT(); return; }
      window.send(t.text); const n = T[0]; if (n && n !== t) { n.retryOf = t.id; n.retried = 1; } }, 60000);
  });
  if (fn("setWork")){ const o = setWork; window.setWork = function(k, st, live){ try { if (st) step(k, st, live); } catch(e) {} return o.apply(this, arguments); }; }
  if (fn("add")){ const o = add; window.add = function(cls, text){ const r = o.apply(this, arguments);
    try { if (cls === "e" && cur && text) { cur.err = cur.err || noSecret(String(text)).replace(/^⚠️\s*/, "").slice(0, 160); cur.last = Date.now(); } } catch(e) {} return r; }; }
  // 📡 जुड़ाव की गलती गिनना (नेट/सर्वर) — कोई डेटा नहीं भेजता
  const HOST = h => /generativelanguage/.test(h) ? "gemini" : /api\.github\.com/.test(h) ? "github" : /googleapis|firebase|identitytoolkit/.test(h) ? "masterconnector" : /github\.io/.test(h) ? "upd" : "other";
  let CF = J("hub_comm", {}); const saveCF = () => put("hub_comm", JSON.stringify(CF));
  if (fn("http")){ const o = http; window.http = function(m, url){ return o.apply(this, arguments).then(r => {
    try { const k = HOST(String(url)); const x = CF[k] = CF[k] || {ok: 0, fail: 0, last: ""};
      if (r && (r.c === 0 || r.c >= 400)) { x.fail++; x.last = (r.c === 0 ? "नेट नहीं/जवाब नहीं" : "सर्वर ने मना किया (" + r.c + ")") + " · " + tm(Date.now()); bus.emit("comm:fail", {k, code: r.c}); } else x.ok++;
      saveCF(); } catch(e) {} return r; }); }; }
  // Claude को हुक्म के साथ दूसरे कनेक्टर का हाल का काम भी (साझा जानकारी; चाबी/Token नहीं)
  if (fn("claudeSend")){ const o = claudeSend; window.claudeSend = function(text){
    try { const ctx = J("hub_ctx", []).slice(0, 4); if (ctx.length && !/साझा जानकारी/.test(text)) text = text + "\n\n(साझा जानकारी — दूसरे कनेक्टर का हाल का काम:\n" + ctx.map(c => "- " + capOf(c.k).n + ": " + c.text.slice(0, 60) + " → " + (c.ok ? "पूरा" : "रुका: ") + (c.ok ? "" : c.result.slice(0, 80))).join("\n").slice(0, 700) + ")"; } catch(e) {}
    arguments[0] = noSecret(text); bus.emit("handoff", {to: "claude"}); return o.apply(this, arguments); }; }


  // ===== 🔤 बिना नेट स्क्रीनशॉट पढ़ना (Google ML Kit, फ़्री, फ़ोन में ही) =====
  // नेट बंद हो, या बोलें "बिना नेट पढ़ो" / "text निकालो" → फ़ोटो का text फ़ोन में ही; वीडियो/नेट हो तो पहले वाला Gemini तरीका
  const OCR_RX = /(बिना\s*नेट|ऑफ़\s*लाइन|ऑफलाइन|offline|text\s*निकालो|टेक्स्ट\s*निकालो|लिखा\s*हुआ\s*निकालो)/i;
  const ocrWait = {}; let ocrN = 0;
  window.onOcr = (id, text, err) => { const f = ocrWait[id]; delete ocrWait[id]; f && f(text, err); };
  function ocrNow(why){
    return new Promise(done => { const id = "o" + (++ocrN); ocrWait[id] = (t, e) => done({t, e});
      if (!(A && A.ocr && A.ocr(id))) { delete ocrWait[id]; done({t: null, e: "old"}); }
      setTimeout(() => { if (ocrWait[id]) { delete ocrWait[id]; done({t: null, e: "30 सेकंड में नहीं पढ़ पाया"}); } }, 30000); });
  }
  if (fn("askMedia")){ const o = askMedia; window.askMedia = function(text){
    const m = (typeof media !== "undefined" && media), off = A && A.online && !A.online();
    if (!m || m.video || !(A && A.ocr) || !(off || OCR_RX.test(text || ""))) return o.apply(this, arguments);
    const self = this, args = arguments;
    add("u", "🖼️ " + (text || "बिना नेट पढ़ो")); const w = add("a", "📴 फ़ोन में ही पढ़ रहा हूँ (बिना नेट)"); w.classList.add("dots");
    if (fn("setWork")) setWork("ocr", "📴 फ़ोटो का text फ़ोन में पढ़ रहा हूँ…", true);
    ocrNow().then(({t, e}) => { w.remove();
      if (t == null){ if (e === "old") return o.apply(self, args);
        if (fn("setWork")) setWork("ocr", "रुका: " + e);
        add("e", "⚠️ बिना नेट नहीं पढ़ पाया: " + (/download|डाउनलोड|waiting/i.test(e) ? "पढ़ने वाला मॉडल अभी फ़ोन में नहीं आया — एक बार नेट चालू करके ऐप खोलें, फिर बिना नेट भी चलेगा" : e) + (off ? "" : "\n(नेट है — बिना 'बिना नेट' बोले भेजें तो Gemini पढ़ेगा)"));
        return; }
      try { media = null; A.clearMedia && A.clearMedia(); } catch(x) {}
      const out = t.trim() ? t.trim() : "(इस फ़ोटो में कोई लिखा हुआ text नहीं मिला)";
      try { const pl = projList(); pl.unshift({id: Date.now(), at: new Date().toLocaleString("hi-IN"), kind: "स्क्रीनशॉट (बिना नेट)", q: text || "", report: out.slice(0, 6000)}); store.set("proj", JSON.stringify(pl.slice(0, 15))); } catch(x) {}
      addAnswer("📴 बिना नेट पढ़ा हुआ text:\n\n" + out + "\n\n🗂️ प्रोजेक्ट में सेव। नेट आने पर पूरी रिपोर्ट चाहिए तो फ़ोटो फिर जोड़कर ➤ दबाएँ।");
      if (fn("setWork")) setWork("ocr", "पढ़ लिया ✅ (बिना नेट)");
    });
  }; }
  // ===== 📝 डेटा रिकॉर्ड (बॉस 2-12): फ़ोन में कौन सा डेटा कब, किस टूल से बदला — सिर्फ़ नाम, कोई value/चाबी नहीं =====
  const DL_SKIP = /^(act_|h_|hub_|conn_|lim_u$|lim_cache|data_log|mdl_|gh_chk_at|gh_ok_at|gh_bad|err_log|heal_log|busy|waiting|fastOff|bk_|mc_exp|mc_id|mc_rt|stor_warn_day|app_snap_day|inc_daily|lim_9pm|rm_rem|night_|sb_|k_tab|tts_rate|hf$|hfMiss|lastSeen|t_|last|clip)/;
  const DL_NAME = {inc_e: "💰 कमाई का हिसाब", inc_p: "🛍️ सामान", inc_l: "🔗 एफ़िलिएट लिंक", inc_c: "✍️ कंटेंट", inc_posts: "📣 पोस्ट", inc_upi: "💳 UPI ID", inc_tg_chat: "✈️ Telegram चैनल", inc_tg_tok: "🔒 Telegram बॉट चाबी",
    ref_links: "🔗 रेफ़र लिंक", ref_sent: "📨 भेजे रेफ़र लिंक", proj: "🗂️ स्क्रीनशॉट/वीडियो रिपोर्ट", rm_s: "🖥️ रिमोट सत्र", rm_inv: "📨 मदद लिंक", lim_q: "🗂️ कल की कतार", lim_day: "🎯 रोज़ की सीमा",
    app_snap: "📱 ऐप रिकॉर्ड", app_log: "📱 ऐप बदलाव", dup_last: "👯 डबल फ़ाइल जाँच", stor_limit: "💾 स्टोरेज सीमा", gkey: "🔑 Gemini चाबी 1", gkey2: "🔑 Gemini चाबी 2", gh_tok: "🔒 GitHub Token",
    mc_mail: "👷 मास्टर कनेक्टर जुड़ाव", mc_uid: "👷 मास्टर कनेक्टर जुड़ाव", pref: "⚙️ आपकी पसंद", hub_tasks: "📋 टास्क रजिस्टर"};
  let DL = J("data_log", []), dlT = null; const dlSave = () => { if (dlT) return; dlT = setTimeout(() => { dlT = null; try { localStorage.setItem("data_log", JSON.stringify(DL.slice(0, 300))); } catch(e) {} }, 2000); };
  let lastTool = {k: "", at: 0};
  bus.on("task:step", d => { if (d && d.k) lastTool = {k: d.k, at: Date.now()}; }); bus.on("bg", d => { if (d && d.k) lastTool = {k: d.k, at: Date.now()}; });
  try { if (typeof store !== "undefined" && store.set && !store.__dl){ const oS = store.set.bind(store), oG = store.get.bind(store);
    store.set = function(k, v){ try { if (!DL_SKIP.test(String(k))){ const old = oG(k, null); if (old !== String(v)){ const tool = Date.now() - lastTool.at < 5000 ? capOf(lastTool.k).n : "30% Partner / आप";
        const top = DL[0], nm = DL_NAME[k] || (/^mem|yaad/.test(k) ? "🧠 याद" : /^(ai|dpai|dipai)_/.test(k) ? "🤖 ग्राहक AI" : String(k));
        if (top && top.n === nm && Date.now() - top.at < 60000) { top.at = Date.now(); top.c = (top.c || 1) + 1; }
        else DL.unshift({at: Date.now(), n: nm, a: old === null ? "नया" : (v === "" || v === "[]" ? "खाली किया" : "बदला"), by: tool});
        dlSave(); } } } catch(e) {} return oS(k, v); };
    store.__dl = 1; } } catch(e) {}

  // ===== 🎤 आवाज़ =====
  // Java अब 5 तक सुने हुए विकल्प भेजता है: onVoice(पहला, [सब]) — जो हुक्म से मेल खाए वही चुनें
  function bestHeard(t, alts){
    if (!Array.isArray(alts) || alts.length < 2) return t;
    // हर विकल्प को अंक: सही लिखे आम हिंदी हुक्म-शब्द + कनेक्टर पहचान; सबसे ज़्यादा अंक वाला (बराबर हो तो पहला)
    const W = /^(कौन|कौनसा|क्या|कब|कहाँ|कैसे|कितने|पर|है|हैं|में|से|को|का|की|के|और|आज|कल|सब|सबको|खोलो|भेजो|जाँचो|बताओ|लगाओ|लिखो|पढ़ो|दिखाओ|करो|बंद|चालू|ड्यूटी|वर्कर|ग्राहक|मैसेज|अलार्म|ऐप|रिपोर्ट|डैशबोर्ड|कनेक्टर)$/;
    const sc = c => String(c).split(/\s+/).filter(w => W.test(w)).length + (CAP.slice(0, -1).some(x => x.rx.test(c)) ? 1 : 0);
    let best = t, bs = sc(t); alts.forEach(a => { const v = sc(a); if (v > bs) { best = a; bs = v; } }); return best;
  }
  window.DipBest = bestHeard;   // 🫧 तैरते बटन वाली आवाज़ भी इसी से (बॉस 5-12)
  const vStat = {n: 0, fixed: 0};
  let vo = window.onVoice; const vStack = [];
  const VW = (t, alts) => { const b = bestHeard(t, alts); vStat.n++; if (b !== t) vStat.fixed++; return vo && vo(b, alts); };
  // ग्राहक AI जैसा कोड कुछ देर के लिए onVoice बदलकर फिर वापस रखता है — वह भी वैसे ही चले
  Object.defineProperty(window, "onVoice", {configurable: true, get(){ return VW; }, set(f){ if (f === VW){ if (vStack.length) vo = vStack.pop(); } else if (typeof f === "function"){ vStack.push(vo); if (vStack.length > 5) vStack.shift(); vo = f; } }});
  // 🙌 लगातार सुनना (हुक्म 2-12): हाथ-मुक्त अब 2 बार चुप रहने पर नहीं रुकता — 6 बार (करीब डेढ़ मिनट) तक फिर सुनता है
  try { const oN = window.onVoiceNone; window.onVoiceNone = function(){
    try { if (hf && hfMiss < 5){ vOpen = false; hfMiss++; setTimeout(() => { try { listen(); } catch(e) {} }, 600); return; } } catch(e) {}
    return oN && oN.apply(this, arguments); }; } catch(e) {}
  const RATES = {slow: [0.8, "🐢 धीमा"], normal: [0.95, "🙂 सामान्य"], fast: [1.15, "⚡ तेज़"]};   // बॉस 5-12: साफ़ सुनाई दे — थोड़ा धीमा
  function setRate(r){ if (!RATES[r]) return; put("tts_rate", r); try { if (A && A.setRate) A.setRate(RATES[r][0]); } catch(e) {} }
  setTimeout(() => setRate(S("tts_rate", "normal")), 1500);

  // ===== 🩺 सेहत जाँच =====
  const ok = m => ({s: "ok", m}), bad = (m, fix) => ({s: "bad", m, fix}), warn = (m, fix) => ({s: "warn", m, fix}), off = m => ({s: "off", m});
  async function gemTest(k, must){
    if (!k || k.length < 20) return must ? bad("चाबी नहीं डाली", "चाबी कॉपी करके बोलें: चाबी लगाओ") : off("नहीं डाली (ज़रूरी नहीं)");
    const r = await http("GET", "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=" + encodeURIComponent(k), "");
    return r.c === 200 ? ok("ठीक") : r.c === 0 ? warn("नेट नहीं — जाँच नहीं हो पाई") : r.c === 429 ? warn("आज की फ़्री सीमा भर गई — कल अपने-आप", must ? "दूसरी Google ID से चाबी 2 डालें" : "") : (must ? bad : warn)("काम नहीं कर रही (" + r.c + ")" + (must ? "" : " — चाबी 1 से काम चल रहा है"), "नई चाबी बनाकर बोलें: चाबी लगाओ");   // 5-12: बैकअप चाबी (ज़रूरी नहीं) = सिर्फ़ ध्यान, "खराब" नहीं
  }
  const LIST = [
    {k: "net", i: "📶", n: "इंटरनेट", t: async () => (A && A.online && !A.online()) ? bad("नेट बंद है", "मोबाइल डेटा या Wi-Fi चालू करें") : ok("चालू")},
    {k: "gem1", i: "✨", n: "Gemini चाबी 1", t: () => gemTest(S("gkey", ""), true)},
    {k: "gem2", i: "✨", n: "Gemini चाबी 2 (बैकअप)", t: () => gemTest(S("gkey2", ""), false)},
    {k: "media", i: "🖼️", n: "स्क्रीनशॉट/वीडियो पढ़ना", t: async () => {
      if (!A || !A.askMedia || !A.pickMedia) return bad("ऐप का पुराना संस्करण", "नया संस्करण डालें");
      if (!(fn("keys") && keys().length)) return bad("Gemini चाबी नहीं लगी", "पहले Gemini चाबी लगाएँ");
      const L = (typeof MEDIA_MODELS !== "undefined" ? MEDIA_MODELS : []); return L.length ? ok("तैयार — " + L.length + " मॉडल (एक रुके तो अगला)") : warn("मॉडल सूची खाली", "बोलें: चाबी जाँचो"); }},
    {k: "ocr", i: "🔤", n: "बिना नेट पढ़ना (ML Kit)", t: async () => (A && A.ocr) ? ok("तैयार (मॉडल Play Services से एक बार आता है)") : warn("नए संस्करण में आएगा", "30% Partner अपडेट करें")},
    {k: "files", i: "🗂️", n: "सब एक जगह (फ़ाइल/स्टोरेज/ऐप)", t: async () => (A && A.khojFind && A.storageInfo) ? ((() => { try { const p = JSON.parse(A.permsInfo()); return p.files === false ? warn("सारी फ़ाइलों की अनुमति नहीं", "बोलें: सुरक्षा — फिर अनुमति दें") : ok("तैयार"); } catch(e) { return ok("तैयार"); } })()) : warn("नए संस्करण में आएगा", "30% Partner अपडेट करें")},
    {k: "income", i: "💰", n: "कमाई मैनेजर (Telegram बॉट)", t: async () => { if (!window.DipIncome) return warn("नए संस्करण में आएगा", "30% Partner अपडेट करें"); const tk = S("inc_tg_tok", ""); if (!tk) return ok("तैयार · Telegram बॉट नहीं जोड़ा (ज़रूरी नहीं)");
      const r = await http("GET", "https://api.telegram.org/bot" + tk + "/getMe", ""); return r.c === 200 ? ok("तैयार · बॉट ठीक") : r.c === 0 ? warn("नेट नहीं") : bad("बॉट की चाबी काम नहीं कर रही (" + r.c + ")", "💰 कमाई → ⚙️ में नई चाबी"); }},
    {k: "remote", i: "🖥️", n: "रिमोट मदद", t: async () => { if (!window.DipRemote) return warn("नए संस्करण में आएगा", "30% Partner अपडेट करें"); const has = ["com.carriez.flutter_hbb", "com.anydesk.anydeskandroid", "com.teamviewer.teamviewer.market.mobile"].filter(pv); const c = DipRemote.current();
      return has.length ? ok("तैयार" + (c ? " · 🟢 सत्र चालू: " + c.name : "")) : warn("RustDesk/AnyDesk/TeamViewer फ़ोन में नहीं", "पहली बार जुड़ते समय Play Store से फ़्री डालें"); }},
    {k: "gh", i: "🐙", n: "GitHub (Claude को हुक्म, APK)", t: async () => {
      const tok = fn("ghTok") ? ghTok() : ""; if (!tok) return bad("Token नहीं डाला", "⚙️ सेटिंग → Claude से जोड़ें");
      const r = await http("GET", "https://api.github.com/repos/thakurdip881-cloud/Dip", tok);
      if (r.c === 0) return warn("नेट नहीं — जाँच नहीं हो पाई"); if (r.c === 401) return bad("Token खत्म/गलत (401) — 🔒 लॉक है, किसी ने बदला नहीं", "⚙️ → 🔓 Token बदलें");
      if (r.c !== 200) return bad("Dip रिपो नहीं खुला (" + r.c + ")", "Token में Dip की अनुमति दें");
      const b = r.b && typeof r.b === "object" ? r.b : {}; return b.permissions && b.permissions.push === false ? warn("सिर्फ़ पढ़ सकता है — हुक्म नहीं जाएगा", "Token में Contents: Read and write") : ok("ठीक — हुक्म जा सकते हैं"); }},
    {k: "mc", i: "👷", n: "मास्टर कनेक्टर (Firebase)", t: async () => { if (!(fn("mcOn") && mcOn())) return bad("जुड़ा नहीं", "⚙️ सबसे नीचे → मास्टर कनेक्टर से जोड़ें");
      const t = fn("mcToken") ? await mcToken() : ""; return t ? ok("जुड़ा है") : (mcToken.net ? bad("नेट कमज़ोर — जुड़ाव ठीक है", "नेट आने पर फिर जाँचें") : bad("जुड़ाव टूट गया", "⚙️ में फिर से जोड़ें")); }},
    {k: "sites", i: "🌐", n: "साइटें (MASTER CONNECTOR, DIP, पैनल, टूर)", t: async () => {
      const B = "https://thakurdip881-cloud.github.io/master-connector/", U = [["MC", B], ["DIP", B + "dip/"], ["पैनल", B + "dip/admin.html"], ["टूर", B + "tour/"]];
      const r = await Promise.all(U.map(async ([n, u]) => { const x = await http("HEAD", u + "?t=" + Date.now(), ""); return [n, x.c]; }));
      const badS = r.filter(([n, c]) => c !== 200); if (r.every(([n, c]) => c === 0)) return warn("नेट नहीं — जाँच नहीं हो पाई");
      return badS.length ? bad("नहीं खुल रही: " + badS.map(([n, c]) => n + " (" + c + ")").join(", "), "बोलें: कंटिन्यू — Claude ठीक करेगा") : ok("चारों खुल रही हैं (200)"); }},
    {k: "upd", i: "⬇️", n: "ऐप अपडेट सूची", t: async () => { const r = await http("GET", "https://thakurdip881-cloud.github.io/master-connector/apps/versions.json?t=" + Date.now(), "");
      return r.c === 200 ? ok("मिल रही है") : r.c === 0 ? warn("नेट नहीं") : bad("नहीं मिली (" + r.c + ")", "बोलें: कंटिन्यू"); }},
    {k: "jconn", i: "🔌", n: "Java कनेक्टर (5)", t: async () => (A && A.connDir) ? (!A.connDir() ? warn("लोड नहीं हुए", "ऐप दोबारा खोलें") : (A.jvRoom && A.jfPick && A.ssStart && A.rsStart && A.pcConnect) ? ok("पाँचों हुक्म से चलते हैं — वीडियो कॉल, फ़ाइल पढ़ो, स्क्रीन पढ़ो, रिमोट मदद") : warn("जुड़े हैं, हुक्म नए संस्करण में", "30% Partner अपडेट करें")) : warn("नए संस्करण में आएगा", "30% Partner अपडेट करें")},
    {k: "mcpreg", i: "🔎", n: "फ़्री कनेक्टर साइट (MCP Registry)", t: async () => { const r = await http("GET", "https://registry.modelcontextprotocol.io/v0/servers?version=latest&limit=1", ""); return r.c === 200 ? ok("चालू — बोलें: फ़्री कनेक्टर खोजो <काम>") : r.c === 0 ? warn("नेट नहीं / नए संस्करण में") : warn("साइट ने जवाब नहीं दिया (" + r.c + ")"); }},
    {k: "agent", i: "🤖", n: "ग्राहक AI (ai-agent)", t: async () => window.DipAgent ? ok("लोड है — हब से जुड़ा") : warn("अभी लोड नहीं हुआ", "ऐप दोबारा खोलें")},
    {k: "voice", i: "🎤", n: "बोलकर हुक्म + 🔊 सुनना", t: async () => (A && A.voice && A.speak) ? ok("तैयार · रफ़्तार: " + RATES[S("tts_rate", "normal")][1] + (A.setRate ? "" : " (रफ़्तार बदलना नए संस्करण में)")) : bad("ऐप का पुराना संस्करण", "नया संस्करण डालें")},
    {k: "store", i: "🗂️", n: "फ़ाइल अनुमति", t: async () => (A && A.dupAccess) ? (A.dupAccess() ? ok("मिली हुई है") : warn("अनुमति नहीं", "बोलें: डुप्लीकेट फ़ाइल")) : warn("पुराना संस्करण")},
    {k: "hand", i: "✋", n: "30% Partner हाथ", t: async () => (A && A.handOn && A.handOn()) ? ok("चालू") : off("आपने बंद रखा है")},
    {k: "auto", i: "🤝", n: "Automate", pkg: "com.llamalab.automate", t: async () => pv("com.llamalab.automate") ? ok("फ़ोन में है") : warn("फ़ोन में नहीं मिला", "चाहें तो ✅ Allow से Play Store (फ़्री) · फ़्री विकल्प: MacroDroid")},
    {k: "wa", i: "🟢", n: "WhatsApp", t: async () => ((A && A.waPkg && A.waPkg()) ? ok("फ़ोन में है") : warn("फ़ोन में नहीं मिला"))},
    {k: "tg", i: "✈️", n: "Telegram", t: async () => pv("org.telegram.messenger") ? ok("फ़ोन में है") : warn("फ़ोन में नहीं मिला")},
    {k: "fb", i: "📘", n: "Facebook", t: async () => (pv("com.facebook.katana") || pv("com.facebook.lite")) ? ok("फ़ोन में है") : warn("फ़ोन में नहीं मिला")},
    {k: "chrome", i: "🌐", n: "Chrome", t: async () => pv("com.android.chrome") ? ok("फ़ोन में है") : warn("फ़ोन में नहीं मिला")},
    // 🔌 बॉस 5-12 कनेक्टर डायरेक्टरी जाँच — फ़ोन में असली हालत
    {k: "bubble", i: "🫧", n: "तैरता बटन (Floating Overlay)", t: async () => (A && A.bubbleOn) ? (A.bubbleOn() ? ok("चालू") : off("बंद है — बोलें: तैरता बटन चालू")) : warn("नए संस्करण में आएगा", "30% Partner अपडेट करें")},
    {k: "clip", i: "📋", n: "कॉपी-पेस्ट (Clipboard)", t: async () => (A && A.getClip && A.setClip) ? ok("तैयार") : bad("जुड़ा नहीं", "बोलें: कंटिन्यू")},
    {k: "usage", i: "⏱️", n: "ऐप का समय (Usage Access)", t: async () => (A && A.usageOk) ? (A.usageOk() ? ok("अनुमति मिली — बोलें: ऐप समय") : warn("अनुमति नहीं मिली", "बोलें: ऐप समय → सेटिंग में 30% Partner चालू करें")) : warn("नए संस्करण में आएगा", "30% Partner अपडेट करें")},
    // 🔗 बॉस 6-12: नए हिस्से भी जाँच में
    {k: "vosk", i: "🙏", n: "राम राम पहचान (बिना नेट)", t: async () => (A && A.voskReady) ? (A.voskReady() ? ok("फ़ाइल फ़ोन में है — सिर्फ़ 'राम राम' पर जागेगा") : warn("फ़ाइल अभी नहीं आई", "🙏 राम राम चालू करें — नेट पर अपने-आप आएगी (एक बार)")) : warn("नए संस्करण में")},
    {k: "wiki", i: "📚", n: "जनरल नॉलेज (विकिपीडिया)", t: async () => { const r = await http("GET", "https://hi.wikipedia.org/w/api.php?action=query&list=search&srsearch=%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4&srlimit=1&format=json", ""); return r.c === 200 ? ok("चालू — सीधे पूछें, जैसे: ताजमहल किसने बनवाया") : r.c === 0 ? warn("नेट नहीं / नए संस्करण में") : warn("जवाब नहीं आया (" + r.c + ")"); }},
    {k: "dev15", i: "📱", n: "15 फ़ोन", t: async () => (typeof mcOn === "function" && mcOn()) ? ok("मालिक खाता जुड़ा — 📱 15 फ़ोन डिब्बा खुलेगा") : (localStorage.getItem("dev_on") === "1" ? ok("यह फ़ोन मालिक की सूची में जुड़ा है") : off("मालिक के फ़ोन पर ⚙️ में Gmail जोड़ें"))},
    {k: "termux", i: "🐧", n: "Termux + Termux:API (ज़रूरी नहीं)", t: async () => { const a = pv("com.termux"), b = pv("com.termux.api"); return (a && b) ? ok("दोनों फ़ोन में हैं") : a ? off("Termux है, Termux:API नहीं — ज़रूरत नहीं") : off("फ़ोन में नहीं — ज़रूरत नहीं (काम GitHub/Claude से होता है)"); }}
  ];
  let R = J("conn_res", {}), running = false;
  async function testAll(quiet){
    if (running) return R; running = true; if (open_) draw();
    // ⚡ सारी जाँच एक साथ (समानांतर) — जल्दी पूरी
    await Promise.all(LIST.map(async c => {
      let x; const t0 = Date.now(); try { x = await Promise.race([c.t(), new Promise(z => setTimeout(() => z(warn("20 सेकंड में जवाब नहीं", "नेट देखें, फिर 🔄")), 20000))]); }
      catch(e) { x = bad("जाँच में गलती: " + noSecret(String(e && e.message || e)).slice(0, 80), "बोलें: कंटिन्यू"); }
      R[c.k] = Object.assign({at: Date.now(), ms: Date.now() - t0}, x); if (open_) draw();   // ⏱️ बॉस 5-12: हर कनेक्टर की रफ़्तार
    }));
    put("conn_res", JSON.stringify(R)); put("conn_at", String(Date.now())); running = false;
    const f = LIST.filter(c => R[c.k].s === "bad"); bus.emit("health", {bad: f.map(c => c.k)});
    // 5-12: वही खराबी बार-बार गलती सूची में न भरे — सिर्फ़ बदलाव होने पर एक बार लिखो
    const fk = f.map(c => c.k).join(","); if (f.length && fk !== S("err_conn_last", "")){ const L = J("err_log", []); L.push(new Date().toLocaleString("hi-IN") + " 🔌 कनेक्टर खराब: " + f.map(c => c.n).join(", ")); put("err_log", JSON.stringify(L.slice(-20))); }
    put("err_conn_last", fk);
    if (!quiet && fn("setWork")) setWork("partner", f.length ? "🔌 " + f.length + " कनेक्टर खराब" : "🔌 सारे कनेक्टर ठीक ✅");
    if (open_) draw(); return R;
  }


  // ===== 🔍 एक AI का काम दूसरा AI जाँचे (दूसरा Gemini मॉडल; फ़्री) =====
  function review(t){
    return new Promise(done => {
      if (!(fn("curKey") && curKey()) || !A || !A.ask) return done("⚠️ Gemini चाबी नहीं — जाँच नहीं हो पाई");
      if (window.DipLimit && !DipLimit.ok("low")){ DipLimit.enqueue({type: "review", tid: t.id}, "कम ज़रूरी काम — सीमा पास"); t.review = "🗂️ सीमा पास है — जाँच कल की कतार में रखी"; saveT(); if (open_) draw(); return done(t.review); }
      const L = (typeof MODELS_FULL !== "undefined" ? MODELS_FULL : ["gemini-flash-latest"]), used = (typeof MODELS_FAST !== "undefined" ? MODELS_FAST[0] : "");
      const ML = L.filter(m => m !== used).concat(L.filter(m => m === used)); let mi = 0; const model = ML[0];
      const q = "तुम जाँचने वाले AI हो। नीचे दूसरे AI/कनेक्टर का किया काम है। आसान हिंदी में 3 लाइन: 1) सही है या नहीं (✅/⚠️/❌) 2) कोई गलती/कमी 3) सुधार। अपनी तरफ़ से नया काम मत करो।\n\nहुक्म: " + t.text + "\nकिया काम: " + noSecret(t.result || t.err || "").slice(0, 1500);
      const id = "rv" + (++reqN); t.steps.push({t: Date.now(), m: "🔍 दूसरा AI (" + model + ") जाँच रहा है"}); saveT(); if (open_) draw();
      const onRes = res => { let r; try { r = JSON.parse(res); } catch(e) { r = {code: 0}; } let x = "";
        if ((r.code === 429 || r.code === 404 || r.code >= 500) && ++mi < ML.length){ const id2 = "rv" + (++reqN); pending[id2] = onRes; A.ask(curKey(), ML[mi], JSON.stringify([{role: "user", parts: [{text: q}]}]), id2, "Reply in simple Hindi (Devanagari), plain text.", true, 300); return; }
        if (r.code === 200){ try { x = JSON.parse(r.body).candidates[0].content.parts.map(p => p.text || "").join("").trim(); } catch(e) {} }
        t.review = x ? noSecret(x).slice(0, 500) : "⚠️ जाँच नहीं हो पाई (" + (r.code || "नेट") + ")"; t.steps.push({t: Date.now(), m: "🔍 जाँच पूरी"}); saveT(); bus.emit("review", t); if (open_) draw(); done(t.review); };
      pending[id] = onRes;
      A.ask(curKey(), model, JSON.stringify([{role: "user", parts: [{text: q}]}]), id, "Reply in simple Hindi (Devanagari), plain text.", true, 300);
    });
  }
  // ===== 🧪 AI-से-AI टेस्ट (बिना कोई मैसेज बाहर भेजे) =====
  async function selfTest(){
    const res = [];
    // 1. संदेश-व्यवस्था: एक कनेक्टर भेजे, दूसरा पाए
    let got = null; const un = bus.on("test:ping", d => { got = d; }); bus.emit("test:ping", {from: "gemini", to: "claude", at: Date.now()}); un();
    res.push(["संदेश भेजना-पाना (Gemini → Claude)", !!got]);
    // 2. हुक्म सही कनेक्टर को
    const S9 = [["कौन ड्यूटी पर है", "masterconnector"], ["इस स्क्रीनशॉट को पढ़ो", "gemini_media"], ["ऐप में नया बटन जोड़ो", "claude"], ["व्हाट्सऐप खोलो", "whatsapp"], ["सुबह 6 बजे अलार्म लगाओ", "alarm"], ["डुप्लीकेट फ़ाइल हटाओ", "safai"], ["एक शायरी लिखो", "gemini"], ["टेलीग्राम पर भेजो", "telegram"]];
    const okR = S9.filter(([t, k]) => route(t) === k).length; res.push(["हुक्म सही कनेक्टर को (" + okR + "/" + S9.length + ")", okR === S9.length]);
    // 3. नतीजा साझा: एक काम का नतीजा Claude वाले हुक्म तक, चाबी छिपी
    const sample = noSecret("जाँच AIzaSyDUMMYDUMMYDUMMYDUMMYDUMMY12 ghp_DUMMYDUMMYDUMMYDUMMYDUMMY1234");
    res.push(["चाबी/Token रिपोर्ट में नहीं जाते", !/AIza|ghp_/.test(sample)]);
    // 4. टास्क रजिस्टर: मिला → सौंपा → चल रहा → पूरा
    const keep = cur; const t = newTask("🧪 टेस्ट काम: कौन ड्यूटी पर है"); t.test = 1; step("masterconnector", "टेस्ट: सूची ला रहा हूँ", true); step("masterconnector", "टेस्ट: मिल गई ✅");
    const midOk = t.st === "progress" && t.by[0] === "masterconnector"; cur = t; t.live = 0; t.last = 0; finish(); cur = keep;
    res.push(["टास्क रजिस्टर (मिला → सौंपा → चल रहा → पूरा)", midOk && t.st === "done"]);
    const t2 = newTask("🧪 टेस्ट काम: गलती वाला"); t2.test = 1; step("claude", "नहीं गया"); finish(); cur = keep;
    res.push(["रुका काम + कारण दर्ज", t2.st === "failed" && !!t2.err]);
    T = T.filter(x => x !== t && x !== t2); saveT();
    const ctx = J("hub_ctx", []).filter(c => !/^🧪/.test(c.text)); put("hub_ctx", JSON.stringify(ctx));
    // 4b. बड़ा हुक्म → कदम (निर्भरता सहित)
    const sp = split("वर्कर की सूची दिखाओ फिर सबको आदेश भेजो"), sl = split("1. व्हाट्सऐप खोलो\n2. सुबह 6 बजे अलार्म लगाओ"), none = split("मैसेज लिखो: नमस्ते, फिर मिलेंगे");
    res.push(["बड़ा हुक्म → कदम ('फिर' = क्रम से, सूची = अलग-अलग)", !!sp && sp.length === 2 && sp[1].dep && !!sl && sl.length === 2 && !sl[1].dep]);
    res.push(["मैसेज का text नहीं टूटा", none === null && split("मैसेज लिखो: नमस्ते, फिर कल मिलेंगे") === null]);
    // 5. आवाज़: सही सुना शब्द चुनना
    res.push(["आवाज़: सबसे सही सुना शब्द चुनना", bestHeard("कोन ड्यूटी पे", ["कोन ड्यूटी पे", "कौन ड्यूटी पर है"]) === "कौन ड्यूटी पर है"]);
    // 6. असली कनेक्टर जाँच
    await testAll(true);
    const hb = LIST.filter(c => R[c.k].s === "bad"); res.push(["कनेक्टर सेहत (" + (LIST.length - hb.length) + "/" + LIST.length + " ठीक/बंद-अपनी-मर्ज़ी)", !hb.length]);
    put("hub_test", JSON.stringify({at: Date.now(), res})); if (open_) draw(); return res;
  }

  function report(){
    const IC = {ok: "✅", bad: "❌", warn: "⚠️", off: "➖"};
    const L = ["🔌 कनेक्टर रिपोर्ट — " + new Date(+S("conn_at", "0") || Date.now()).toLocaleString("hi-IN"), ""];
    LIST.forEach(c => { const x = R[c.k]; if (x) L.push(IC[x.s] + " " + c.n + " — " + x.m + (x.fix && x.s !== "ok" ? " 👉 " + x.fix : "")); });
    const cf = Object.entries(CF).filter(([k, x]) => x.fail); if (cf.length){ L.push("", "📡 जुड़ाव टूटा:"); cf.forEach(([k, x]) => L.push("• " + capOf(k).n + ": " + x.fail + " बार · आख़िरी: " + x.last)); }
    const c = s => T.filter(t => t.st === s).length; L.push("", "📊 काम: मिले " + T.length + " · चल रहे " + (c("assigned") + c("progress")) + " · पूरे " + c("done") + " · रुके " + c("failed"));
    T.filter(t => t.st === "failed").slice(0, 3).forEach(t => L.push("❌ " + t.text.slice(0, 50) + " — " + t.err));
    try { if (window.DipLimit) L.push("", DipLimit.summary()); } catch(e) {}
    const vt = J("hub_test", null); if (vt) { L.push("", "🧪 टेस्ट (" + new Date(vt.at).toLocaleString("hi-IN") + "):"); vt.res.forEach(r => L.push((r[1] ? "✅ " : "❌ ") + r[0])); }
    return noSecret(L.join("\n"));
  }

  // ===== मालिक की अनुमति =====
  function allow(text, run){
    close(); const d = add("a", "🔐 अनुमति चाहिए:\n" + text); if (!d) return;
    const act = document.createElement("div"); act.className = "act";
    const y = document.createElement("button"); y.textContent = "✅ Allow"; const n = document.createElement("button"); n.textContent = "❌ नहीं";
    y.onclick = () => { act.remove(); try { run(); } catch(e) {} }; n.onclick = () => { act.remove(); add("a", "ठीक है, कुछ नहीं बदला।"); };
    act.appendChild(y); act.appendChild(n); d.appendChild(act);
  }

  // ===== 📊 पेज (डैशबोर्ड · कनेक्टर · क्षमता) =====
  let open_ = false, tab = "dash";
  const css = document.createElement("style");
  css.textContent = "#cnBox{position:fixed;inset:0;z-index:60;background:#0b1220;display:none;flex-direction:column}#cnBox .r{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:8px}#cnBox .m{color:var(--mut);font-size:13px}#cnBox h4{margin:12px 0 6px;color:#93c5fd}#cnBox .bt{display:flex;gap:6px;padding:8px 10px;border-top:1px solid var(--line)}#cnBox .bt button,#cnTabs button{flex:1;padding:11px 4px;font-size:14px;border-radius:12px}#cnTabs{display:flex;gap:6px;padding:6px 10px}#cnTabs button.on{background:#1d4ed8;color:#fff}#cnBox .n{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}#cnBox .n div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px;text-align:center;font-size:12.5px}#cnBox .n b{display:block;font-size:20px}";
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "cnBox";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13203a"><b style="flex:1;color:#93c5fd">🔌 कनेक्टर हब</b><button class="ib" id="cnX">✖</button></div>' +
    '<div id="cnTabs"><button data-t="dash">📊 डैशबोर्ड</button><button data-t="health">🩺 कनेक्टर</button><button data-t="cap">📚 क्या कर सकते</button><button data-t="data">📝 डेटा</button></div>' +
    '<div id="cnBody" style="flex:1;overflow-y:auto;padding:6px 12px"></div>' +
    '<div class="bt"><button id="cnTest">🧪 टेस्ट</button><button id="cnChk">🔄 जाँचो</button><button id="cnRep">📋 रिपोर्ट</button><button id="cnSend">📤 Claude</button></div>';
  document.body.appendChild(box);
  const $c = id => document.getElementById(id);
  function draw(){
    if (!open_) return; const H = [], IC = {ok: "✅", bad: "❌", warn: "⚠️", off: "➖"};
    box.querySelectorAll("#cnTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
    if (tab === "dash"){
      try { if (window.DipLimit) H.push(DipLimit.card()); } catch(e) {}
      const c = s => T.filter(t => t.st === s).length;
      H.push('<div class="n"><div><b>' + T.length + '</b>📥 मिले</div><div><b>' + (c("assigned") + c("progress")) + '</b>⚙️ चल रहे</div><div><b>' + c("done") + '</b>✅ पूरे</div></div>');
      H.push('<div class="n"><div><b>' + c("failed") + '</b>❌ रुके</div><div><b>' + new Set(T.flatMap(t => t.by)).size + '</b>🔌 कनेक्टर लगे</div><div><b>' + (typeof lvCmds !== "undefined" ? lvCmds.filter(x => x.status !== "done").length : 0) + '</b>🧡 Claude बाकी</div></div>');
      if (!T.length) H.push('<div class="m">अभी कोई काम नहीं — नीचे या मुख्य पेज पर हुक्म दें, यहाँ हर कदम दिखेगा।</div>');
      T.slice(0, 20).forEach(t => { const s = ST[t.st] || ["•", t.st]; const by = (t.by.length ? t.by : [capOf(t.pred).w]).map(k => capOf(k).i + " " + capOf(k).n).join(", ");
        H.push('<div class="r"><span style="font-size:18px">' + s[0] + '</span><div style="flex:1"><b>' + esc(t.text || "—") + '</b><div class="m">' + s[1] + ' · ' + tm(t.at) + ' · ज़िम्मेदार: ' + esc(by) + '</div>' +
          (t.steps.length ? '<div class="m">• ' + esc(t.steps[t.steps.length - 1].m) + '</div>' : '') +
          (t.kids ? t.kids.map(k => '<div class="m">' + ({pending: "🕒", running: "⚙️", done: "✅", failed: "❌", skipped: "⏭️"}[k.st] || "•") + ' ' + k.n + ') ' + esc(k.text.slice(0, 60)) + ' — ' + esc(capOf(k.pred).n) + (k.dep ? ' (पिछले के बाद)' : '') + (k.err ? ' · ' + esc(k.err) : '') + '</div>').join("") : '') +
          (t.err ? '<div style="font-size:13.5px;color:#fca5a5">कारण: ' + esc(t.err) + '</div>' : '') + (t.retried ? '<div class="m">🔁 दोबारा कोशिश हुई</div>' : '') +
          (t.review ? '<div style="font-size:13.5px;margin-top:3px">🔍 ' + esc(t.review) + '</div>' : (!t.plan && !t.test && (t.st === "done" || t.st === "failed") && (t.result || t.err) ? '<button data-rv="' + t.id + '" style="margin-top:6px">🔍 दूसरे AI से जँचवाएँ</button>' : '')) + '</div></div>'); });
    } else if (tab === "health"){
      const at = +S("conn_at", "0"); H.push('<div class="m" style="margin-bottom:6px">' + (running ? "⏳ जाँच चल रही है…" : at ? "आख़िरी जाँच: " + new Date(at).toLocaleString("hi-IN") : "अभी जाँच नहीं — 🔄 जाँचो दबाएँ") + '</div>');
      LIST.forEach(c => { const x = R[c.k];
        H.push('<div class="r"><span style="font-size:18px">' + c.i + '</span><div style="flex:1"><b>' + esc(c.n) + '</b> ' + (x ? IC[x.s] : "⏳") + '<div class="m">' + esc(x ? x.m : "जाँच बाकी") + '</div>' +
          (x && x.fix && x.s !== "ok" ? '<div style="font-size:13.5px">👉 ' + esc(x.fix) + '</div>' : '') + (c.pkg && x && x.s === "warn" ? '<button data-pkg="' + c.pkg + '" style="margin-top:6px">⬇️ Play Store (फ़्री)</button>' : '') + '</div></div>'); });
      const cf = Object.entries(CF); H.push('<h4>📡 जुड़ाव (नेट/सर्वर)</h4>');
      H.push(cf.length ? cf.map(([k, x]) => '<div class="r"><div style="flex:1"><b>' + esc(capOf(k).n) + '</b> ' + (x.fail ? "⚠️" : "✅") + '<div class="m">ठीक ' + x.ok + ' · टूटा ' + x.fail + (x.last ? ' · आख़िरी: ' + esc(x.last) : '') + '</div></div></div>').join("") : '<div class="m">अभी कोई जुड़ाव नहीं हुआ</div>');
      H.push('<h4>🔊 बोलने की रफ़्तार</h4><div style="display:flex;gap:6px">' + Object.entries(RATES).map(([k, v]) => '<button data-rate="' + k + '" style="flex:1;padding:10px;border-radius:10px' + (S("tts_rate", "normal") === k ? ';background:#1d4ed8;color:#fff' : '') + '">' + v[1] + '</button>').join("") + '</div>');
      const HH = J("hub_hist", []);
      H.push('<h4>⏰ हर 30 मिनट जाँच</h4><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="cnWatch"' + (watchOn() ? " checked" : "") + ' style="width:auto"> चालू (ऐप खुला हो तब · हर बार करीब 10 KB डेटा · बदलाव पर ही सूचना)</label>' +
        (HH.length ? HH.slice(0, 8).map(h => '<div class="m">' + tm(h.at) + ' · ✅ ' + h.ok + (h.bad.length ? ' · ❌ ' + esc(h.bad.join(", ")) : ' · सब ठीक') + '</div>').join("") : '<div class="m">अभी कोई जाँच नहीं हुई</div>'));
      H.push('<div class="m" style="margin-top:6px">🎤 सुने हुक्म: ' + vStat.n + ' · सही शब्द चुनकर सुधारे: ' + vStat.fixed + '</div>');
    } else if (tab === "data"){
      H.push('<div class="m" style="margin-bottom:6px">फ़ोन में कौन सा डेटा कब, किस टूल से बदला (सिर्फ़ नाम — कोई चाबी/पासवर्ड/रकम नहीं)। आख़िरी ' + Math.min(DL.length, 60) + ' बदलाव:</div>');
      let lastD = ""; DL.slice(0, 60).forEach(x => { const d = new Date(x.at).toLocaleDateString("hi-IN"); if (d !== lastD){ H.push('<h4>📅 ' + d + '</h4>'); lastD = d; }
        H.push('<div class="r"><div style="flex:1"><b>' + esc(x.n) + '</b> — ' + esc(x.a) + (x.c > 1 ? ' (' + x.c + ' बार)' : '') + '<div class="m">' + tm(x.at) + ' · ' + esc(x.by) + '</div></div></div>'); });
      if (!DL.length) H.push('<div class="m">अभी कोई बदलाव दर्ज नहीं</div>');
    } else {
      CAP.forEach(c => H.push('<div class="r"><span style="font-size:18px">' + c.i + '</span><div style="flex:1"><b>' + esc(c.n) + '</b><div class="m">' + c.can.map(esc).join(" · ") + '</div></div></div>'));
      H.push('<h4>🔐 सुरक्षा नियम</h4><div class="m">अपने-आप: सवाल-जवाब, जाँच, रिपोर्ट, डैशबोर्ड, नेट से रुका सवाल 1 बार दोबारा।<br>आपकी ✅ Allow से ही: पैसा, किसी खाते में लॉगिन, कुछ भी हटाना, WhatsApp/Telegram/बाहर मैसेज, नया APK/लाइव साइट, ऐप इंस्टॉल। चाबी/Token कोई AI नहीं देखता-बदलता।</div>');
      H.push('<div class="m">सब फ़्री: Gemini API (फ़्री चाबी), GitHub, Firebase Spark, फ़ोन की अपनी आवाज़, Automate (फ़्री)।</div>');
    }
    const vt = J("hub_test", null); if (tab === "dash" && vt){ H.push('<h4>🧪 आख़िरी टेस्ट — ' + new Date(vt.at).toLocaleString("hi-IN") + '</h4>'); vt.res.forEach(r => H.push('<div class="m">' + (r[1] ? "✅ " : "❌ ") + esc(r[0]) + '</div>')); }
    const b = $c("cnBody"), y = b.scrollTop; b.innerHTML = H.join(""); b.scrollTop = y;
    b.querySelectorAll("button[data-pkg]").forEach(el => el.onclick = () => { const p = el.dataset.pkg; allow("Play Store में " + p + " का पेज खोलूँ? (इंस्टॉल आप खुद दबाएँगे — फ़्री)", () => A.openUrl("https://play.google.com/store/apps/details?id=" + p)); });
    b.querySelectorAll("button[data-rv]").forEach(el => el.onclick = () => { const t = T.find(x => x.id === el.dataset.rv); if (t){ el.disabled = true; review(t); } });
    const cw = $c("cnWatch"); if (cw) cw.onchange = () => { put("hub_watch", cw.checked ? "1" : "0"); toast(cw.checked ? "⏰ हर 30 मिनट जाँच चालू" : "⏰ जाँच बंद"); };
    b.querySelectorAll("button[data-rate]").forEach(el => el.onclick = () => { setRate(el.dataset.rate); draw(); try { A.speak && A.speak("यह नई रफ़्तार है"); } catch(e) {} });
  }
  let iv = null;
  function open(t){ open_ = true; if (t) tab = t; box.style.display = "flex"; draw(); clearInterval(iv); iv = setInterval(() => { if (!document.hidden) draw(); }, 2000); if (tab === "health" && !+S("conn_at", "0")) testAll(false); }
  function close(){ open_ = false; box.style.display = "none"; clearInterval(iv); }
  box.querySelectorAll("#cnTabs button").forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  $c("cnX").onclick = close;
  $c("cnChk").onclick = () => { tab = "health"; testAll(false); };
  $c("cnTest").onclick = () => { tab = "dash"; selfTest(); };
  $c("cnRep").onclick = () => { const r = report(); close(); addAnswer(r);
    const d = add("a", "⬇️ रिपोर्ट फ़ाइल:"); const act = document.createElement("div"); act.className = "act";
    const b = document.createElement("button"); b.textContent = "⬇️ फ़ोन में सेव"; b.onclick = () => { try { const m = A.saveBackup("30-Partner-report-" + Date.now() + ".txt", r); toast(m || "✅ सेव"); } catch(e) { toast("⚠️ सेव नहीं हुआ"); } };
    const s2 = document.createElement("button"); s2.textContent = "📤 शेयर"; s2.onclick = () => { try { A.share(r); } catch(e) {} };
    act.appendChild(b); act.appendChild(s2); d.appendChild(act); };
  $c("cnSend").onclick = () => {
    const bads = LIST.filter(c => R[c.k] && R[c.k].s === "bad"), fails = T.filter(t => t.st === "failed").length;
    if (!bads.length && !fails) return toast("कोई खराबी नहीं — भेजने की ज़रूरत नहीं");
    allow("यह रिपोर्ट Claude को भेजूँ, ताकि वह ठीक करे? (चाबी/Token नहीं जाएगा)", async () => {
      const r = await window.claudeSend("30% Partner (Dip रिपो, ai-apk) के खराब कनेक्टर/रुके काम ठीक करो — पुराने कनेक्टर, डेटा, लॉगिन, ऐप पहचान मत बदलो:\n" + report());
      add(r === "ok" ? "a" : "e", r === "ok" ? "✅ रिपोर्ट Claude को भेज दी" : "⚠️ नहीं गई — ⚙️ में GitHub Token देखें"); });
  };
  // सॉफ़्टवेयर पेज के ऊपर 🔌 बटन
  try { const re = $c("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "🔌"; b.title = "कनेक्टर हब"; b.onclick = () => open("dash"); re.parentNode.insertBefore(b, re); } } catch(e) {}

  // हुक्म: "डैशबोर्ड" / "कनेक्टर जाँचो" / "कनेक्टर रिपोर्ट" / "कनेक्टर टेस्ट"
  const RX = /^\s*(कनेक्टर|connectors?|डैशबोर्ड|dashboard|हब)\s*(जाँचो|जांचो|जाँच|जांच|चेक|check|टेस्ट|test|स्थिति|status|पेज|page|रिपोर्ट|report|दिखाओ|खोलो)?\s*(करो)?\s*[।.!?]?\s*$/i;
  if (fn("localCmd")){ const o = localCmd; window.localCmd = function(t){
    if (/^\s*(लगातार|हमेशा)\s*(सुनो|सुनते\s*रहो)\s*$/i.test(t || "")){ add("u", t); try { setHf(true); } catch(e) {} add("a", "🙌 लगातार सुन रहा हूँ — हर जवाब के बाद फिर सुनूँगा। रोकना हो तो बोलें: बस"); return true; }
    if (RX.test(t || "")){ add("u", t);
      if (/रिपोर्ट|report/i.test(t)) testAll(false).then(() => addAnswer(report()));
      else if (/टेस्ट|test/i.test(t)) { open("dash"); selfTest(); }
      else if (/जाँच|जांच|चेक|check|स्थिति|status/i.test(t)) { open("health"); testAll(false); }
      else open("dash");
      if (cur) cur.by = ["partner"]; return true; }
    return o.apply(this, arguments); }; }

  // ⏰ रिमाइंडर गाइड (बॉस 2-12): हर 30 मिनट सारे कनेक्टर की जाँच — ऐप खुला/पीछे चालू हो तब; हर बार ~10 KB डेटा
  //    कोई कनेक्टर खराब हुआ या फिर ठीक हुआ → सिर्फ़ उसी बदलाव की एक बार सूचना (बार-बार नहीं)
  const watchOn = () => S("hub_watch", "1") === "1";
  const ALT = {gem1: "चाबी 2 अपने-आप चलती है (दूसरी Google ID वाली हो तो); फिर भी न चले तो ChatGPT अपने-आप", gem2: "चाबी 1 चलती रहेगी", media: "नेट/सीमा न हो तो 'बिना नेट पढ़ो' (ML Kit)",
    ocr: "नेट हो तो Gemini से पढ़ना", gh: "हुक्म Claude ऐप में कॉपी करके (⚡ अभी)", mc: "MASTER CONNECTOR वेब: thakurdip881-cloud.github.io/master-connector", sites: "Claude अगली जाँच में ठीक करेगा (हर 2 घंटे)",
    auto: "MacroDroid (फ़्री)", wa: "WhatsApp वेब (web.whatsapp.com)", tg: "Telegram वेब (web.telegram.org)", fb: "Facebook Lite या m.facebook.com", chrome: "फ़ोन का कोई भी ब्राउज़र",
    voice: "लिखकर हुक्म", income: "💰 में बॉट की जगह Telegram ऐप से भेजना (अपने-आप)", remote: "RustDesk (फ़्री, open-source)"};
  async function watch(){
    if (!watchOn() || running || (A && A.online && !A.online())) return;
    if (Date.now() - +S("conn_at", "0") < 29 * 60000) return;
    const before = {}; LIST.forEach(c => { if (R[c.k]) before[c.k] = R[c.k].s; });
    await testAll(true);
    const broke = LIST.filter(c => R[c.k] && R[c.k].s === "bad" && before[c.k] && before[c.k] !== "bad");
    const fixed = LIST.filter(c => R[c.k] && R[c.k].s === "ok" && before[c.k] === "bad");
    const H = J("hub_hist", []); H.unshift({at: Date.now(), ok: LIST.filter(c => R[c.k] && (R[c.k].s === "ok" || R[c.k].s === "off")).length, bad: LIST.filter(c => R[c.k] && R[c.k].s === "bad").map(c => c.n)}); put("hub_hist", JSON.stringify(H.slice(0, 48)));
    if (broke.length){ try { toast("🔴 " + broke.map(c => c.n).join(", ") + " — काम नहीं कर रहा (बोलें: कनेक्टर जाँचो)"); } catch(e) {}
      try { add("e", "⏰ 30 मिनट वाली जाँच: " + broke.map(c => c.i + " " + c.n + " — " + R[c.k].m + (R[c.k].fix ? " 👉 " + R[c.k].fix : "") + (ALT[c.k] ? "\n   🔁 तब तक फ़्री विकल्प: " + ALT[c.k] : "")).join("\n")); } catch(e) {} }
    if (fixed.length){ try { toast("🟢 फिर ठीक: " + fixed.map(c => c.n).join(", ")); } catch(e) {} }
    bus.emit("watch", {broke: broke.map(c => c.k), fixed: fixed.map(c => c.k)});
  }
  setInterval(() => { if (!document.hidden) watch(); }, 5 * 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(watch, 3000); });

  // दिन में 1 बार चुपचाप जाँच; खराबी मिले तो एक बार छोटी सूचना
  setTimeout(() => { if (Date.now() - +S("conn_at", "0") < 24 * 3600e3 || (A && A.online && !A.online())) return;
    testAll(true).then(() => { const n = LIST.filter(c => R[c.k].s === "bad").length; if (n) toast("🔌 " + n + " कनेक्टर खराब — बोलें: कनेक्टर जाँचो"); }); }, 20000);

  // बाहर के लिए (ग्राहक AI, सॉफ़्टवेयर पेज, आगे के कनेक्टर इसी से जुड़ें)
  window.DipHub = {list: () => LIST.map(c => ({k: c.k, i: c.i, n: c.n})), res: () => R, on: bus.on, emit: bus.emit, route, cap: () => CAP.map(c => ({k: c.k, n: c.n, can: c.can})), tasks: () => T.slice(), ctx: () => J("hub_ctx", []), open, testAll, selfTest, report, review, dataLog: () => DL.slice()};
  window.DipConn = window.DipHub;
})();

/* 🎤 एक टैप = 90 सेकंड लगातार सुनना (हुक्म 20261202-1308-926)
   🎤 एक बार दबाएँ → 90 सेकंड तक बार-बार सुनता है, हर हुक्म करता है, जवाब बोलता है, फिर सुनता है।
   बीच में रोकना: 🎤 फिर दबाएँ या बोलें "बस"। हाथ-मुक्त (🙌) बटन पहले जैसा ही है। */
(function(){
  try {
    const mb = document.getElementById("micBtn"); if (!mb) return;
    try { if (localStorage.getItem("hf90") === "1"){ localStorage.removeItem("hf90"); setHf(false, true); } } catch(e) {}
    let until = 0, tI = null, tO = null;
    const bg = mb.style.background;
    function stop90(why){
      if (!until) return; until = 0; clearInterval(tI); clearTimeout(tO);
      try { localStorage.removeItem("hf90"); } catch(e) {}
      if (hf) setHf(false, true);
      mb.textContent = "🎤"; mb.style.background = bg;
      try { setWork("partner", why || "🎤 सुनना बंद"); } catch(e) {}
    }
    function start90(){
      until = Date.now() + 90000;
      try { localStorage.setItem("hf90", "1"); } catch(e) {}
      setHf(true, true); vOpen = false; listen();
      mb.style.background = "#c62828";
      const tick = () => { if (!hf) return stop90("🎤 सुनना बंद"); mb.textContent = "⏹ " + Math.max(0, Math.ceil((until - Date.now()) / 1000)); };
      tick(); tI = setInterval(tick, 1000);
      tO = setTimeout(() => stop90("🎤 90 सेकंड पूरे — सुनना बंद"), 90000);
      try { setWork("partner", "🎤 90 सेकंड लगातार सुन रहा हूँ — रोकना हो तो 🎤 दबाएँ या बोलें: बस"); } catch(e) {}
      try { toast("🎤 90 सेकंड सुन रहा हूँ — बोलते रहिए"); } catch(e) {}
    }
    mb.onclick = () => { if (until) stop90(); else if (hf){ vOpen = false; listen(); } else start90(); };
    const oN = window.onVoiceNone;
    window.onVoiceNone = function(){
      if (until && Date.now() < until){ vOpen = false; hfMiss = 0; setTimeout(() => { try { if (until && !busy) listen(); } catch(e) {} }, 500); return; }
      return oN && oN.apply(this, arguments);
    };
    window.DipMic90 = {start: start90, stop: stop90, on: () => !!until};
  } catch(e) {}
})();

/* 🔌 बॉस 5-12: 5 Java कनेक्टर हुक्म से + 🔎 फ़्री कनेक्टर साइट (MCP Registry)
   बोलें: "वीडियो कॉल" / "राजू को वीडियो कॉल" · "फ़ाइल पढ़ो" · "स्क्रीन शेयर चालू" / "स्क्रीन पढ़ो" / "स्क्रीन शेयर बंद"
          "रिमोट मदद" (पहले वाला — अब Java कनेक्टर से) · "फ़्री कनेक्टर खोजो telegram" / "कनेक्टर साइट"
   भेजना/पोस्ट/पैसा कुछ अपने-आप नहीं — बटन आप दबाते हैं. स्क्रीन फ़्रेम फ़ोन में ही रहता है. */
(function(){
  if (window.DipJava) return;
  const has = n => { try { return !!(A && A[n]); } catch(e) { return false; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const sw = (k, t, live) => { try { setWork(k, t, live); } catch(e) {} };
  const btns = (d, list) => { if (!d) return; const act = document.createElement("div"); act.className = "act";
    list.forEach(([t, f]) => { const b = document.createElement("button"); b.textContent = t; b.onclick = f; act.appendChild(b); }); d.appendChild(act); };
  const copy = t => { try { A.setClip(t); toast("📋 कॉपी हो गया"); } catch(e) {} };
  const OLD = "⚠️ यह सुविधा नए संस्करण में है — 30% Partner अपडेट करें";

  // 🎥 LIVE-VIDEO (Jitsi, फ़्री, खाता नहीं)
  function videoCall(name){
    if (!has("jvRoom")) return add("e", OLD);
    const url = A.jvRoom("DIP"), msg = A.jvInvite(name || "", url);
    const d = add("a", "🎥 वीडियो कॉल का लिंक तैयार" + (name ? " — " + name : "") + "\n\n" + url + "\n\n1) 📋 कॉपी या 🟢 WhatsApp से भेजें (भेजें आप दबाएँ)\n2) 🎥 कॉल खोलें");
    btns(d, [["📋 लिंक कॉपी", () => copy(url)], ["🟢 WhatsApp", () => A.openUrl("https://wa.me/?text=" + encodeURIComponent(msg))], ["🎥 कॉल खोलें", () => { if (!A.jvOpen(url)) add("e", "⚠️ कॉल नहीं खुली"); }]]);
    sw("partner", "🎥 वीडियो कॉल लिंक तैयार ✅");
  }
  // 📁 FILE-ACCESS — चुनी फ़ाइल पढ़ना (हटाना/बदलना नहीं)
  window.onJFile = (name, text, err) => {
    if (err) return add("e", "⚠️ फ़ाइल नहीं पढ़ी: " + err);
    const t = String(text || "").trim(); if (!t) return add("a", "📁 " + name + " — इसमें पढ़ने लायक लिखा हुआ नहीं मिला (फ़ोटो/वीडियो हो तो उसे 📎 से जोड़ें)");
    const d = add("a", "📁 " + name + "\n\n" + t.slice(0, 3000) + (t.length > 3000 ? "\n\n… (" + t.length + " अक्षर — पूरा 📋 कॉपी से)" : ""));
    btns(d, [["📋 पूरा कॉपी", () => copy(t)]]); sw("files", "📁 फ़ाइल पढ़ी ✅");
  };
  // 🖼️ SCREEN-SHARE — स्क्रीन पढ़ना (ML Kit, बिना नेट)
  window.onSS = (on, why) => { sw("partner", on ? "🖼️ स्क्रीन शेयर चालू — किसी भी ऐप में 🫧 दबाकर बोलें: स्क्रीन पढ़ो" : "🖼️ स्क्रीन शेयर बंद"); toast(on ? "🖼️ स्क्रीन शेयर चालू" : "🖼️ स्क्रीन शेयर बंद" + (why && why !== "बंद" ? " (" + why + ")" : "")); };
  function screenRead(){
    if (!has("ssGrab")) return add("e", OLD);
    if (!A.ssOn()){ A.ssStart(); return add("a", "🖼️ पहले स्क्रीन शेयर चालू करना है — Android की खिड़की में \"Start now / अभी शुरू करें\" दबाएँ।\nफिर जिस ऐप को पढ़वाना है उसे खोलें → 🫧 दबाकर बोलें: स्क्रीन पढ़ो"); }
    if (!A.ssGrab()) return add("a", "🖼️ स्क्रीन अभी आई नहीं — 3 सेकंड बाद फिर बोलें: स्क्रीन पढ़ो");
    setTimeout(() => { try { askMedia("बिना नेट पढ़ो"); } catch(e) {} }, 400);
  }
  // 🔎 फ़्री कनेक्टर साइट — Official MCP Registry (फ़्री, खाता नहीं)
  const REG = "https://registry.modelcontextprotocol.io";
  const HI = {"टेलीग्राम": "telegram", "व्हाट्सएप": "whatsapp", "वॉट्सऐप": "whatsapp", "यूट्यूब": "youtube", "फ़ेसबुक": "facebook", "फेसबुक": "facebook", "इंस्टाग्राम": "instagram",
    "जीमेल": "gmail", "ईमेल": "email", "मेल": "email", "ड्राइव": "drive", "गूगल": "google", "फ़ाइल": "file", "फाइल": "file", "वीडियो": "video", "फ़ोटो": "image", "फोटो": "image",
    "कैलेंडर": "calendar", "शीट": "sheets", "गिटहब": "github", "पीडीएफ": "pdf", "नक्शा": "maps", "मौसम": "weather", "अनुवाद": "translate", "आवाज़": "voice", "आवाज": "voice", "खोज": "search"};
  async function regSearch(q){
    let s = String(q || "").trim(); Object.entries(HI).forEach(([h, e]) => { s = s.split(h).join(" " + e + " "); });
    s = s.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
    if (!s){ const d = add("a", "🔎 फ़्री कनेक्टर साइट (Official MCP Registry)\n" + REG + "\n\nकाम का नाम साथ बोलें, जैसे: फ़्री कनेक्टर खोजो टेलीग्राम");
      return btns(d, [["🔗 साइट खोलें", () => A.openUrl(REG)], ["📋 कॉपी", () => copy(REG)]]); }
    const w = add("a", "🔎 \"" + s + "\" के फ़्री कनेक्टर खोज रहा हूँ…"); w.classList.add("dots");
    const r = await http("GET", REG + "/v0/servers?version=latest&limit=8&search=" + encodeURIComponent(s), ""); w.remove();
    if (r.c !== 200 || !r.b || !Array.isArray(r.b.servers)) return add("e", r.c === 0 ? "⚠️ नेट नहीं — बाद में फिर बोलें" : "⚠️ कनेक्टर साइट ने जवाब नहीं दिया (" + r.c + ")");
    const L = r.b.servers.map(x => x && x.server).filter(Boolean);
    if (!L.length) return add("a", "🔎 \"" + s + "\" का कोई कनेक्टर नहीं मिला — दूसरा शब्द बोलें");
    add("a", "🔎 \"" + s + "\" के " + L.length + " कनेक्टर मिले (Official MCP Registry)\n⚠️ ये Claude/AI से जुड़ते हैं। कुछ की अपनी साइट पर पैसे लग सकते हैं — जोड़ना सिर्फ़ आपकी ✅ हाँ से।");
    L.forEach((x, i) => { const link = x.websiteUrl || (x.repository && x.repository.url) || REG;
      const d = add("a", (i + 1) + ". " + (x.title || x.name) + "\n" + String(x.description || "").slice(0, 140) + "\n" + (x.remotes && x.remotes.length ? "🌐 लिंक से जुड़ता है" : "📦 इंस्टॉल वाला") + "\n" + link);
      btns(d, [["🔗 खोलें", () => A.openUrl(link)], ["📋 कॉपी", () => copy((x.title || x.name) + "\n" + link)]]); });
    sw("partner", "🔎 फ़्री कनेक्टर: " + L.length + " मिले ✅");
  }

  // 👷 MASTER CONNECTOR इसी ऐप में (बॉस 5-12)
  function openMc(){ if (!has("openMc")) return add("e", OLD); A.openMc(); sw("masterconnector", "👷 मास्टर कनेक्टर खुला (इसी ऐप में)"); }
  try { const H = document.querySelector("header"); if (H && has("openMc") && !document.getElementById("mcHB")){ const b = document.createElement("button");
    b.className = "ib hb"; b.id = "mcHB"; b.style.cssText = "border-color:#f59e0b;color:#fcd34d"; b.innerHTML = "🏢<br><small>मास्टर कनेक्टर</small>"; b.onclick = openMc;
    H.insertBefore(b, document.getElementById("bubHB") || document.getElementById("hbEdit") || null); } } catch(e) {}
  const CMD = [
    [/^\s*(?:मास्टर|master)\s*(?:कनेक्टर|connector|पैनल|panel|ऐप|app)?\s*(?:खोलो|खोल\s*दो|दिखाओ|open|चलाओ)?\s*[।.!?]?\s*$/i, () => openMc()],
    [/^\s*(?:(.+?)\s+को\s+)?(?:वीडियो|विडियो|video)\s*(?:कॉल|काल|call)\s*(?:करो|लगाओ|बनाओ|का\s*लिंक|लिंक)?\s*[।.!?]?\s*$/i, m => videoCall((m[1] || "").trim())],
    [/^\s*(?:फ़ाइल|फाइल|file)\s*(?:पढ़ो|पढो|खोलकर\s*पढ़ो|read)\s*[।.!?]?\s*$/i, () => has("jfPick") ? A.jfPick("*/*") : add("e", OLD)],
    [/^\s*(?:स्क्रीन|screen)\s*(?:शेयर|share)\s*(?:चालू|शुरू|on|start)\s*(?:करो)?\s*[।.!?]?\s*$/i, () => { if (!has("ssStart")) return add("e", OLD); A.ssStart(); add("a", "🖼️ Android की खिड़की में \"Start now / अभी शुरू करें\" दबाएँ। स्क्रीन फ़ोन में ही रहती है, कहीं नहीं जाती। बंद: सूचना-पट्टी में 🔴 या बोलें: स्क्रीन शेयर बंद"); }],
    [/^\s*(?:स्क्रीन|screen)\s*(?:शेयर|share)\s*(?:बंद|off|stop)\s*(?:करो)?\s*[।.!?]?\s*$/i, () => { if (has("ssStop")) A.ssStop(); add("a", "🖼️ स्क्रीन शेयर बंद"); }],
    [/^\s*(?:स्क्रीन|screen)\s*(?:पढ़ो|पढो|पढ़कर\s*बताओ|read)\s*[।.!?]?\s*$/i, () => screenRead()],
    [/^\s*(?:फ़्री|फ्री|free|मुफ़्त|मुफ्त)?\s*(?:कनेक्टर|connector)\s*(?:साइट|site|खोजो|खोज|ढूँढो|ढूंढो|search)\s*[:：-]?\s*(.*)$/i, m => regSearch(m[1])]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ const m = String(t || "").match(rx); if (m){ add("u", t); try { f(m); } catch(e) { add("e", "⚠️ " + e); } return true; } }
    return o.apply(this, arguments); }; }
  window.DipJava = {videoCall, screenRead, regSearch, openMc};
})();
