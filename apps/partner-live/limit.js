/* 📊 लिमिट मीटर (बॉस 2-12) — इसी 30% Partner में
   • हर Gemini जवाब यहीं से गुज़रता है (onAnswer) → ऐप की अपनी गिनती: आज / इस मिनट, चाबी-वार
     ⚠️ यह ऐप की गिनती है, Google का असली आँकड़ा नहीं (फ़्री चाबी से Google बची सीमा नहीं बताता — असली आँकड़ा: aistudio.google.com/rate-limit)
   • Google के अपने पेज के हिसाब से: सीमा "प्रोजेक्ट" पर लगती है, चाबी पर नहीं; रोज़ की सीमा Pacific समय की आधी रात को फिर भरती है
     (भारत में सर्दी में दोपहर 1:30, गर्मी में 12:30 — ऐप फ़ोन से खुद गिनता है). चाबी 2 तभी मदद करती है जब वह दूसरी Google ID/प्रोजेक्ट की हो.
   • रोज़ की सीमा (शुरू में 200, आप बदलें) · 80% पर एक बार सूचना
   • सीमा भरी / Google ने रोज़ की सीमा पर रोका → कम ज़रूरी काम और रुका हुक्म "कल की कतार" में (मिटता नहीं), सीमा भरते ही वहीं से
   • वही हुक्म 10 मिनट के अंदर दोबारा → Gemini/Claude को नहीं जाता, पिछला जवाब दिखता है (सीमा नहीं घटती). "दोबारा:" लिखकर भेजें तो ज़बरदस्ती
   • लॉगिन / पैसा / हटाना जैसे हुक्म कतार से अपने-आप नहीं चलते — आपके ▶️ दबाने पर
   बोलें: "लिमिट" / "लिमिट 300" / "कतार" */
