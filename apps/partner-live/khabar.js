/* 📰🔎 बॉस 5-12: (1) AI खोज — कुछ भी पूछें, Google से ताज़ा ढूँढकर (शेयर मार्केट, बाज़ार, वीडियो के आइडिया, ख़बर जाँचना)
   (2) रोज़ का कंटेंट — अपने विषय एक बार बताएँ, रोज़ तय समय पर तैयार माल + सूचना (ऐप बंद हो तब भी). फ़्री Gemini, दिन में एक ही बार */
(function(){
  const A = window.DipAI || null; if (!A || window.DipKh) return; window.DipKh = 1;
  const $k = id => document.getElementById(id);
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } }, W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  let T = []; try { T = JSON.parse(S("kh_topics", "[]")) || []; } catch(e) {}
  const SUG = ["शेयर मार्केट की आज की बड़ी ख़बरें", "कॉमेडी और फैमिली वीडियो के ट्रेंडिंग आइडिया", "YouTube पर आज क्या चल रहा है (भारत)", "नई गाड़ियों और सफ़र की ख़बरें", "ऑनलाइन कमाई के नए सच्चे तरीके"];
  const tm = () => { const [h, m] = S("kh_time", "07:00").split(":").map(x => +x || 0); return {h, m}; };
  const sync = () => { if (!A.khabarSetup) return; const t = tm(); try { A.khabarSetup(JSON.stringify(T), t.h, t.m); } catch(e) {} };
  const save = () => { W("kh_topics", JSON.stringify(T)); sync(); };
  // Gemini चाबी Java को (रोज़ वाला काम ऐप बंद होने पर भी चले) — चाबी सिर्फ़ इसी फ़ोन में
  setTimeout(() => { try { if (A.khabarKeys) A.khabarKeys(S("gkey", ""), S("gkey2", "")); sync(); } catch(e) {} }, 3000);

  function last(){ try { return JSON.parse(A.khabarLast ? A.khabarLast() : "{}"); } catch(e) { return {}; } }
  const isToday = at => at && new Date(at).toDateString() === new Date().toDateString();
  function showLast(speak){
    const L = last();
    if (!L.t){ add("a", "📰 अभी कोई कंटेंट नहीं आया — ला रहा हूँ…"); fetchNow(); return; }
    try { addAnswer(L.t); } catch(e) { add("a", L.t); }
    if (speak) { try { A.speak && A.speak(L.t.slice(0, 900)); } catch(e) {} }
    if (!isToday(L.at)) { const d = add("a", "यह पुराना है — आज का लाऊँ?"); const act = document.createElement("div"); act.className = "act"; const b = document.createElement("button"); b.textContent = "⚡ आज का लाओ"; b.onclick = () => { act.remove(); fetchNow(); }; act.appendChild(b); d.appendChild(act); }
  }
  let polling = 0;
  function fetchNow(){
    if (!T.length) { add("a", "📰 पहले विषय बताएँ — ऊपर 📰 कंटेंट दबाएँ, या बोलें: रोज़ कंटेंट: शेयर मार्केट की ख़बरें"); return; }
    if (!A.khabarNow) return add("e", "📰 इसके लिए नया संस्करण चाहिए — ⬇️ अपडेट दबाएँ");
    try { A.khabarKeys(S("gkey", ""), S("gkey2", "")); } catch(e) {}
    const before = last().at || 0; A.khabarNow();
    const w = add("a", "🔎 आपके " + T.length + " विषयों पर Google से ताज़ा माल ढूँढ रहा हूँ (1-2 मिनट)…"); w.classList.add("dots");
    clearInterval(polling); let n = 0;
    polling = setInterval(() => { n++; const L = last();
      if (L.at && L.at !== before){ clearInterval(polling); w.remove(); showLast(false); return; }
      if (n > 36 || (L.err && !L.busy && n > 3)){ clearInterval(polling); w.remove(); add("e", "⚠️ कंटेंट नहीं आया" + (L.err ? " (" + L.err + ")" : "") + " — नेट देखकर फिर दबाएँ। सीमा भरी हो तो थोड़ी देर बाद।"); } }, 5000);
  }

  // ===== 📰 पेज =====
  let box = null;
  const esc = s => String(s || "").replace(/[&<>"]/g, x => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[x]));
  function draw(){
    const t = tm(), L = last();
    let h = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="flex:1;font-size:20px">📰 रोज़ का कंटेंट</b><button class="ib" id="khClose">↩ वापस</button></div>'
      + '<div style="color:var(--mut);font-size:14px;margin-bottom:8px">आपके विषयों पर रोज़ ' + String(t.h).padStart(2, "0") + ':' + String(t.m).padStart(2, "0") + ' बजे ताज़ा माल + सूचना। ' + (L.at ? "आख़िरी: " + new Date(L.at).toLocaleString("hi-IN", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"}) : "") + '</div>'
      + '<div style="display:flex;gap:8px;margin-bottom:10px"><button class="big" id="khNow" style="flex:1">⚡ अभी लाओ</button><button class="big" id="khRead" style="flex:1;background:var(--card);border:1px solid var(--line)">📖 पढ़ो</button></div>'
      + '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:10px"><b>📌 मेरे विषय (' + T.length + '/8)</b>'
      + T.map((x, i) => '<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)"><span style="flex:1">' + esc(x) + '</span><button class="ib khDel" data-i="' + i + '" style="border-color:#ef4444;color:#fca5a5">🗑️</button></div>').join("")
      + '<input id="khIn" placeholder="नया विषय (जैसे: सोने-चाँदी का भाव)" style="width:100%;margin-top:8px;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit">'
      + '<button class="ib" id="khAdd" style="width:100%;margin-top:6px">➕ जोड़ें</button>'
      + '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">' + SUG.filter(x => !T.includes(x)).map(x => '<button class="ib khSug" style="font-size:13px">+ ' + esc(x) + '</button>').join("") + '</div></div>'
      + '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px"><b>⏰ रोज़ कब चाहिए</b><select id="khTime" style="width:100%;margin-top:6px;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit">'
      + [5, 6, 7, 8, 9, 10, 12, 14, 17, 19, 21].map(x => '<option value="' + x + '"' + (x === t.h ? " selected" : "") + '>' + (x < 12 ? "सुबह " + x : x === 12 ? "दोपहर 12" : x < 17 ? "दोपहर " + (x - 12) : x < 20 ? "शाम " + (x - 12) : "रात " + (x - 12)) + ' बजे</option>').join("") + '</select></div>'
      + '<div style="color:var(--mut);font-size:13px;margin-top:10px">🔎 कभी भी कुछ भी पूछें: "खोजो …" या "जाँचो …" — Google से ताज़ा ढूँढकर बताएगा, स्रोत के साथ।</div>';
    box.innerHTML = h;
    $k("khClose").onclick = () => box.style.display = "none";
    $k("khNow").onclick = () => { box.style.display = "none"; fetchNow(); };
    $k("khRead").onclick = () => { box.style.display = "none"; showLast(false); };
    $k("khAdd").onclick = () => { const v = $k("khIn").value.trim(); if (!v) return toast("विषय लिखें"); addT(v); draw(); };
    box.querySelectorAll(".khSug").forEach(b => b.onclick = () => { addT(b.textContent.replace(/^\+\s*/, "")); draw(); });
    box.querySelectorAll(".khDel").forEach(b => b.onclick = () => { const x = T[+b.dataset.i]; T.splice(+b.dataset.i, 1); save(); draw(); toast("🗑️ हटाया: " + x); });
    $k("khTime").onchange = e => { W("kh_time", String(e.target.value).padStart(2, "0") + ":00"); sync(); toast("⏰ रोज़ इसी समय"); draw(); };
  }
  function addT(v){ if (T.includes(v)) return toast("यह विषय पहले से है"); if (T.length >= 8) return toast("ज़्यादा से ज़्यादा 8 विषय — पहले कोई हटाएँ"); T.push(v); save(); toast("✅ जुड़ गया: " + v); }
  function show(){ if (!box){ box = document.createElement("div"); box.id = "khBox"; box.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom));font-size:17px"; document.body.appendChild(box); }
    box.style.display = "block"; draw(); box.scrollTop = 0; }
  window.DipKhabar = {show, fetchNow, showLast};

  const H = document.querySelector("header");
  if (H && !$k("khHB")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "khHB"; b.style.cssText = "border-color:#38bdf8;color:#7dd3fc"; b.innerHTML = "📰<br><small>कंटेंट</small>"; b.onclick = show;
    const ed = $k("hbEdit"); H.insertBefore(b, ed || $k("setBtn"));
    try { const o = JSON.parse(S("hb_order", "[]")); const i = o.indexOf("khHB"); if (i >= 0){ const nx = o.slice(i + 1).map(x => $k(x)).find(x => x); if (nx) H.insertBefore(b, nx); } } catch(e) {} }

  // ===== बोलकर / लिखकर =====
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim(); let m;
    if (/^\[/.test(s)) return o.apply(this, arguments);
    if (/^(आज\s*का|आज\s*की)\s*(कंटेंट|खबर|ख़बर|ख़बरें|खबरें|माल)\s*(दिखाओ|दो|बताओ|पढ़ो|सुनाओ|लाओ)?\s*[।.]?$/.test(s)){ add("u", t); showLast(/सुनाओ|बताओ/.test(s)); return true; }
    if ((m = s.match(/^(?:रोज़|रोज|डेली|daily)\s*(?:का\s*)?(?:कंटेंट|खबर|ख़बर|चाहिए)\s*[:：-]\s*(.{3,})$/i))){ add("u", t); addT(m[1].trim()); add("a", "✅ रोज़ के विषय में जुड़ गया: " + m[1].trim() + " — रोज़ " + S("kh_time", "07:00") + " बजे तैयार मिलेगा।"); return true; }
    if (/^(रोज़|रोज|डेली)\s*(का\s*)?कंटेंट\s*(दिखाओ|खोलो|सेटिंग)?\s*[।.]?$/.test(s)){ add("u", t); show(); return true; }
    if ((m = s.match(/^(?:कंटेंट|ख़बर|खबर)\s*(?:का\s*)?(?:समय|टाइम)\s*[:：-]?\s*(\d{1,2})\s*(?:बजे)?\s*$/))){ const hh = Math.min(23, +m[1]); W("kh_time", String(hh).padStart(2, "0") + ":00"); sync(); add("u", t); add("a", "⏰ रोज़ का कंटेंट अब " + hh + " बजे"); return true; }
    return o.apply(this, arguments); }; }

  // ===== 🔎 खोज: इन बातों पर भी Google से ताज़ा =====
  if (typeof needSearch === "function"){ const ns = needSearch; window.needSearch = function(t){ return ns.apply(this, arguments) || /(शेयर|मार्केट|बाज़ार|बाजार|सेंसेक्स|निफ्टी|nifty|sensex|भाव|ट्रेंड|ट्रेंडिंग|trend|जाँचो|जांचो|जाँच\s*करो|सच\s*है|झूठ|वेरीफाई|verify|क्रॉस|खोजो|सर्च\s*करो)/i.test(String(t || "")); }; }
  if (typeof sysText === "function"){ const os = sysText; window.sysText = function(){
    let x = os.apply(this, arguments); const q = String((typeof lastQ !== "undefined" && lastQ) || "");
    if (/(जाँचो|जांचो|जाँच\s*करो|सच\s*है|झूठ|वेरीफाई|verify|क्रॉस)/i.test(q)) x += "\nCROSS-VERIFY: use Google Search, compare at least 2-3 different reliable sources, then answer in one line first: ✅ सच / ❌ झूठ / ⚠️ पक्का नहीं — then 2-3 short reasons with source site names. Never guess.";
    if (/(शेयर|मार्केट|सेंसेक्स|निफ्टी|nifty|sensex|स्टॉक|stock|निवेश|पैसा लगा)/i.test(q)) x += "\nMARKET: give only fresh searched facts with date/time and source; end with one line: 'यह सिर्फ़ जानकारी है, निवेश की सलाह नहीं — फ़ैसला अपनी समझ से करें'. Never promise profit.";
    if (/(खोजो|सर्च\s*करो|ढूंढो|ढूँढो)/.test(q)) x += "\nSEARCH: give the best, freshest results in short points (most useful first), each with the source site name, so the Boss can start working right away.";
    return x; }; }
})();
