/* 🤖 बॉस 5-12: पूरा ऑटो सिस्टम — इसी 30% Partner में (नया ऐप नहीं, सब फ़्री)
   1) "पूरी रिपोर्ट सुनाओ" → A से Z: संस्करण, नेट, हर पेज/बटन, हर कनेक्टर (ठीक/खराब + रफ़्तार), हर चैनल, आज का काम, गलतियाँ — बोलकर + Telegram पर
   2) खुद ठीक होना: जो फ़ोन में ही ठीक हो सकता है (चाबी 2 पर जाना, मास्टर कनेक्टर जुड़ाव ताज़ा, मॉडल सूची, तैरता बटन, अटका काम) — अपने-आप
   3) जो खुद ठीक न हो → एक बार बोलकर + Telegram पर: "बॉस, मेरी यह कमी है — ऐसे ठीक होगी" (दिन में एक बार, बार-बार नहीं)
   4) "ऐप ठीक करो / कंटिन्यू" → पहले खुद ठीक करता है; Claude को सिर्फ़ तभी जब ऐप के कोड में गलती हो
   बोलें: "पूरी रिपोर्ट सुनाओ" · "खुद को ठीक करो" · "कमियाँ बताओ" */
(function(){
  if (window.DipAuto) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const IC = {ok: "✅", bad: "❌", warn: "⚠️", off: "➖"};
  const say = t => { try { if (A && A.speak) A.speak(t); } catch(e) {} };
  const sw = t => { try { setWork("partner", t); } catch(e) {} };
  const today = () => new Date().toISOString().slice(0, 10);
  const sec = ms => ms == null ? "" : ms < 1000 ? " · " + ms + " ms" : " · " + (ms / 1000).toFixed(1) + " सेकंड";
  const ver = () => { try { return A.version ? A.version() : "?"; } catch(e) { return "?"; } };
  const online = () => { try { return !(A && A.online && !A.online()); } catch(e) { return true; } };

  // ===== ✈️ मालिक को Telegram — MASTER CONNECTOR वाले बॉट से (वही बॉट जिससे आप पहले से जुड़े हैं; दोनों आपस में नहीं टकराते) =====
  // 30% Partner संदेश Firebase (pAlert) में रखता है → GitHub पर चलने वाला बॉट 1 मिनट के अंदर आपके Telegram पर भेजकर हटा देता है. फ़्री.
  async function tgBoss(text){
    if (typeof mcOn !== "function" || !mcOn()) return "nomc";
    const tk = await mcToken(); if (!tk) return "net";
    const r = await http("POST", "https://firestore.googleapis.com/v1/projects/" + MC.proj + "/databases/(default)/documents/pAlert", tk,
      {fields: {text: {stringValue: String(text).slice(0, 3900)}, at: {timestampValue: new Date().toISOString()}}});
    return r.c === 200 ? "ok" : r.c === 0 ? "net" : "fail";
  }
  // 🟢 बॉस 5-12: WhatsApp पर भी — आपके अपने नंबर पर (✋ हाथ चालू हो तो "भेजें" अपने-आप दबता है). सिर्फ़ जब आप हुक्म दें,
  // ताकि गाड़ी चलाते/दूसरा काम करते समय WhatsApp अपने-आप ऊपर न खुले. अपने-आप वाली सूचनाएँ Telegram पर.
  function waBoss(text){
    try {
      const n = S("own_wa", "919136063435"), u = "https://wa.me/" + n + "?text=" + encodeURIComponent(String(text).slice(0, 3000));
      const hand = !!(A.handOn && A.handOn()); if (hand && A.waPkg && A.waPkg()) A.armSend(A.waPkg(), true);
      if (!(A.openWa && A.openWa(u))) A.openUrl(u);
      return hand ? "🟢 WhatsApp पर अपने-आप भेज रहा हूँ" : "🟢 WhatsApp खुल गया — बस 'भेजें' दबाएँ (✋ हाथ चालू करें तो अपने-आप जाएगा)";
    } catch(e) { return "🟢 WhatsApp नहीं खुला"; }
  }
  const tgNote = r => r === "ok" ? "✈️ Telegram पर भेज दिया (1 मिनट के अंदर पहुँचेगा)" : r === "nomc" ? "✈️ Telegram नहीं गया — ⚙️ में मास्टर कनेक्टर जुड़ा नहीं है" : r === "net" ? "✈️ Telegram नहीं गया (नेट) — नेट आते ही फिर भेजूँगा" : "✈️ Telegram नहीं गया";

  // ===== 🛠️ खुद ठीक होना =====
  let healing = false;
  async function heal(){
    if (healing || !window.DipHub) return {fixed: [], left: [], R: {}};
    healing = true; const fixed = [];
    try {
      try { const h = healthCheck(true); (h.fixed || []).forEach(f => fixed.push(f)); } catch(e) {}
      let R = await DipHub.testAll(true);
      const bad = k => R[k] && (R[k].s === "bad" || R[k].s === "warn");
      if (bad("gem1") && R.gem2 && R.gem2.s === "ok"){ try { keyIdx = 1; fixed.push("Gemini चाबी 1 नहीं चल रही — चाबी 2 पर चला दिया"); } catch(e) {} }
      if (bad("mc") && typeof mcOn === "function" && mcOn() && typeof mcToken === "function"){ try { put("mc_exp", "0"); await mcToken(); fixed.push("मास्टर कनेक्टर का जुड़ाव ताज़ा किया"); } catch(e) {} }
      if (bad("media") && typeof refreshModels === "function"){ try { await refreshModels(true); fixed.push("Gemini के चालू मॉडल की सूची ताज़ा की"); } catch(e) {} }
      if (R.bubble && R.bubble.s !== "ok" && S("bub_on", "0") === "1" && A.bubble){ try { if (A.bubble(true)) fixed.push("तैरता बटन फिर चालू किया"); } catch(e) {} }
      if (fixed.length && online()) R = await DipHub.testAll(true);
      fixed.forEach(f => { try { healLog("🤖 " + f); } catch(e) {} });
      const names = {}; DipHub.list().forEach(c => names[c.k] = c.i + " " + c.n);
      const left = Object.keys(R).filter(k => names[k] && (R[k].s === "bad" || R[k].s === "warn")).map(k => ({k, n: names[k], m: R[k].m, fix: R[k].fix || ""}));
      return {fixed, left, R};
    } finally { healing = false; }
  }
  const leftTxt = L => L.map((x, i) => (i + 1) + ". " + x.n + " — " + x.m + (x.fix ? "\n   👉 " + x.fix : "")).join("\n");

  // ===== 🔔 कमियाँ बताना: बोलकर + Telegram (हर कमी दिन में सिर्फ़ एक बार) =====
  async function tellIssues(left, force){
    const sent = J("auto_told", {}), d = today();
    const fresh = force ? left : left.filter(x => sent[x.k + "|" + x.m] !== d);
    if (!fresh.length) return;
    fresh.forEach(x => sent[x.k + "|" + x.m] = d); put("auto_told", JSON.stringify(sent));
    const t = "बॉस, मेरे पास ये कमियाँ आ रही हैं, इन्हें ठीक करें:\n" + leftTxt(fresh);
    if (!document.hidden) say(t.replace(/👉/g, "ठीक करने का तरीका:"));
    const r = await tgBoss("🤖 30% Partner (" + ver() + ")\n" + t);
    if (!force) waQueue(t);
    let wn = ""; if (force && !document.hidden) wn = "\n" + waBoss("🤖 30% Partner (" + ver() + ")\n" + t);
    try { add("a", "🔔 " + t + "\n\n" + tgNote(r) + wn); } catch(e) {}
  }

  // ===== 📋 A से Z पूरी रिपोर्ट =====
  async function fullReport(){
    const w = add("a", "📋 पूरी जाँच कर रहा हूँ — हर कनेक्टर, हर पेज, हर चैनल"); w.classList.add("dots"); sw("📋 पूरी रिपोर्ट बना रहा हूँ…");
    const t0 = Date.now(); const {fixed, left, R} = await heal(); const took = Date.now() - t0; w.remove();
    const L = DipHub.list(), ok = L.filter(c => R[c.k] && R[c.k].s === "ok").length;
    const pages = [...document.querySelectorAll("header .hb")].map(b => b.textContent.replace(/\s+/g, " ").trim()).filter(x => x && !/क्रम बदलें|हो गया/.test(x));
    const T = (DipHub.tasks() || []).filter(x => x.at >= new Date().setHours(0, 0, 0, 0));
    const errs = J("err_log", []), heals = J("heal_log", []);
    const dToday = new Date().toLocaleDateString("hi-IN");
    const eT = errs.filter(x => String(errStr(x)).includes(dToday)), hT = heals.filter(x => String(x).includes(dToday));
    const slow = L.filter(c => R[c.k] && R[c.k].ms > 5000).map(c => c.n);
    const txt = [
      "📋 30% Partner — A से Z पूरी रिपोर्ट", new Date().toLocaleString("hi-IN"), "",
      "🅰️ ऐप: संस्करण " + ver() + " · नेट " + (online() ? "चालू ✅" : "बंद ❌") + " · पूरी जाँच " + (took / 1000).toFixed(1) + " सेकंड में",
      "", "🅱️ पेज और बटन (" + pages.length + "):", pages.map((p, i) => (i + 1) + ". " + p).join("\n"),
      "", "🅲 कनेक्टर और चैनल — " + ok + " / " + L.length + " ठीक:",
      L.map(c => { const x = R[c.k]; return x ? IC[x.s] + " " + c.i + " " + c.n + " — " + x.m + sec(x.ms) : "➖ " + c.i + " " + c.n + " — जाँच नहीं हुई"; }).join("\n"),
      slow.length ? "\n🐢 धीमे (5 सेकंड से ज़्यादा): " + slow.join(", ") : "\n⚡ रफ़्तार: सब 5 सेकंड के अंदर",
      "", "🅳 आज का काम: हुक्म " + T.length + " · पूरे " + T.filter(x => x.st === "done").length + " · रुके " + T.filter(x => x.st === "failed").length,
      "", "🅴 अपने-आप ठीक किया: " + (fixed.length ? fixed.join(" · ") : (hT.length ? hT.length + " बार आज" : "कुछ खराब नहीं मिला")),
      "🅵 आज की गलतियाँ: " + (eT.length ? eT.length : "कोई नहीं"),
      "", left.length ? "⚠️ जो मैं खुद ठीक नहीं कर पाया (आपको बताना ज़रूरी):\n" + leftTxt(left) : "✅ कोई कमी नहीं — सब चालू है"
    ].join("\n");
    addAnswer(txt, true);
    // 🔊 बोलकर (छोटा सार) — लंबी सूची स्क्रीन पर
    say("बॉस, पूरी रिपोर्ट। ऐप संस्करण " + ver() + "। " + pages.length + " पेज और बटन हैं। " + L.length + " कनेक्टर में से " + ok + " ठीक चल रहे हैं। " +
      (fixed.length ? "मैंने खुद ठीक किया: " + fixed.join("। ") + "। " : "") +
      (left.length ? "ये ठीक नहीं हैं: " + left.map(x => x.n.replace(/^\S+\s/, "") + ", " + x.m).join("। ") + "।" : "कोई कमी नहीं, सब चालू है।") +
      " आज " + T.length + " हुक्म मिले।");
    const r = await tgBoss(txt); add("a", tgNote(r));
    setTimeout(() => { if (!document.hidden) add("a", waBoss(txt)); }, 12000);   // बोलना शुरू होने के बाद sw(left.length ? "📋 रिपोर्ट तैयार — " + left.length + " कमी" : "📋 रिपोर्ट तैयार ✅ सब ठीक");
    if (left.length) { const sent = J("auto_told", {}); left.forEach(x => sent[x.k + "|" + x.m] = today()); put("auto_told", JSON.stringify(sent)); }
  }

  // ===== 🧭 "ऐप ठीक करो / कंटिन्यू / अपडेट करो" → पहले खुद, फिर ज़रूरत हो तभी Claude =====
  async function fixFirst(t, label){
    add("u", label || t); const w = add("a", "🛠️ पहले खुद ठीक कर रहा हूँ…"); w.classList.add("dots"); sw("🛠️ खुद ठीक कर रहा हूँ…");
    try { const n = await updateCheck(false); if (n){ w.remove(); doUpdate(n); return; } } catch(e) {}
    const {fixed, left} = await heal(); w.remove();
    const errs = J("err_log", []), since = +S("cl_err_sent", "0") || 0, newErr = errs.length > since ? errs.slice(since).slice(-8) : [];
    add("a", "🛠️ " + (fixed.length ? "मैंने खुद ठीक किया:\n• " + fixed.join("\n• ") : "फ़ोन में ठीक करने लायक कुछ खराब नहीं मिला") +
      (left.length ? "\n\n⚠️ ये आपकी तरफ़ से ठीक होंगे:\n" + leftTxt(left) : ""));
    if (left.length) tellIssues(left, true);
    if (newErr.length || (typeof APP_RX !== "undefined" && APP_RX.test(t) && /बनाओ|जोड़ो|feature|फ़ीचर|बटन|पेज/i.test(t))){
      put("cl_err_sent", String(errs.length));
      claudeAsk(fixRequest() + (t ? "\nबॉस का हुक्म: " + t : ""), "🛠️ कोड की गलती/नया काम → Claude");
    } else if (!left.length){ add("a", "✅ सब ठीक चल रहा है — Claude को भेजने की ज़रूरत नहीं पड़ी"); say("बॉस, सब ठीक चल रहा है। मैंने खुद जाँच ली।"); }
  }
  try { window.selfUpdate = t => fixFirst(t || "", "🔄 ऐप/सिस्टम अपडेट करो"); } catch(e) {}

  // ===== हुक्म =====
  const CMD = [
    [/(रेफ़र|रेफर|refer|रेफ़रल|रेफरल)\s*(लिंक|link)|(ग्राहक|customer)\s*(लिंक|link)/i, (m, t) => referLink(t)],
    [/^\s*(?:मुझे\s*)?(?:पूरी|पूरा|सारी|a\s*to\s*z|ए\s*टू\s*ज़?जेड|A\s*से\s*Z)\s*(?:की\s*)?(?:रिपोर्ट|जानकारी|हाल|डेटा)\s*(?:सुनाओ|बताओ|दो|दिखाओ|भेजो)?\s*[।.!?]?\s*$/i, () => fullReport()],
    [/^\s*(?:कंटिन्यू|कन्टिन्यू|continue|ऐप\s*पूरा\s*ठीक\s*करो|कमियाँ\s*ठीक\s*करो|खुद\s*को\s*ठीक\s*करो|अपने\s*आप\s*(?:को\s*)?ठीक\s*करो|ख़ुद\s*को\s*ठीक\s*करो)\s*[।.!?]?\s*$/i, (m, t) => fixFirst(t)],
    [/^\s*(?:अपनी\s*)?(?:कमियाँ|कमियां|कमी|इशू|issues?)\s*(?:बताओ|सुनाओ|क्या\s*है|दिखाओ)\s*[।.!?]?\s*$/i, async (m, t) => { add("u", t); const {left} = await heal(); if (left.length) tellIssues(left, true); else { add("a", "✅ अभी कोई कमी नहीं"); say("बॉस, अभी कोई कमी नहीं है।"); } }]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ const m = String(t || "").match(rx); if (m){ if (f.length < 2) add("u", t); try { f(m, t); } catch(e) { add("e", "⚠️ " + e); } return true; } }
    return o.apply(this, arguments); }; }

  // ===== 📂 बॉस 5-12: "<पेज का नाम> खोलो" — 30% Partner का कोई भी पेज/बटन/डिब्बा बोलते ही खुले =====
  const nz = t => String(t || "").toLowerCase().replace(/[़\s\-–—:.,!?।]+/g, "").replace(/(पेज|page|वाला|वाली)/g, "");
  const OPEN_RX = /^\s*(.+?)\s*(?:वाला\s*)?(?:पेज\s*)?(?:खोलो|खोल\s*दो|खोलिए|दिखाओ|ओपन\s*करो|ओपन|open|पर\s*जाओ|में\s*जाओ)\s*[।.!?]?\s*$/i;
  function openPage(name){
    const n = nz(name); if (n.length < 2) return false;
    const els = [...document.querySelectorAll("header .hb, #modes button, #modes [data-m], #swTop button")].filter(e => e.id !== "hbEdit");
    const best = els.find(e => nz(e.textContent) === n) || els.find(e => { const t = nz(e.textContent); return t.length >= 2 && (t.includes(n) || n.includes(t)); });
    if (!best) return false;
    best.click(); sw("📂 खोला: " + best.textContent.replace(/\s+/g, " ").trim()); return true;
  }

  // ===== 🔍 बॉस 5-12: "<नाम या नंबर> ढूँढो" — वर्कर/ग्राहक का नाम, नंबर, ID, पासवर्ड (आपके मास्टर कनेक्टर से, सिर्फ़ मालिक को) =====
  const FIND_RX = /^\s*(?:(?:ढूँढो|ढूंढो|खोजो|search|find)\s+(.+?)|(.+?)\s*(?:को|का|की|के)?\s*(?:ढूँढो|ढूंढो|खोजो|search|find|(?:का|की)\s*(?:नंबर|पासवर्ड|आईडी|id|जानकारी|डिटेल)\s*(?:दो|बताओ|दिखाओ|निकालो)?))\s*[।.!?]?\s*$/i;
  async function findPerson(q, want){
    q = String(q || "").trim(); const dg = q.replace(/\D/g, ""), L = lat(q).trim();
    if (!dg && L.length < 2) return false;
    const [u, c, sx] = await Promise.all([
      mcQuery({from: [{collectionId: "users"}], select: sel("name", "mobile", "role", "active"), limit: 300}),
      mcQuery({from: [{collectionId: "tCustomers"}], select: sel("name", "mobile", "wa", "tg", "ref", "at"), limit: 500}),
      mcQuery({from: [{collectionId: "secrets"}], select: sel("pw"), limit: 300})]);
    const P = {}; (sx.rows || []).forEach(r => { if (r.pw) P[r.id] = r.pw; });
    const ok = r => { const m = String(r.mobile || r.wa || "").replace(/\D/g, ""); return (dg.length >= 4 && m.includes(dg)) || (!dg && (lat(r.name).includes(L) || (window.nameHit && nameHit(r.name, L)))); };
    const W = (u.rows || []).filter(r => r.role !== "admin" && ok(r)), C = (c.rows || []).filter(ok);
    if (!W.length && !C.length){
      // नाम हिंदी/English में अलग लिखा हो सकता है — नंबर/पासवर्ड/ID माँगा हो तो वर्करों के नाम दिखाओ, एक दबाएँ
      if (!want || dg) return false;
      add("u", "🔍 " + q); const d = add("a", "🔍 \"" + q + "\" नाम से नहीं मिला — इनमें से कौन? नाम दबाएँ:"); const act = document.createElement("div"); act.className = "act";
      (u.rows || []).filter(r => r.role !== "admin" && r.name).slice(0, 15).forEach(r => { const b = document.createElement("button"); b.textContent = r.name; b.onclick = () => { act.remove(); findPerson(r.name, true); }; act.appendChild(b); });
      d.appendChild(act); return true; }
    const names = {}; (u.rows || []).forEach(r => names[r.id] = r.name);
    const box = (title, info, copy, mob) => { const d = add("a", title + "\n" + info); const act = document.createElement("div"); act.className = "act";
      copy.forEach(([l, v]) => { if (!v) return; const b = document.createElement("button"); b.textContent = "📋 " + l; b.onclick = () => { A.setClip(v); toast(l + " कॉपी"); }; act.appendChild(b); });
      if (mob){ const b = document.createElement("button"); b.textContent = "🟢 WhatsApp"; b.onclick = () => A.openUrl("https://wa.me/91" + mob); act.appendChild(b);
        const b2 = document.createElement("button"); b2.textContent = "📞 कॉल"; b2.onclick = () => A.openUrl("tel:+91" + mob); act.appendChild(b2); }
      d.appendChild(act); };
    add("u", "🔍 " + q);
    W.slice(0, 8).forEach(r => { const mob = String(r.mobile || "").replace(/\D/g, "").slice(-10), pw = P[r.id] || "";
      box("👷 वर्कर: " + (r.name || "?") + (r.active === false ? " (बंद)" : ""), "📱 " + (mob || "—") + "\n🔑 लॉगिन ID: " + (mob || "—") + "\n🔒 पासवर्ड: " + (pw || "रिकॉर्ड में नहीं") , [["नंबर", mob], ["पासवर्ड", pw]], mob); });
    C.slice(0, 8).forEach(r => { const mob = String(r.mobile || r.wa || "").replace(/\D/g, "").slice(-10);
      box("🧑‍💼 ग्राहक: " + (r.name || "?"), "📱 " + (mob || "—") + (r.tg ? "\n✈️ " + r.tg : "") + "\n👷 वर्कर: " + (names[r.ref] || "—"), [["नंबर", mob]], mob); });
    sw("🔍 मिले: " + W.length + " वर्कर, " + C.length + " ग्राहक"); return true;
  }

  // Gemini को जाने से ठीक पहले (index.html के send से बुलाया जाता है): पेज खोलना → आदमी ढूँढना → सॉफ़्टवेयर के औज़ार
  function preSearch(x){
    x = String(x || ""); if (x === swSkip){ swSkip = ""; return false; }
    const pm = x.match(OPEN_RX); if (pm && openPage(pm[1])){ add("u", x); return true; }
    const fm = x.match(FIND_RX);
    if (fm && typeof mcOn === "function" && mcOn()){ const q = (fm[1] || fm[2] || "").trim();
      findPerson(q, /(नंबर|पासवर्ड|आईडी|\bid\b|जानकारी|डिटेल)/i.test(x)).then(ok => { if (!ok){ swSkip = x; send(x); } }).catch(() => { swSkip = x; send(x); }); return true; }
    if (!SW_RX.test(x) || !online()) return false;
    swSkip = x; sw("🔎 इस काम के असली औज़ार ढूँढ रहा हूँ (GitHub + फ़्री कनेक्टर साइट)…");
    toolSearch(x).then(ctx => { window.__nextCtx = ctx; send(x); }).catch(() => send(x)); return true;
  }

  // ===== ⏰ अपने-आप: हर 30-मिनट वाली जाँच में कोई खराब मिले → खुद ठीक करो → न हो तो बताओ =====
  let lastAuto = 0;
  try { DipHub.on("health", d => { if (healing || !d || !d.bad || !d.bad.length || Date.now() - lastAuto < 10 * 60e3) return; lastAuto = Date.now();
    setTimeout(async () => { const {left} = await heal(); const real = left.filter(x => x.k !== "net"); if (real.length && online()) tellIssues(real, false); }, 3000); }); } catch(e) {}
  // ऐप खुलते ही (दिन में एक बार) चुपचाप पूरी जाँच
  setTimeout(async () => { if (S("auto_day", "") === today() || !online()) return; put("auto_day", today());
    const {left} = await heal(); const real = left.filter(x => x.k !== "net"); if (real.length) tellIssues(real, false); }, 30000);

  // ===== 🔗 बॉस 5-12: "नगमा का रेफर लिंक WhatsApp पर भेजो" — असली लिंक मास्टर कनेक्टर से (अंदाज़ा नहीं) =====
  const TOUR = "https://thakurdip881-cloud.github.io/master-connector/tour/";
  const lat = t => String(t || "").toLowerCase().replace(/[^a-zऀ-ॿ ]/g, " ");
  async function referLink(t){
    add("u", t);
    if (typeof mcOn !== "function" || !mcOn()) return add("e", "👷 पहले ⚙️ में मास्टर कनेक्टर जोड़ें — फिर लिंक अपने-आप निकलेगा");
    const w = add("a", "🔗 वर्कर का असली लिंक निकाल रहा हूँ"); w.classList.add("dots");
    const u = await mcQuery({from: [{collectionId: "users"}], select: sel("name", "mobile", "role", "active"), limit: 300}); w.remove();
    if (u.err) return add("e", "⚠️ " + u.err);
    const ws = u.rows.filter(r => r.role !== "admin" && r.active !== false && r.name);
    const T = lat(t), hit = ws.filter(r => lat(r.name).split(/\s+/).filter(x => x.length > 2).some(x => T.includes(x)) || (window.nameHit && nameHit(r.name, T)));
    if (hit.length === 1) return sendRef(hit[0], t);
    const d = add("a", "👷 किसका लिंक? नाम दबाएँ:"); const act = document.createElement("div"); act.className = "act";
    (hit.length ? hit : ws).slice(0, 12).forEach(r => { const b = document.createElement("button"); b.textContent = r.name; b.onclick = () => { act.remove(); sendRef(r, t); }; act.appendChild(b); });
    d.appendChild(act);
  }
  async function sendRef(r, t){
    const q = await mcQuery({from: [{collectionId: "refCodes"}], where: {fieldFilter: {field: {fieldPath: "uid"}, op: "EQUAL", value: {stringValue: r.id}}}, limit: 10});
    const code = ((q.rows || []).map(x => x.id).find(x => /^\d{8}$/.test(x))) || "";
    const link = TOUR + "?ref=" + (code || r.id);
    const msg = "नमस्ते! DIP Tour & Travels में रजिस्टर करें" + (code ? " — वर्कर ID: " + code : "") + "\n" + link;
    const mob = String(r.mobile || "").replace(/\D/g, "").slice(-10);
    const d = add("a", "🔗 " + r.name + " का ग्राहक (रेफर) लिंक" + (code ? "\n🆔 वर्कर ID: " + code : "") + "\n" + link);
    const act = document.createElement("div"); act.className = "act";
    const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
    const toWorker = () => { const url = "https://wa.me/91" + mob + "?text=" + encodeURIComponent(msg); try { if (A.handOn && A.handOn() && A.waPkg && A.waPkg()) A.armSend(A.waPkg(), true); } catch(e) {} if (!(A.openWa && A.openWa(url))) A.openUrl(url); };
    mk("📋 कॉपी", () => { A.setClip(link); toast("📋 लिंक कॉपी"); });
    if (mob) mk("🟢 " + r.name + " को WhatsApp", toWorker);
    mk("📨 मुझे भेजो", () => window.msgToMe && msgToMe(r.name + " का रेफर लिंक:\n" + msg));
    d.appendChild(act);
    if (/व्हाट्स|whats/i.test(t)) setTimeout(() => { if (/मुझे|mujhe|muje|मेरे/i.test(t) || !mob) { window.msgToMe && msgToMe(r.name + " का रेफर लिंक:\n" + msg); } else toWorker(); }, 800);
    sw("🔗 " + r.name + " का असली लिंक तैयार ✅");
  }

  // ===== 🗂️ बॉस 5-12: कमियाँ/जानकारी का रिकॉर्ड WhatsApp पर भी — जब आप ऐप खोलें तब एक साथ (बीच में WhatsApp अपने-आप नहीं खुलता) =====
  function waQueue(t){ const Q = J("wa_q", []); Q.push(new Date().toLocaleString("hi-IN") + "\n" + t); put("wa_q", JSON.stringify(Q.slice(-10))); }
  function waFlush(){
    const Q = J("wa_q", []); if (!Q.length || document.hidden || Date.now() - (+S("wa_q_at", "0") || 0) < 30 * 60e3) return;
    put("wa_q", "[]"); put("wa_q_at", String(Date.now()));
    try { add("a", waBoss("🗂️ 30% Partner रिकॉर्ड (" + ver() + ")\n\n" + Q.join("\n\n—\n\n"))); } catch(e) {}
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(waFlush, 5000); });
  setTimeout(waFlush, 40000);

  // ===== 🔎 बॉस 5-12: सॉफ़्टवेयर का काम — पहले असली औज़ार ढूँढो (GitHub + फ़्री कनेक्टर साइट), फिर उन्हीं से पूरा बनाओ =====
  const SW_RX = /(कनेक्टर|connector|बॉट|bot|स्क्रिप्ट|script|कोड|code|टूल|tool|\bapi\b|ऐड\s*(चालू|एक्टिव|लगा)|चैनल\s*(में|पर)\s*(ऐड|विज्ञापन)|प्रोग्राम|सॉफ़्टवेयर\s*बना|ऑटोमेशन|automation)/i;
  const EN = {"टेलीग्राम": "telegram", "व्हाट्सएप": "whatsapp", "व्हाट्सऐप": "whatsapp", "यूट्यूब": "youtube", "फ़ेसबुक": "facebook", "फेसबुक": "facebook", "इंस्टाग्राम": "instagram",
    "चैनल": "channel", "बॉट": "bot", "विज्ञापन": "ads", "ऐड": "ads", "वीडियो": "video", "फ़ोटो": "image", "फोटो": "image", "ग्राहक": "crm", "वर्कर": "worker", "रिपोर्ट": "report",
    "मैसेज": "message", "पोस्ट": "post", "शेड्यूल": "schedule", "फ़ाइल": "file", "फाइल": "file", "शीट": "sheets", "ईमेल": "email", "कनेक्टर": "connector", "आवाज़": "voice", "अनुवाद": "translate"};
  let swSkip = "";
  async function toolSearch(t){
    let q = " " + t + " "; Object.entries(EN).forEach(([h, e]) => { q = q.split(h).join(" " + e + " "); });
    q = q.replace(/[^\x20-\x7E]/g, " ").toLowerCase().replace(/\b(karo|kar|do|de|bana|banakar|banao|mujhe|bhejo|per|par|ka|ki|ke|ek|koi|chhota|sa|aur|me|mein|hai)\b/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 5).join(" ");
    if (!q) return "";
    const L = [];
    try { const tok = typeof ghTok === "function" ? ghTok() : ""; const g = await http("GET", "https://api.github.com/search/repositories?per_page=4&sort=stars&q=" + encodeURIComponent(q + " in:name,description,topics"), tok);
      if (g.c === 200 && g.b && g.b.items) g.b.items.forEach(x => L.push("GitHub: " + x.full_name + " (★" + x.stargazers_count + ", license " + ((x.license && x.license.spdx_id) || "?") + ") — " + String(x.description || "").slice(0, 120) + " — " + x.html_url)); } catch(e) {}
    try { const r = await http("GET", "https://registry.modelcontextprotocol.io/v0/servers?version=latest&limit=3&search=" + encodeURIComponent(q.split(" ")[0]), "");
      if (r.c === 200 && r.b && r.b.servers) r.b.servers.forEach(x => { const v = x.server || {}; L.push("MCP Registry: " + (v.title || v.name) + " — " + String(v.description || "").slice(0, 100) + " — " + (v.websiteUrl || (v.repository && v.repository.url) || "")); }); } catch(e) {}
    return L.length ? "[ऐप ने ये असली, जाँचने लायक स्रोत ढूँढे (search: " + q + "). इन्हें देखकर सबसे सही, फ़्री और सुरक्षित तरीका चुनो, पूरा काम खुद करके दो, और स्रोत का नाम बताओ:]\n" + L.join("\n") : "";
  }

  // ===== 💻 बॉस 5-12: टैब वाला लाइव पेज — फ़ोन का काम टैब पर लाइव + टैब से हुक्म (Firebase pLive, सिर्फ़ मालिक, फ़्री) =====
  // टैब खुला हो (हर 30 सेकंड "मैं हूँ") तभी लाइव भेजता है; बाकी समय हर 15 सेकंड बस एक छोटी जाँच.
  const FS = () => "https://firestore.googleapis.com/v1/projects/" + MC.proj + "/databases/(default)/documents/pLive/";
  let lvOn = false, lvLines = [], lvN = 0, lvT = null, lvLastCid = S("lv_cid", ""), lvTabAt = 0;
  function lvPush(k, x){
    x = String(x || "").replace(/\s+\n/g, "\n").trim(); if (!x) return;
    const L = lvLines[lvLines.length - 1]; if (L && L.x === x) return;
    lvLines.push({k, x: x.slice(0, 1500), at: Date.now()}); lvLines = lvLines.slice(-40); lvN++;
    if (lvOn && !lvT) lvT = setTimeout(lvSend, 1500);
  }
  async function lvSend(){
    lvT = null; if (!lvOn) return; const tk = await mcToken(); if (!tk) return;
    const arr = lvLines.map(l => ({mapValue: {fields: {k: {stringValue: l.k}, x: {stringValue: l.x}, at: {integerValue: String(l.at)}}}}));
    await http("PATCH", FS() + "feed?updateMask.fieldPaths=lines&updateMask.fieldPaths=n&updateMask.fieldPaths=aliveMs", tk,
      {fields: {lines: {arrayValue: {values: arr}}, n: {integerValue: String(lvN)}, aliveMs: {integerValue: String(Date.now())}}});
  }
  async function lvPoll(){
    if (typeof mcOn !== "function" || !mcOn() || !online()) return;
    const tk = await mcToken(); if (!tk) return;
    const r = await http("GET", FS() + "tab", tk); if (r.c !== 200 || !r.b || !r.b.fields) { lvOn = false; return; }
    const f = r.b.fields, at = f.at && f.at.timestampValue ? Date.parse(f.at.timestampValue) : 0;
    const was = lvOn; lvOn = Date.now() - at < 90e3; if (lvOn && !was){ lvPush("w", "💻 टैब जुड़ गया — यहाँ का काम अब टैब पर लाइव"); lvSend(); }
    if (lvOn && Date.now() - lvTabAt > 55e3){ lvTabAt = Date.now(); lvSend(); }   // "फ़ोन चालू है" बताना
    const cid = f.cid && f.cid.stringValue, cmd = f.cmd && f.cmd.stringValue;
    if (cid && cmd && cid !== lvLastCid){ try { if (busy) return; } catch(e) {} lvLastCid = cid; put("lv_cid", cid);
      if (Date.now() - (+cid || 0) < 10 * 60e3){ try { lastVoice = false; } catch(e) {} try { $("q").value = cmd; } catch(e) {} send(cmd); } }
  }
  try { const oa = window.add; window.add = function(c, t){ const r = oa.apply(this, arguments); try { if (c === "u" || c === "a" || c === "e") lvPush(c === "u" ? "u" : "a", t); } catch(e) {} return r; }; } catch(e) {}
  try { const ow = window.setWork; window.setWork = function(k, st){ try { if (st) lvPush("w", st); } catch(e) {} return ow.apply(this, arguments); }; } catch(e) {}
  // 🪶 बॉस 6-12: ऐप पीछे हो तो जाँच 15 सेकंड की जगह 1 मिनट में (फ़ोन/नेट हल्का)
  let lvSkip = 0;
  setInterval(() => { if (!document.hidden || lvOn) lvPoll().catch(() => {}); else if (A.bubbleOn && A.bubbleOn() && (++lvSkip % 4 === 0)) lvPoll().catch(() => {}); }, 15000);
  setTimeout(() => lvPoll().catch(() => {}), 8000);

  window.DipAuto = {referLink, waQueue, toolSearch, preSearch, heal, fullReport, tgBoss, waBoss, tellIssues, fixFirst};
})();
