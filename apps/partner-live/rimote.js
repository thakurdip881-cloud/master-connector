/* 🖥️ रिमोट मदद (बॉस 2-12) — इसी 30% Partner में (नया ऐप नहीं)
   दूसरे व्यक्ति का फ़ोन सिर्फ़ उसकी साफ़ अनुमति से देखना/चलाना — भरोसेमंद फ़्री ऐप से: RustDesk (open-source), AnyDesk, TeamViewer QuickSupport.
   1) मदद का लिंक भेजें (✅ Allow के बाद, भेजें आप दबाते हैं)  2) वह ऐप खोलकर अपना ID बताए और जुड़ने पर "Accept" दबाए
   3) आप उसका ID डालकर जुड़ें — स्क्रीन देखना/चलाना/फ़ाइल भेजना उसी ऐप में  4) 🔴 बंद — सत्र खत्म, रिकॉर्ड में दर्ज
   सामने वाला कभी भी Disconnect दबाकर बंद कर सकता है. बिना उसकी हाँ के कुछ नहीं. कोई पासवर्ड सेव नहीं होता.
   Android नियम: स्क्रीन दिखाने के लिए उसके फ़ोन पर "Screen recording/Start now", छूकर चलाने के लिए उस ऐप की Accessibility अनुमति — यह वह खुद देता है.
   बोलें: "रिमोट मदद" / "फ़ोन कंट्रोल" */