(function(){
  if (window.DipLimit) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const tm = t => new Date(t).toLocaleTimeString("hi-IN", {hour: "2-digit", minute: "2-digit"});

  // ===== Google का दिन (Pacific समय) — रीसेट का समय फ़ोन से गिनना =====
  function pt(){ try { const f = new Intl.DateTimeFormat("en-CA", {timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"});
      const o = {}; f.formatToParts(new Date()).forEach(p => o[p.type] = p.value); return {day: o.year + "-" + o.month + "-" + o.day, h: +o.hour, m: +o.minute, s: +o.second}; }
    catch(e) { const d = new Date(Date.now() - 8 * 3600e3); return {day: d.toISOString().slice(0, 10), h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds()}; } }
  const gday = () => pt().day;
  function resetAt(){ const p = pt(); return Date.now() + (((23 - p.h) * 3600 + (59 - p.m) * 60 + (60 - p.s)) * 1000); }
  const resetTxt = () => new Date(resetAt()).toLocaleString("hi-IN", {hour: "2-digit", minute: "2-digit", day: "numeric", month: "short"});

  // ===== गिनती =====
  const lim = () => Math.max(10, +S("lim_day", "200") || 200);
  let U = J("lim_u", {}); if (U.day !== gday()) U = {day: gday(), k: {}, fail: 0, dayHit: {}, warned: 0, dup: 0};
  const saveU = () => put("lim_u", JSON.stringify(U));
  const minute = [];   // पिछले 60 सेकंड
  const kname = () => { try { const n = keys().length; return n > 1 ? "चाबी " + ((keyIdx % n) + 1) : "चाबी 1"; } catch(e) { return "चाबी 1"; } };
  const total = () => Object.values(U.k).reduce((a, b) => a + b, 0);
  function roll(){ if (U.day !== gday()){ U = {day: gday(), k: {}, fail: 0, dayHit: {}, warned: 0, dup: 0}; saveU(); try { toast("📊 Gemini की रोज़ की सीमा फिर भर गई — कतार के काम चलेंगे"); } catch(e) {} setTimeout(runQ, 3000); } }
  const oA = window.onAnswer;
  window.onAnswer = function(id, res){
    try { roll(); let r = {}; try { r = JSON.parse(res); } catch(e) {}
      const k = kname(), now = Date.now();
      if (r.code === 200){ U.k[k] = (U.k[k] || 0) + 1; minute.push(now); }
      else if (r.code === 429){ U.fail++; const day = /PerDay|per\s*day|daily/i.test(String(r.body || "")); if (day) U.dayHit[k] = now; lastLimit = {at: now, day, k}; }
      while (minute.length && now - minute[0] > 60000) minute.shift();
      const t = total(); if (!U.warned && t >= lim() * 0.8){ U.warned = 1; try { toast("📊 आज की तय सीमा का 80% (" + t + "/" + lim() + ") — कम ज़रूरी काम अब कल की कतार में जाएँगे"); } catch(e) {} }
      saveU(); setTimeout(() => { try { hbDraw(); } catch(e) {} }, 0); } catch(e) {}
    return oA && oA.apply(this, arguments);
  };
  let lastLimit = null;
  const keysAll = () => { try { return keys().length || 1; } catch(e) { return 1; } };
  const allDayHit = () => Object.keys(U.dayHit).length >= keysAll();
  /** priority: "high" (आपका हुक्म) / "low" (जाँच, कंटेंट, सलाह) */
  function ok(priority){ roll(); if (allDayHit()) return false; if (priority === "low") return total() < lim() * (S("lim_heavy", "1") === "1" ? 0.8 : 1); return true; }

  // ===== 🗂️ कल की कतार (मिटती नहीं) =====
  const Q = () => J("lim_q", []), saveQ = v => put("lim_q", JSON.stringify(v.slice(0, 100)));
  const SENS = /(पेमेंट|भुगतान|पैसा\s*भेज|payment|डिलीट|delete|हटाओ|हटा\s*दो|मिटाओ|लॉगिन|login|पासवर्ड|password|token|टोकन)/i;
  function enqueue(item, why){ const L = Q(); const key = item.type + ":" + (item.text || item.tid || "");
    if (L.some(x => x.type + ":" + (x.text || x.tid || "") === key)) return false;
    L.push(Object.assign({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 4), at: Date.now(), why: why || "", sens: SENS.test(item.text || "")}, item)); saveQ(L);
    try { toast("🗂️ कल की कतार में रखा — सीमा भरते ही वहीं से (" + resetTxt() + ")"); } catch(e) {} return true; }
  let qBusy = false;
  async function runQ(force){
    if (qBusy) return; roll(); if (!ok("high") && !force) return; qBusy = true;
    try { for (;;){ const L = Q(); const it = L.find(x => !x.sens || x.go); if (!it) break;
        if ((typeof busy !== "undefined" && busy) || (A && A.online && !A.online())) break;
        if (!force && !ok(it.type === "review" ? "low" : "high")) break;
        saveQ(L.filter(x => x.id !== it.id));
        if (it.type === "review"){ const t = (window.DipHub ? DipHub.tasks() : []).find(x => x.id === it.tid); if (t && DipHub.review) await DipHub.review(t); }
        else { window.send("दोबारा: " + it.text); await new Promise(z => setTimeout(z, 1500)); for (let i = 0; i < 120 && typeof busy !== "undefined" && busy; i++) await new Promise(z => setTimeout(z, 1000)); }
        await new Promise(z => setTimeout(z, 2500)); } } catch(e) {}
    qBusy = false; if (open_) draw();
  }
  setInterval(() => { roll(); if (Q().length && !document.hidden) runQ(); }, 5 * 60000);

  // ===== ♻️ वही हुक्म दोबारा → सीमा नहीं घटती =====
  const norm = t => String(t || "").toLowerCase().replace(/[\s।.!?,]+/g, " ").trim();
  let C = J("lim_cache", []);   // [{n, at, a}]
  const COST = /^(gemini|gemini_media|claude|income)$/;
  if (window.DipHub){
    DipHub.on("task:done", t => { try { if (!t || t.plan || t.test || !(t.by || []).some(k => /^(gemini|claude)$/.test(k))) return;
      const ms = [...document.querySelectorAll("#chat .m")].filter(e => !e.classList.contains("u") && !e.classList.contains("dots")); const a = ms.length ? (ms[ms.length - 1].innerText || "").replace(/\n?📋 कॉपी[\s\S]*$/, "").trim() : "";
      if (!a) return; C = C.filter(x => x.n !== norm(t.text)); C.unshift({n: norm(t.text), at: Date.now(), a: a.slice(0, 4000)}); C = C.slice(0, 20); put("lim_cache", JSON.stringify(C)); } catch(e) {} });
    // सीमा से रुका हुक्म → कल की कतार (रोज़ की सीमा) — मिनट वाली सीमा पर हब खुद 1 मिनट बाद दोबारा भेजता है
    DipHub.on("task:fail", t => { try { if (!t || t.test || t.plan || !/(लिमिट|सीमा|429)/i.test(t.err || "")) return;
      if (lastLimit && lastLimit.day && Date.now() - lastLimit.at < 120000 && t.text) { t.retried = 1; if (enqueue({type: "cmd", text: t.text.replace(/^दोबारा:\s*/, "")}, "Google की रोज़ की सीमा")) setTimeout(() => { try { add("a", "⏳ यह Google की रोज़ की सीमा है (1-2 मिनट वाली नहीं)। हुक्म मिटाया नहीं — कल की कतार में है, " + resetTxt() + " के बाद अपने-आप चलेगा। बोलें: कतार"); } catch(e) {} }, 300); } } catch(e) {} });
  }
  if (typeof send === "function"){ const o = send; window.send = function(text){
    try { const raw = String(text || ""), force = /^\s*(दोबारा|फिर\s*से)\s*[:：]/.test(raw), t = raw.replace(/^\s*(दोबारा|फिर\s*से)\s*[:：]\s*/, "");
      const med = (typeof media !== "undefined" && media), bz = (typeof busy !== "undefined" && busy);
      if (!med && !bz && t.trim()){
        const hit = !force && C.find(x => x.n === norm(t) && Date.now() - x.at < 10 * 60000);
        const isLocal = (() => { try { return window.DipHub && !COST.test(DipHub.route(t)); } catch(e) { return false; } })();
        if (hit && !isLocal){ U.dup = (U.dup || 0) + 1; saveU(); try { add("u", t); $("q").value = ""; } catch(e) {}
          addAnswer("♻️ यही हुक्म " + tm(hit.at) + " पर पूरा हो चुका — दोबारा नहीं भेजा (आपकी सीमा बची)। नया जवाब चाहिए तो लिखें: दोबारा: " + t.slice(0, 40) + "\n\n" + hit.a); return; }
        if (force) arguments[0] = t;
      } } catch(e) {}
    return o.apply(this, arguments); }; }

  // ===== पेज (हब के डैशबोर्ड में भी कार्ड) =====
  function card(){
    roll(); const t = total(), pc = Math.min(100, Math.round(t * 100 / lim())), col = pc >= 100 ? "#ef4444" : pc >= 80 ? "#f59e0b" : "#22c55e";
    const per = Object.entries(U.k).map(([k, n]) => k + ": " + n + (U.dayHit[k] ? " (Google ने रोका " + tm(U.dayHit[k]) + ")" : "")).join(" · ") || "अभी 0";
    return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px;background:var(--card)"><b>📊 आज के Gemini सवाल: ' + t + ' / ' + lim() + '</b> <span style="color:var(--mut);font-size:12px">(ऐप की गिनती)</span>' +
      '<div style="height:10px;border-radius:5px;background:#1e293b;margin:6px 0"><div style="height:100%;width:' + pc + '%;background:' + col + ';border-radius:5px"></div></div>' +
      '<div style="color:var(--mut);font-size:13px">' + esc(per) + ' · इस मिनट: ' + minute.filter(x => Date.now() - x < 60000).length + ' · सीमा से रुके: ' + U.fail + ' · दोहराए रोके: ' + (U.dup || 0) + '<br>कतार: ' + Q().length + ' · सीमा फिर भरेगी: ' + esc(resetTxt()) + (allDayHit() ? '<br><b style="color:#fca5a5">⛔ सारी चाबियों की रोज़ की सीमा भरी — ' + esc(resetTxt()) + ' के बाद</b>' : '') + '</div></div>';
  }
  let open_ = false;
  const box = document.createElement("div"); box.id = "lmBox";
  box.style.cssText = "position:fixed;inset:0;z-index:64;background:#0b1220;display:none;flex-direction:column";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13203a"><b style="flex:1;color:#93c5fd">📊 लिमिट और कतार</b><button class="ib" id="lmX">✖</button></div><div id="lmBody" style="flex:1;overflow-y:auto;padding:8px 12px"></div>';
  document.body.appendChild(box);
  const $l = id => document.getElementById(id);
  function draw(){
    if (!open_) return; const H = [card()];
    H.push('<h4 style="color:#93c5fd;margin:10px 0 6px">🎯 रोज़ की सीमा (आप तय करें)</h4><div style="display:flex;gap:6px">' + [100, 200, 300, 500].map(v => '<button data-l="' + v + '" style="flex:1;padding:10px;border-radius:10px' + (lim() === v ? ';background:#1d4ed8;color:#fff' : '') + '">' + v + '</button>').join("") + '</div>');
    H.push('<label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" id="lmHeavy"' + (S("lim_heavy", "1") === "1" ? " checked" : "") + ' style="width:auto"> भारी/कम ज़रूरी काम (दूसरे AI से जाँच, कंटेंट) 80% के बाद सीमा फिर भरने (' + esc(resetTxt()) + ') तक रोकें</label>');
    const L = Q(); H.push('<h4 style="color:#93c5fd;margin:10px 0 6px">🗂️ कल की कतार (' + L.length + ')</h4>' + (L.length ? L.map(x => '<div style="border:1px solid var(--line);border-radius:10px;padding:8px;margin-bottom:6px"><b>' + (x.type === "review" ? "🔍 दूसरे AI से जाँच" : esc((x.text || "").slice(0, 80))) + '</b><div style="color:var(--mut);font-size:12.5px">' + tm(x.at) + ' · ' + esc(x.why) + (x.sens ? ' · 🔐 आपकी मंज़ूरी से ही चलेगा' : '') + '</div><div style="display:flex;gap:6px;margin-top:6px"><button data-go="' + x.id + '">▶️ अभी चलाओ</button><button data-rm="' + x.id + '">✖ हटाओ</button></div></div>').join("") : '<div style="color:var(--mut)">कतार खाली</div>'));
    H.push('<div style="color:var(--mut);font-size:12.5px;margin-top:10px">ℹ️ Google के पेज के हिसाब से: सीमा प्रोजेक्ट पर लगती है, चाबी पर नहीं; रोज़ की सीमा Pacific समय की आधी रात को फिर भरती है। असली गिनती: aistudio.google.com/rate-limit। ऐप खुला न हो तो कतार नहीं चलती।</div>');
    const b = $l("lmBody"); b.innerHTML = H.join("");
    b.querySelectorAll("button[data-l]").forEach(el => el.onclick = () => { put("lim_day", el.dataset.l); U.warned = 0; saveU(); draw(); });
    const hv = $l("lmHeavy"); if (hv) hv.onchange = () => { put("lim_heavy", hv.checked ? "1" : "0"); };
    b.querySelectorAll("button[data-go]").forEach(el => el.onclick = () => { const L2 = Q(); const x = L2.find(y => y.id === el.dataset.go); if (!x) return; x.go = 1; saveQ(L2); close(); runQ(true); });
    b.querySelectorAll("button[data-rm]").forEach(el => el.onclick = () => { if (!confirm("कतार से हटाएँ?")) return; saveQ(Q().filter(y => y.id !== el.dataset.rm)); draw(); });
  }
  function open(){ open_ = true; box.style.display = "flex"; draw(); }
  function close(){ open_ = false; box.style.display = "none"; }
  $l("lmX").onclick = close;
  // 📈 मुख्य स्क्रीन पर साफ़ बटन (हुक्म 2-12: "clear usage limit indicator button") — आज के सवाल/सीमा, रंग से हाल
  let hb = null;
  function hbDraw(){ if (!hb) return; const t = total(), L = lim(), pc = t * 100 / L, full = allDayHit();
    const col = full || pc >= 100 ? "#f87171" : pc >= 80 ? "#fbbf24" : "#4ade80";
    hb.style.borderColor = col; hb.style.color = col; hb.innerHTML = (full ? "⛔" : "📈") + "<br><small>" + (full ? "सीमा भरी" : t + "/" + L) + "</small>"; }
  try { const sb = $l("swBtn"); if (sb){ hb = document.createElement("button"); hb.className = "ib hb"; hb.id = "limBtn"; hb.title = "आज की Gemini सीमा"; hb.onclick = open; sb.parentNode.insertBefore(hb, sb); hbDraw(); setInterval(hbDraw, 30000); } } catch(e) {}
  try { const re = $l("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "📊"; b.title = "लिमिट"; b.onclick = open; re.parentNode.insertBefore(b, re); } } catch(e) {}
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const m = String(t || "").match(/^\s*(?:लिमिट|limit|सीमा)\s*(\d+)?\s*(?:करो|रखो)?\s*$/i);
    if (m){ add("u", t); if (m[1]){ put("lim_day", String(Math.max(10, +m[1]))); U.warned = 0; saveU(); add("a", "🎯 रोज़ की सीमा अब " + lim() + " सवाल"); } open(); return true; }
    if (/^\s*(कतार|queue|कल\s*की\s*कतार)\s*(दिखाओ)?\s*$/i.test(t || "")){ add("u", t); open(); return true; }
    return o.apply(this, arguments); }; }
  // रात 9 बजे के बाद पहली बार: आज की सीमा का हिसाब (दिन में 1 बार)
  setTimeout(() => { const d = new Date(); if (d.getHours() >= 21 && S("lim_9pm", "") !== d.toDateString()){ put("lim_9pm", d.toDateString()); try { toast("📊 आज: " + total() + " सवाल गए · " + U.fail + " सीमा से रुके · बची " + Math.max(0, lim() - total()) + " (ऐप की गिनती)"); } catch(e) {} } }, 35000);
  setTimeout(() => runQ(), 15000);

  window.DipLimit = {dayLimited: () => !!(lastLimit && lastLimit.day && Date.now() - lastLimit.at < 120000), ok, enqueue, card, open, total, limit: lim, resetAt, queue: Q, runQ, summary: () => "📊 Gemini (ऐप की गिनती): आज " + total() + "/" + lim() + " · सीमा से रुके " + U.fail + " · दोहराए रोके " + (U.dup || 0) + " · कतार " + Q().length + " · सीमा फिर भरेगी " + resetTxt()};
})();
