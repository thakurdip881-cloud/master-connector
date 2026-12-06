/* 💻 बॉस 6-12: टैब मोड — एक बटन, सारा काम एक स्क्रीन पर (टैब पर ऐप खुलते ही अपने-आप)
   बाएँ: चैट (जैसी है) · दाएँ: ✅ सब ठीक? · ☀️ आज का सार · 📋 तुरंत आदेश · 📱 15 फ़ोन · 💻 फ़ोन का लाइव काम · ⚡ झट-बटन
   ⌨️ कीबोर्ड: Alt+1 सब ठीक? · Alt+2 आज का सार · Alt+3 15 फ़ोन · Alt+4 मिलकर देखें · Esc डिब्बा बंद
   ☀️ सुबह का सार हर फ़ोन/टैब पर — रोज़ सुबह 7 बजे के बाद ऐप पहली बार खुलते ही एक बार */
(function(){
  if (window.DipTab) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const LIVE = "https://thakurdip881-cloud.github.io/master-connector/live/";
  const isTab = () => Math.min(screen.width || innerWidth, screen.height || innerHeight) >= 600;
  const DEF_ORD = ["सबको आदेश: ड्यूटी शुरू करें और लोकेशन चालू रखें", "सबको आदेश: आज की रिपोर्ट शाम 7 बजे तक भेजें", "आज कौन नहीं आया", "कौन ड्यूटी पर है"];
  const ords = () => { try { const v = JSON.parse(S("tab_ord", "")); return Array.isArray(v) ? v : DEF_ORD.slice(); } catch(e) { return DEF_ORD.slice(); } };

  // ---- पैनल ----
  const st = document.createElement("style");
  st.textContent = ":root{--tw:min(380px,42vw)}#tabPanel{display:none;position:fixed;top:0;right:0;bottom:0;width:var(--tw);overflow-y:auto;background:var(--bg,#0b1220);border-left:1px solid var(--line,#334155);padding:10px 10px 40px;z-index:6}"
    + "body.tabmode{padding-right:var(--tw)}body.tabmode #tabPanel{display:block}"
    + "#tabPanel .tc{border:1px solid var(--line,#334155);border-radius:14px;padding:10px;margin:0 0 10px;background:var(--card,#111827)}"
    + "#tabPanel h4{margin:0 0 6px;font-size:16px}#tabPanel .r{font-size:14px;line-height:1.5;white-space:pre-wrap}#tabPanel .mut{opacity:.7;font-size:13px}"
    + "#tabPanel button{margin:4px 4px 0 0;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#334155);background:transparent;color:inherit;font:inherit;font-size:14px}"
    + "#tabPanel .pri{background:var(--acc,#2563eb);border:0;color:#fff;font-weight:700}#tabPanel .ok{color:#22c55e}#tabPanel .bad{color:#f87171}#tabPanel .wr{color:#fbbf24}"
    + "#tabPanel .ph{display:flex;gap:6px;align-items:center;font-size:14px;padding:3px 0;border-bottom:1px dashed var(--line,#334155)}#tabPanel .ph b{flex:1;font-weight:600}"
    + "@media (max-width:699px){body.tabmode{padding-right:0}#tabPanel{width:auto;left:0;border-left:0;z-index:12}}";
  document.head.appendChild(st);
  const P = document.createElement("div"); P.id = "tabPanel"; document.body.appendChild(P);
  const sec = (id, title, body) => "<div class='tc' id='" + id + "'><h4>" + title + "</h4>" + body + "</div>";
  function draw(){
    P.innerHTML = "<div style='display:flex;align-items:center;gap:6px;margin-bottom:8px'><b style='flex:1;font-size:18px'>💻 टैब — काम की मेज़</b><button id='tpX' title='टैब मोड बंद'>✖</button></div>"
      + sec("tpOk", "✅ सब ठीक?", "<div class='r mut' id='tpOkR'>एक बटन से सारी जाँच</div><button class='pri' id='tpOkB'>✅ अभी जाँचो</button>")
      + sec("tpSar", "☀️ आज का सार", "<div class='r mut' id='tpSarR'>वर्कर, 15 फ़ोन, रिचार्ज, बाकी काम — एक जगह</div><button class='pri' id='tpSarB'>☀️ सार दिखाओ</button><button id='tpSarS'>🔊 सुनाओ</button>")
      + sec("tpOrd", "📋 तुरंत आदेश", "<div id='tpOrdL'></div><button id='tpOrdA'>➕ नया आदेश</button>")
      + sec("tpDev", "📱 15 फ़ोन", "<div id='tpDevL' class='r mut'>ला रहा हूँ…</div><button id='tpDevO'>📱 पूरा डिब्बा</button><button id='tpDevR'>🔄</button>")
      + sec("tpLive", "💻 फ़ोन का लाइव काम (लैपटॉप/टैब)", "<div class='r mut'>फ़ोन पर 30% Partner जो कर रहा है, वह लैपटॉप या टैब के Chrome में लाइव — और वहीं से हुक्म भेजें। मालिक वाले Gmail से खुलता है।</div><button class='pri' id='tpLiveO'>🌐 लाइव पेज खोलो</button><button id='tpLiveC'>📋 लिंक कॉपी</button>")
      + sec("tpQ", "⚡ झट-बटन", "<button data-c='मिलकर देखें'>🤝 मिलकर देखें</button><button data-c='फ़ाइनल योजनाएँ'>📋 फ़ाइनल योजनाएँ</button><button data-c='फ़ोन तैयार?'>🌡️ फ़ोन तैयार?</button><button data-c='सफ़ाई'>🧹 सफ़ाई</button><button data-c='मेरे बाकी काम'>📌 बाकी काम</button><button data-c='रिकवरी कॉपी भेजो'>🆘 रिकवरी</button><button data-c='अपडेट करो'>⬇️ अपडेट</button>"
        + "<div class='mut' style='margin-top:6px'>⌨️ Alt+1 सब ठीक? · Alt+2 सार · Alt+3 15 फ़ोन · Alt+4 मिलकर देखें · Esc बंद<br>🪟 दो ऐप साथ: हाल के ऐप (□) → 30% Partner के ऊपर दबाएँ → \"Split screen\"</div>");
    const on = (id, f) => { const e = P.querySelector("#" + id); if (e) e.onclick = f; };
    on("tpX", () => setMode(false));
    on("tpOkB", okCheck); on("tpSarB", () => sar(false)); on("tpSarS", () => sar(true));
    on("tpOrdA", () => { const t = prompt("नया आदेश लिखें (जैसे: सबको आदेश: 5 बजे मीटिंग)"); if (t && t.trim()){ const L = ords(); L.push(t.trim().slice(0, 200)); put("tab_ord", JSON.stringify(L.slice(0, 20))); drawOrd(); } });
    on("tpDevO", () => { try { DipDevices.open(); } catch(e) {} }); on("tpDevR", devs);
    on("tpLiveO", () => { try { A.openUrl(LIVE); } catch(e) { window.open(LIVE); } });
    on("tpLiveC", () => { try { A.setClip(LIVE); toast("📋 लिंक कॉपी — लैपटॉप पर भेजकर खोलें"); } catch(e) {} });
    P.querySelectorAll("#tpQ [data-c]").forEach(b => b.onclick = () => run(b.dataset.c));
    drawOrd(); devs();
  }
  function run(c){ try { if (!localCmd(c)) send(c); } catch(e) { try { send(c); } catch(e2) {} } }
  function drawOrd(){
    const L = ords(), box = P.querySelector("#tpOrdL"); if (!box) return; box.innerHTML = "";
    L.forEach((t, i) => { const r = document.createElement("div"); r.className = "ph";
      r.innerHTML = "<b>" + esc(t) + "</b>"; const go = document.createElement("button"); go.textContent = "▶️"; go.onclick = () => run(t);
      const x = document.createElement("button"); x.textContent = "✖"; x.onclick = () => { const M = ords(); M.splice(i, 1); put("tab_ord", JSON.stringify(M)); drawOrd(); };
      r.appendChild(go); r.appendChild(x); box.appendChild(r); });
  }
  async function devs(){
    const box = P.querySelector("#tpDevL"); if (!box) return;
    if (!window.DipDevices || typeof mcOn !== "function" || !mcOn()){ box.textContent = "⚙️ में मालिक वाला Gmail जोड़ें — तब 15 फ़ोन यहाँ दिखेंगे"; return; }
    try { const d = await DipDevices.summary(); box.className = "r";
      if (!d.reg.length){ box.innerHTML = "<span class='mut'>अभी कोई फ़ोन नहीं जुड़ा — 📱 पूरा डिब्बा → ➕ फ़ोन जोड़ो</span>"; return; }
      box.innerHTML = (d.alerts.length ? "<div class='wr'>⚠️ " + d.alerts.map(esc).join("<br>⚠️ ") + "</div>" : "") + d.reg.map(r => { const l = d.live[r.uid] || {}, on = Date.now() - (+l.lastSync || 0) < 20 * 60e3;
        return "<div class='ph'><b>" + (on ? "🟢 " : "⚪ ") + esc(r.name) + "</b><span>" + (+l.battery >= 0 ? "🔋" + l.battery + "%" : "") + (r.op ? " · " + esc(r.op) : "") + "</span></div>"; }).join("");
    } catch(e) { box.textContent = "⚠️ " + (e.message || "नहीं ला पाया"); }
  }

  // ---- ✅ सब ठीक? (एक हुक्म में सारी जाँच) ----
  async function okCheck(){
    const out = P.querySelector("#tpOkR"), L = [], T = [];
    const line = (s, t) => { const ic = s === "ok" ? "✅ " : s === "bad" ? "❌ " : "⚠️ "; L.push("<span class='" + s + "'>" + ic + "</span>" + esc(t)); T.push(ic + t); };
    if (out){ out.className = "r"; out.textContent = "जाँच रहा हूँ…"; }
    try { line(typeof key === "function" && key() ? "ok" : "bad", typeof key === "function" && key() ? "Gemini चाबी लगी है" : "Gemini चाबी नहीं — ⚙️ में डालें"); } catch(e) {}
    try { const on = typeof mcOn === "function" && mcOn(); line(on ? "ok" : "wr", on ? "मास्टर कनेक्टर जुड़ा" : "मास्टर कनेक्टर नहीं जुड़ा (⚙️)"); } catch(e) {}
    try { const h = window.DipDevices ? DipDevices.health() : {}; if (h && h.model){ const lv = DipDevices.level(h); line(lv === "GREEN" ? "ok" : lv === "RED" ? "bad" : "wr", "यह डिवाइस: " + DipDevices.LV[lv] + " · 🔋" + h.battery + "% · RAM " + h.ramFreeGB + "/" + h.ramTotalGB + " GB खाली"); } } catch(e) {}
    try { const bk = S("bkc_last", ""); line(bk === new Date().toDateString() ? "ok" : "wr", bk ? "ऑनलाइन बैकअप: " + S("bkc_at", "") : "ऑनलाइन बैकअप अभी नहीं हुआ (बोलें: ऑनलाइन बैकअप करो)"); } catch(e) {}
    try { const r = A.ramIs && A.ramIs(), v = A.voskReady && A.voskReady(); line(r ? (v ? "ok" : "wr") : "ok", r ? (v ? "राम राम चालू, पहचान फ़ाइल तैयार" : "राम राम चालू, पहचान फ़ाइल अभी आ रही") : "राम राम बंद (ज़रूरत पर 🙏 बटन से चालू)"); } catch(e) {}
    try { const ol = !A.online || A.online(); line(ol ? "ok" : "bad", ol ? "नेट चालू" : "नेट नहीं"); } catch(e) {}
    try { if (window.DipDevices && typeof mcOn === "function" && mcOn()){ const d = await DipDevices.summary(); const on = d.reg.filter(r => Date.now() - (+(d.live[r.uid] || {}).lastSync || 0) < 20 * 60e3).length;
      line(d.alerts.length ? "wr" : "ok", "15 फ़ोन: " + d.reg.length + " जुड़े, " + on + " चालू" + (d.alerts.length ? " · " + d.alerts.length + " पर ध्यान दें" : "")); } } catch(e) { line("wr", "15 फ़ोन की सूची नहीं आई"); }
    const bad = L.filter(x => /class='(bad|wr)'/.test(x)).length;
    if (out) out.innerHTML = (bad ? "<b class='wr'>" + bad + " चीज़ पर ध्यान दें</b><br>" : "<b class='ok'>सब ठीक ✅</b><br>") + L.join("<br>");
    return {bad, text: (bad ? "⚠️ " + bad + " चीज़ पर ध्यान दें\n" : "✅ सब ठीक\n") + T.join("\n")};
  }

  // ---- ☀️ आज का सार ----
  async function sar(say){
    const out = P.querySelector("#tpSarR"), parts = [];
    const d0 = new Date(); parts.push("☀️ आज का सार — " + d0.toLocaleDateString("hi-IN", {weekday: "long", day: "numeric", month: "long"}));
    const ok = await okCheck(); parts.push(ok.bad ? "⚠️ " + ok.bad + " चीज़ पर ध्यान दें (✅ सब ठीक? में देखें)" : "✅ ऐप, नेट, बैकअप सब ठीक");
    try { if (window.DipDevices && typeof mcOn === "function" && mcOn()){ const d = await DipDevices.summary(); if (d.alerts.length) parts.push("📱 " + d.alerts.join("\n📱 ")); else if (d.reg.length) parts.push("📱 15 फ़ोन: सब ठीक"); } } catch(e) {}
    try { const pl = JSON.parse(S("mk_plans", "[]")); if (pl.length) parts.push("📋 आख़िरी फ़ाइनल योजना: " + (pl[0].topic || "") ); } catch(e) {}
    const text = parts.join("\n");
    if (out){ out.className = "r"; out.textContent = text; }
    if (say){ addAnswer(text); try { speakText(text); } catch(e) {} }
    // वर्कर: कौन नहीं आया (मास्टर कनेक्टर से — पहले से बना हुक्म)
    if (say && typeof mcOn === "function" && mcOn()) setTimeout(() => run("आज कौन नहीं आया"), 1500);
    return text;
  }
  // रोज़ सुबह 7 बजे के बाद पहली बार ऐप खुलते ही एक बार
  setTimeout(() => { try { const n = new Date(), day = n.toDateString(); if (n.getHours() >= 7 && S("sar_day", "") !== day){ put("sar_day", day); sar(false).then(t => { add("a", t + "\n\n(पूरा: 💻 टैब → ☀️ आज का सार, या बोलें: आज का सार)"); }); } } catch(e) {} }, 12000);

  // ---- मोड ----
  function setMode(on){ document.body.classList.toggle("tabmode", !!on); put("tab_mode", on ? "1" : "0"); if (on) draw(); const b = document.getElementById("tabBtn"); if (b) b.style.boxShadow = on ? "0 0 0 3px #38bdf8" : ""; }
  try { const H = document.querySelector("header"); if (H && !document.getElementById("tabBtn")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "tabBtn"; b.style.cssText = "border-color:#38bdf8;color:#7dd3fc"; b.innerHTML = "💻<br><small>टैब</small>"; b.onclick = () => setMode(!document.body.classList.contains("tabmode")); const first = H.querySelector(".hpan"); H.insertBefore(b, first ? first.nextSibling : H.children[2] || null); } } catch(e) {}
  const m = S("tab_mode", ""); if (m === "1" || (m === "" && isTab())) setTimeout(() => setMode(true), 600);   // टैब पर अपने-आप

  document.addEventListener("keydown", e => {
    if (e.key === "Escape"){ ["devBox"].forEach(id => { const x = document.getElementById(id); if (x) x.style.display = "none"; }); return; }
    if (!e.altKey) return;
    const k = {"1": () => { setMode(true); okCheck(); }, "2": () => { setMode(true); sar(false); }, "3": () => { try { DipDevices.open(); } catch(x) {} }, "4": () => run("मिलकर देखें")}[e.key];
    if (k){ e.preventDefault(); k(); }
  });
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (/^(?:सब\s*ठीक|सब\s*ठीक\s*है)\s*[?？]?$/.test(s)){ add("u", s); okCheck().then(r => addAnswer(r.text || "जाँच पूरी")); return true; }
    if (/^(?:आज\s*का\s*सार|सुबह\s*का\s*सार|आज\s*का\s*हाल\s*बताओ)$/.test(s)){ add("u", s); sar(true); return true; }
    if (/^(?:टैब\s*मोड|टैब\s*वाला|tab\s*mode)\s*(?:चालू|खोलो|on)?$/i.test(s)){ add("u", s); setMode(true); add("a", "💻 टैब मोड चालू — दाएँ तरफ़ काम की मेज़"); return true; }
    if (/^(?:टैब\s*मोड|tab\s*mode)\s*(?:बंद|off)$/i.test(s)){ add("u", s); setMode(false); add("a", "टैब मोड बंद"); return true; }
    return o.apply(this, arguments); }; }
  window.DipTab = {setMode, okCheck, sar};
})();