(function(){
  if (window.DipRemote) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const sw = (st, live) => { try { setWork("remote", st, live); } catch(e) {} };
  const pv = p => { try { return (A.pkgVer && A.pkgVer(p)) || ""; } catch(e) { return ""; } };
  const TOOLS = {
    rust: {n: "RustDesk (फ़्री, open-source)", them: "com.carriez.flutter_hbb", me: "com.carriez.flutter_hbb", note: "छूकर चलाने के लिए उसके फ़ोन पर RustDesk की Accessibility अनुमति चाहिए"},
    any: {n: "AnyDesk (घर के काम के लिए फ़्री)", them: "com.anydesk.anydeskandroid", me: "com.anydesk.anydeskandroid", note: "कुछ फ़ोन पर छूकर चलाने के लिए AnyDesk का कंट्रोल प्लगइन + Accessibility चाहिए"},
    tv: {n: "TeamViewer QuickSupport (घर के काम के लिए फ़्री)", them: "com.teamviewer.quicksupport.market", me: "com.teamviewer.teamviewer.market.mobile", note: "उसके फ़ोन पर QuickSupport, आपके फ़ोन पर TeamViewer Remote"}
  };
  const play = p => "https://play.google.com/store/apps/details?id=" + p;
  const SS = () => J("rm_s", []), saveSS = v => put("rm_s", JSON.stringify(v.slice(0, 200)));
  const cur = () => SS().find(s => !s.end);
  const tool = () => TOOLS[S("rm_tool", "rust")] ? S("rm_tool", "rust") : "rust";
  const mins = (a, b) => Math.max(1, Math.round((b - a) / 60000));

  function allow(text, run){
    close(); const d = add("a", "🔐 अनुमति चाहिए:\n" + text); if (!d) return;
    const act = document.createElement("div"); act.className = "act";
    const y = document.createElement("button"); y.textContent = "✅ Allow"; const n = document.createElement("button"); n.textContent = "❌ नहीं";
    y.onclick = () => { act.remove(); try { run(); } catch(e) {} }; n.onclick = () => { act.remove(); add("a", "ठीक है, कुछ नहीं भेजा।"); };
    act.appendChild(y); act.appendChild(n); d.appendChild(act);
  }
  function helpMsg(name){
    const T = TOOLS[tool()];
    return "नमस्ते " + (name || "") + "\nआपके फ़ोन की मदद के लिए यह फ़्री ऐप डालें:\n" + play(T.them) +
      "\n\n1) ऐप खोलें — स्क्रीन पर आपका ID (नंबर) दिखेगा, वह मुझे भेज दें\n2) जब मैं जुड़ूँ तो Accept / स्वीकार दबाएँ और \"स्क्रीन दिखाने\" की अनुमति दें\n3) काम पूरा होने पर या कभी भी Disconnect दबाकर बंद कर सकते हैं\n\nआपकी हाँ के बिना कुछ नहीं होगा। कोई पासवर्ड न बताएँ।";
  }
  function sendHelp(name, num, via){
    const m = helpMsg(name), d = String(num || "").replace(/\D/g, "").slice(-10);
    allow((via === "tg" ? "Telegram" : "WhatsApp") + " पर " + (name || "इस व्यक्ति") + " को मदद का लिंक खोलूँ? (भेजें आप दबाएँगे)\n\n" + m.slice(0, 160) + "…", () => {
      if (via === "tg"){ if (A.openTg && d && A.openTg(d, m)) {} else { A.setClip && A.setClip(m); A.openUrl("https://t.me/share/url?url=" + encodeURIComponent(play(TOOLS[tool()].them)) + "&text=" + encodeURIComponent(m)); } }
      else A.openUrl("https://wa.me/" + (d ? "91" + d : "") + "?text=" + encodeURIComponent(m));
      const L = J("rm_inv", []); L.unshift({at: Date.now(), name, via, tool: tool()}); put("rm_inv", JSON.stringify(L.slice(0, 100)));
      sw("मदद का लिंक खुला ✅"); add("a", "📨 मैसेज खुल गया — भेजें आप दबाएँ। वह अपना ID भेजे तो 🖥️ रिमोट मदद में डालकर जुड़ें।");
    });
  }
  function start(name, rid, purpose){
    if (cur()) return toast("पहले चल रहा सत्र 🔴 बंद करें");
    const t = tool(), T = TOOLS[t];
    const s = {id: Date.now().toString(36), name: name || "—", rid: String(rid || "").replace(/[^\w-]/g, "").slice(0, 20), tool: t, purpose: String(purpose || "").slice(0, 80), start: Date.now(), end: 0, notes: ""};
    // 🔌 बॉस 5-12: Java कनेक्टर (REMOTE-SUPPORT + PHONE-CONTROL) से — हाँ दर्ज, साझा रिकॉर्ड, ID कॉपी, ऐप खोलना
    if (A.rsStart && A.pcConnect){ s.jsid = A.rsStart(s.name, "मालिक ने पक्का किया: सामने वाले ने हाँ कहा", T.n.split(" (")[0], s.rid, s.purpose) || ""; }
    const L = SS(); L.unshift(s); saveSS(L);
    if (s.jsid){ const r = A.pcConnect(s.jsid, t, s.rid);
      add("a", r === "opened" ? "🖥️ सत्र शुरू (" + T.n + ") — " + s.name + "\nID कॉपी है: " + s.rid + " — ऐप में पेस्ट करके जुड़ें। उनके फ़ोन पर Accept दबते ही स्क्रीन दिखेगी।"
        : r === "install" ? "⬇️ आपके फ़ोन में " + T.n + " नहीं है — Play Store खुला (फ़्री)। इंस्टॉल करके फिर 🖥️ रिमोट मदद → ▶️ दोबारा।"
        : "⚠️ ऐप नहीं खुला (" + r + ") — 🖥️ रिमोट मदद में \"खोलें\" दबाएँ");
    } else {
    if (s.rid && A.setClip) A.setClip(s.rid);
    if (pv(T.me)) { A.openApp(T.me); add("a", "🖥️ सत्र शुरू (" + T.n + ") — " + s.name + "\nID कॉपी है: " + s.rid + " — ऐप में पेस्ट करके जुड़ें। उनके फ़ोन पर Accept दबते ही स्क्रीन दिखेगी।\n" + T.note); }
    else { A.openUrl(play(T.me)); add("a", "⬇️ आपके फ़ोन में " + T.n + " नहीं है — Play Store खुला (फ़्री)। इंस्टॉल करके फिर 🖥️ रिमोट मदद → ▶️ दोबारा।"); }
    }
    sw("🖥️ " + s.name + " से जुड़ रहे हैं", true); try { window.DipHub && DipHub.emit("remote:start", {name: s.name, tool: t}); } catch(e) {}
    if (open_) draw();
  }
  function stop(notes){
    const L = SS(), s = L.find(x => !x.end); if (!s) return toast("कोई सत्र चालू नहीं");
    s.end = Date.now(); s.notes = String(notes || "").slice(0, 300); saveSS(L);
    try { if (s.jsid && A.rsStop) A.rsStop(s.jsid, s.notes); } catch(e) {}
    sw("🔴 सत्र बंद ✅ (" + mins(s.start, s.end) + " मिनट)"); try { window.DipHub && DipHub.emit("remote:stop", {name: s.name}); } catch(e) {}
    add("a", "🔴 सत्र बंद — " + s.name + " · " + mins(s.start, s.end) + " मिनट · रिकॉर्ड में दर्ज\n👉 " + TOOLS[s.tool].n.split(" (")[0] + " ऐप में भी Disconnect दबा दें (सामने वाला भी बंद कर सकता है)।");
    if (open_) draw();
  }

  // ===== पेज =====
  let open_ = false;
  const css = document.createElement("style");
  css.textContent = "#rmBox{position:fixed;inset:0;z-index:63;background:#0b1220;display:none;flex-direction:column}#rmBox .r{padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:8px}#rmBox .m{color:var(--mut);font-size:13px}#rmBox h4{margin:12px 0 6px;color:#93c5fd}#rmBox input,#rmBox select{padding:11px;font-size:16px;border-radius:12px;background:var(--card);color:var(--txt);border:1px solid var(--line);width:100%;box-sizing:border-box;margin-bottom:6px}#rmBox .bw{width:100%;padding:12px;border-radius:12px;margin-bottom:6px}";
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "rmBox";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13203a"><b style="flex:1;color:#93c5fd">🖥️ रिमोट मदद (सामने वाले की हाँ से)</b><button class="ib" id="rmX">✖</button></div><div id="rmBody" style="flex:1;overflow-y:auto;padding:6px 12px"></div>';
  document.body.appendChild(box);
  const $r = id => document.getElementById(id), v = id => (($r(id) || {}).value || "").trim();
  function draw(){
    if (!open_) return; const H = [], c = cur(), T = TOOLS[tool()];
    if (c) H.push('<div class="r" style="border-color:#ef4444"><b>🟢 सत्र चालू: ' + esc(c.name) + '</b><div class="m">' + esc(TOOLS[c.tool].n) + ' · ID ' + esc(c.rid) + ' · ' + mins(c.start, Date.now()) + ' मिनट से</div>' +
      '<input id="rmF" placeholder="फ़ाइल का नाम खोजें (Google / Drive)"><div style="display:flex;gap:6px"><button class="bw" id="rmG">🔎 Google</button><button class="bw" id="rmD">📁 Drive</button></div>' +
      '<button class="bw" id="rmOpen">🖥️ ' + esc(TOOLS[c.tool].n.split(" (")[0]) + ' खोलें</button><input id="rmNote" placeholder="क्या काम हुआ (नोट)"><button class="bw" id="rmStop" style="background:#b91c1c;color:#fff">🔴 नियंत्रण बंद करें</button></div>');
    H.push('<h4>1️⃣ कौन सा ऐप</h4><select id="rmTool">' + Object.entries(TOOLS).map(([k, x]) => '<option value="' + k + '"' + (k === tool() ? " selected" : "") + '>' + x.n + (pv(x.me) ? " ✅" : "") + '</option>').join("") + '</select><div class="m">आपके फ़ोन में: ' + (pv(T.me) ? "✅ है" : "❌ नहीं — जुड़ते समय Play Store खुलेगा") + ' · ' + esc(T.note) + '</div>');
    H.push('<h4>2️⃣ मदद का लिंक भेजें</h4><input id="rmName" placeholder="नाम"><input id="rmNum" type="tel" placeholder="मोबाइल नंबर (10 अंक)"><div style="display:flex;gap:6px"><button class="bw" id="rmWa">🟢 WhatsApp</button><button class="bw" id="rmTg">✈️ Telegram</button></div>');
    if (!c) H.push('<h4>3️⃣ जुड़ें</h4><input id="rmName2" placeholder="नाम" value="' + esc(v("rmName")) + '"><input id="rmId" placeholder="उनका ID (उनके ऐप में दिखा नंबर)"><input id="rmPur" placeholder="किस काम के लिए"><label style="display:flex;gap:8px;align-items:center;margin:4px 0 8px"><input type="checkbox" id="rmOk" style="width:auto;margin:0"> सामने वाले ने साफ़ हाँ कहा है</label><button class="bw" id="rmGo" style="background:#15803d;color:#fff">▶️ सत्र शुरू करें</button>');
    const L = SS().slice(0, 15); H.push('<h4>📜 सत्र का रिकॉर्ड (' + SS().length + ')</h4>' + (L.length ? L.map(s => '<div class="r"><b>' + (s.end ? "✅ " : "🟢 ") + esc(s.name) + '</b> <span class="m">' + new Date(s.start).toLocaleString("hi-IN") + '</span><div class="m">' + esc(TOOLS[s.tool] ? TOOLS[s.tool].n.split(" (")[0] : s.tool) + ' · ID ' + esc(s.rid || "—") + ' · ' + (s.end ? mins(s.start, s.end) + ' मिनट' : 'चालू') + (s.purpose ? ' · ' + esc(s.purpose) : '') + (s.notes ? '<br>📝 ' + esc(s.notes) : '') + '</div></div>').join("") : '<div class="m">अभी कोई सत्र नहीं</div>'));
    H.push('<h4>🛡️ सुरक्षा</h4><div class="m">• सिर्फ़ सामने वाले की हाँ से — उसके फ़ोन पर Accept दबे बिना कुछ नहीं दिखता<br>• वह कभी भी Disconnect दबाकर बंद कर सकता है<br>• कोई पासवर्ड यहाँ सेव नहीं होता · हर सत्र का समय और नोट दर्ज<br>• मैसेज भेजना आपकी ✅ Allow से</div>');
    const b = $r("rmBody"), y = b.scrollTop; b.innerHTML = H.join(""); b.scrollTop = y; bind();
  }
  function bind(){
    const on = (id, f) => { const e = $r(id); if (e) e.onclick = f; };
    const t = $r("rmTool"); if (t) t.onchange = () => { put("rm_tool", t.value); draw(); };
    on("rmWa", () => sendHelp(v("rmName"), v("rmNum"), "wa")); on("rmTg", () => sendHelp(v("rmName"), v("rmNum"), "tg"));
    on("rmGo", () => { if (!($r("rmOk") || {}).checked) return toast("पहले पक्का करें कि सामने वाले ने हाँ कहा है"); if (!v("rmId")) return toast("उनका ID डालें"); start(v("rmName2"), v("rmId"), v("rmPur")); });
    on("rmStop", () => stop(v("rmNote")));
    on("rmOpen", () => { const c = cur(); if (c){ A.setClip && A.setClip(c.rid); A.openApp(TOOLS[c.tool].me) || A.openUrl(play(TOOLS[c.tool].me)); } });
    on("rmG", () => { const q = v("rmF"); if (q) A.openUrl("https://www.google.com/search?q=" + encodeURIComponent(q)); });
    on("rmD", () => { const q = v("rmF"); A.openUrl(q ? "https://drive.google.com/drive/search?q=" + encodeURIComponent(q) : "https://drive.google.com/drive/my-drive"); });
  }
  let iv = null;
  function open(){ open_ = true; box.style.display = "flex"; draw(); clearInterval(iv); iv = setInterval(() => { if (!document.hidden && cur()) { const n = $r("rmNote"); if (!(n && document.activeElement === n) && !(document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName))) draw(); } }, 30000); }
  function close(){ open_ = false; box.style.display = "none"; clearInterval(iv); }
  $r("rmX").onclick = close;
  try { const re = $r("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "🖥️"; b.title = "रिमोट मदद"; b.onclick = open; re.parentNode.insertBefore(b, re); } } catch(e) {}
  const CMD = [
    [/^\s*(रिमोट|remote)\s*(मदद|सहायता|कंट्रोल|control|help)?\s*$|^\s*(फ़ोन|फोन)\s*(कंट्रोल|नियंत्रण)\s*$/i, () => open()],
    [/^\s*(रिमोट|सत्र|कंट्रोल)\s*(बंद|stop)\s*(करो)?\s*$/i, () => stop("")]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ if (rx.test(String(t || ""))){ add("u", t); f(); return true; } }
    return o.apply(this, arguments); }; }
  // चालू सत्र भूल न जाएँ: 1 घंटे से ज़्यादा चले तो ऐप खुलने पर एक बार याद
  setTimeout(() => { const c = cur(); if (c && Date.now() - c.start > 3600e3 && S("rm_rem", "") !== c.id){ put("rm_rem", c.id); toast("🖥️ " + c.name + " वाला रिमोट सत्र अभी चालू है — काम हो गया हो तो बोलें: रिमोट बंद"); } }, 20000);
  window.DipRemote = {open, start, stop, sessions: SS, current: cur};
})();
