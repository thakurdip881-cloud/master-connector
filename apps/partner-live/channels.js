/* 📺 बॉस 5-12: 10-12 YouTube चैनल — 80% AI वीडियो (कॉमेडी, हंसी, फैमिली) + गाड़ी वाले वीडियो
   • चैनल की लिस्ट (जोड़ो / 🗑️ हटाओ), हर चैनल का "आज अपलोड हुआ या नहीं"
   • 🎬 आज का वीडियो: एक चैनल का पूरा तैयार माल — नाम, पहली 3 सेकंड की लाइन, सीन-दर-सीन कहानी, हर सीन का AI तस्वीर/वीडियो लिखावट (prompt), आवाज़ की बोली, लिखने की बातें, टैग, फ़ोटो पर लिखने की लाइन
   • 📋 आज का प्लान: सब चैनल का एक-एक आइडिया एक साथ (पुराने दोहराए बिना)
   • 🎙️ आवाज़-फ़ाइल: स्क्रिप्ट की आवाज़ फ़ोन की फ़्री आवाज़ से (Music/30-Partner), बिना नेट
   • सब फ़्री: Gemini (फ़्री चाबी) + फ़ोन की आवाज़. बोलकर भी: "मेरे चैनल", "चैनल जोड़ो: नाम - कॉमेडी", "<नाम> का वीडियो बनाओ", "आज का प्लान", "आवाज़ बनाओ", "अपलोड हो गया <नाम>", "किस चैनल में बाकी" */
(function(){
  const A = window.DipAI || null; if (!A || window.DipCh) return; window.DipCh = 1;
  const $c = id => document.getElementById(id);
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } }, W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const today = () => new Date().toDateString();
  const KINDS = ["कॉमेडी", "हंसी-मज़ाक", "फैमिली", "बच्चों की कहानी", "गाड़ी-सफ़र", "भक्ति", "ज्ञान की बातें", "खाना", "पर्सनल मार्केटिंग", "मार्केट टूल ढूँढना", "नया कंटेंट ढूँढना"];
  // 🔎 बॉस 6-12: कुछ चैनल/बोर्ड वीडियो नहीं, खोज वाले हैं (मार्केटिंग, टूल ढूँढना, नया कंटेंट ढूँढना) — उनका "आज का काम" Google से
  const isFind = c => /(ढूँढना|ढूंढना|मार्केटिंग|marketing)/i.test(c.t || "");
  const howTxt = c => c.how ? " THIS CHANNEL'S OWN WORKING METHOD (the Boss set it — follow strictly): " + c.how + ". " : "";
  let CH = J("yt_ch", []);
  const save = () => W("yt_ch", JSON.stringify(CH));
  const find = t => { const f = String(t || "").toLowerCase(); let b = null, bl = 0; CH.forEach(c => { const n = c.n.toLowerCase(); if (n && f.includes(n) && n.length > bl){ b = c; bl = n.length; } }); return b; };
  const upToday = c => c.up === today();
  const ago = c => { if (!c.upAt) return "अभी कोई अपलोड नहीं"; const d = Math.floor((Date.now() - c.upAt) / 864e5); return d === 0 ? "आज ✅" : d + " दिन पहले"; };

  // ===== AI को भेजना (सामान्य चैट से — दिखे, कॉपी हो, बोले) =====
  function ask(tag, prompt, show){ try { if (typeof busy !== "undefined" && busy) return toast("⏳ पिछला काम चल रहा है — एक पल बाद दबाएँ"); } catch(e) {}
    window.__chShow = show; try { lastVoice = true; } catch(e) {} send("[" + tag + "] " + prompt); }
  // चैट में लंबा prompt न दिखे — सिर्फ़ छोटा नाम
  if (typeof add === "function"){ const oa = add; window.add = function(c, t){
    if (c === "u" && typeof t === "string" && /^\[(चैनल वीडियो|चैनल प्लान|वीडियो सामान)\]/.test(t) && window.__chShow){ const s = window.__chShow; window.__chShow = ""; return oa.call(this, c, s); }
    return oa.apply(this, arguments); }; }

  const RULES = "Write everything for the Boss in very simple Hindi (Devanagari), except the AI image/video prompts which must be in simple English. Family-friendly, clean comedy, ORIGINAL — never copy known jokes, film/TV characters, cartoon characters, brands, songs or real people. Plain text, no markdown, number the parts 1-10 exactly.";
  function pack(c, extra){
    const old = (c.titles || []).slice(-15);
    if (isFind(c)){
      const p = "Daily work for the Boss's board/channel \"" + c.n + "\" (type: " + c.t + "). Search Google for the newest and best (free first) " + (/टूल/.test(c.t) ? "tools, apps and websites" : /मार्केटिंग/.test(c.t) ? "marketing ideas, trends and free promotion methods" : "content ideas, trends and topics") + " that he can use TODAY to grow his work and income. " + (extra ? "Focus: " + extra + ". " : "") + howTxt(c)
        + (old.length ? "Do NOT repeat: " + old.join(" | ") + ". " : "")
        + "Give: 1 नाम (one-line headline of today's best find). 2 पाँच चीज़ें — each: name, what it does in one simple line, free or paid, source site name, how the Boss uses it today in 1 line. 3 सबसे अच्छी एक — why. 4 आज का एक काम (ready post/message/video idea he can copy). Very simple Hindi, plain text, no markdown. Never invent tools or links.";
      window.__chPend = c.id;
      ask("चैनल वीडियो", p, "🔎 " + c.n + " — आज का काम" + (extra ? ": " + extra : ""));
      return;
    }
    const p = "Make ONE complete, ready-to-make YouTube Shorts AI video pack for the Boss's channel \"" + c.n + "\" (type: " + c.t + "). Vertical 9:16, 30-55 seconds. " + howTxt(c) + (extra ? "Topic/idea from the Boss: " + extra + ". " : "Pick a fresh, very relatable everyday Indian idea that makes families laugh. ")
      + (old.length ? "Do NOT repeat these earlier videos: " + old.join(" | ") + ". " : "")
      + "Parts: 1 नाम (catchy title with 1 emoji, under 60 letters). 2 पहली 3 सेकंड की लाइन (hook that stops scrolling). 3 किरदार (2-3 characters: name, age, look, clothes — the same look in every scene). "
      + "4 सीन-दर-सीन कहानी (5-6 scenes: क्या दिखेगा, कौन क्या बोलेगा, स्क्रीन पर लिखा). 5 AI prompts (one English prompt per scene for a free AI image/video maker: describe the same characters exactly each time, '3D cartoon style, bright colors, Indian home, vertical 9:16', no text in image). "
      + "6 आवाज़ की पूरी बोली (only the spoken lines in order, each line starting with the character name and a colon — for making the voice file). 7 नीचे लिखने की बातें (2-3 lines + 5 hashtags). 8 टैग (10, comma separated). 9 फ़ोटो पर लिखने की लाइन (3-4 words for thumbnail). "
      + "10 अपलोड: best time today (IST) + one line: if the video looks real (realistic people), choose 'हाँ' for altered/synthetic content when YouTube asks; for cartoon style it is not needed. " + RULES;
    window.__chPend = c.id;
    ask("चैनल वीडियो", p, "🎬 " + c.n + " — आज का वीडियो" + (extra ? ": " + extra : ""));
  }
  function plan(){
    if (!CH.length) return add("a", "📺 पहले अपने चैनल जोड़ें — ऊपर 📺 चैनल दबाएँ, या बोलें: चैनल जोड़ो: नाम - कॉमेडी");
    const L = CH.map((c, i) => (i + 1) + ". " + c.n + " (" + c.t + ")" + ((c.titles || []).length ? " — old: " + c.titles.slice(-5).join(" | ") : "")).join("\n");
    ask("चैनल प्लान", "Today's upload plan for the Boss's YouTube channels. For EACH channel give: channel name — one fresh video idea (title with emoji + one simple line what happens), different from its old videos. Keep each to 2 lines. Then one line: which 3 channels to make first today and why (very short). Channels:\n" + L + "\n" + RULES.replace(", number the parts 1-10 exactly", ""), "📋 आज का प्लान — " + CH.length + " चैनल");
  }
  function voice(){
    const a = String(window.__lastAns || ""); if (!a) return add("e", "🎙️ पहले किसी चैनल का 🎬 आज का वीडियो बनवाएँ");
    let m = a.match(/(?:^|\n)\s*6[.)\s:-]+[^\n]*\n?([\s\S]*?)(?:\n\s*7[.)\s:-])/); let txt = m ? m[1] : a;
    txt = txt.split("\n").map(l => l.replace(/^\s*[-•\d.)]+\s*/, "").replace(/^[^:：]{1,20}[:：]\s*/, "")).filter(l => l.trim()).join("। ");
    if (!A.ttsFile) return add("e", "🎙️ इसके लिए नया संस्करण चाहिए — ⬇️ अपडेट दबाएँ");
    const c = CH.find(x => x.id === window.__chLast) || {n: "आवाज़"};
    if (A.ttsFile(txt, c.n)) { add("a", "🎙️ आवाज़-फ़ाइल बना रहा हूँ…"); } else add("e", "⚠️ आवाज़-फ़ाइल नहीं बनी — फ़ोन की आवाज़ (Text-to-speech) चालू है? बोलें: आवाज़ सेटिंग खोलो");
  }
  window.onTtsFile = p => { if (p) { add("a", "✅ आवाज़-फ़ाइल बन गई: " + p + "\nAI वीडियो बनाने वाले ऐप में यही आवाज़ लगाएँ (गैलरी/फ़ाइल में Music › 30-Partner)."); try { hfSay("आवाज़ फ़ाइल बन गई"); } catch(e) {} } else add("e", "⚠️ आवाज़-फ़ाइल सेव नहीं हुई — फिर कोशिश करें"); };
  // जवाब आया → चैनल के पुराने नाम में जोड़ो (दोहराव न हो) + आवाज़ बटन
  if (typeof addAnswer === "function"){ const oa = addAnswer; window.addAnswer = function(text){
    const r = oa.apply(this, arguments);
    try { const id = window.__chPend; if (id){ window.__chPend = ""; window.__chLast = id; const c = CH.find(x => x.id === id);
        const m = String(text).match(/(?:^|\n)\s*1[.)\s:-]+(?:नाम[:：\s-]*)?([^\n]{3,90})/); if (c && m){ c.titles = (c.titles || []).concat(m[1].trim()).slice(-30); save(); }
        const d = add("a", "👇 अब:"); const act = document.createElement("div"); act.className = "act";
        const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
        mk("🎙️ आवाज़-फ़ाइल बनाओ", voice);
        mk("✅ अपलोड हो गया", () => { if (c) upDone(c); });
        mk("🔄 दूसरा आइडिया", () => { if (c) pack(c, "a completely different idea"); });
        d.appendChild(act); try { scrollEnd(); } catch(e) {} } } catch(e) {}
    return r; }; }
  function upDone(c){ c.up = today(); c.upAt = Date.now(); c.n_up = (c.n_up || 0) + 1; save(); add("a", "✅ " + c.n + " — आज का अपलोड लिख लिया (कुल " + c.n_up + ")"); draw(); }
  function pending(){ const p = CH.filter(c => !upToday(c)); return p.length ? "⏳ आज बाकी (" + p.length + "/" + CH.length + "): " + p.map(c => c.n).join(", ") : "✅ आज सारे चैनल पर अपलोड हो गया"; }

  // ===== 📺 चैनल पेज =====
  let box = null;
  function draw(){
    if (!box || box.style.display === "none") return;
    let h = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="flex:1;font-size:20px">📺 मेरे चैनल (' + CH.length + ')</b><button class="ib" id="chClose">↩ वापस</button></div>'
      + '<button class="big" id="chPlan" style="width:100%;margin-bottom:8px">📋 आज का प्लान (सब चैनल)</button>'
      + '<div style="color:var(--mut);font-size:14px;margin-bottom:8px">' + pending() + '</div>';
    CH.forEach((c, i) => {
      h += '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:10px"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1"><b>' + (i + 1) + '. ' + esc(c.n) + '</b><br><span style="font-size:13px;color:var(--mut)">' + esc(c.t) + ' · आख़िरी अपलोड: ' + ago(c) + (c.n_up ? ' · कुल ' + c.n_up : '') + (c.how ? '<br>✍️ ' + esc(c.how.slice(0, 80)) : '') + '</span></div></div>'
        + '<div class="act" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="ib chGo" data-i="' + i + '">' + (isFind(c) ? '🔎 आज का काम' : '🎬 आज का वीडियो') + '</button><button class="ib chHow" data-i="' + i + '">✍️ तरीका</button><button class="ib chIdea" data-i="' + i + '">💡 अपना आइडिया</button><button class="ib chUp" data-i="' + i + '">' + (upToday(c) ? "✅ आज हो गया" : "✅ अपलोड हुआ") + '</button><button class="ib chDel" data-i="' + i + '" style="border-color:#ef4444;color:#fca5a5">🗑️</button></div></div>';
    });
    h += '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px"><b>➕ नया चैनल</b>'
      + '<input id="chName" placeholder="चैनल का नाम" style="width:100%;margin:6px 0;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit">'
      + '<select id="chKind" style="width:100%;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit">' + KINDS.map(k => '<option>' + k + '</option>').join("") + '</select>'
      + '<button class="big" id="chAdd" style="width:100%;margin-top:8px">💾 चैनल जोड़ें</button></div>'
      + '<div style="color:var(--mut);font-size:13px;margin-top:10px">💡 कौन-सा वीडियो चला: YouTube Studio का स्क्रीनशॉट 📥 वाले डिब्बे में डालें — पार्टनर पढ़कर बताएगा क्या ज़्यादा चल रहा है।</div>';
    box.innerHTML = h;
    $c("chClose").onclick = () => box.style.display = "none";
    $c("chPlan").onclick = () => { box.style.display = "none"; plan(); };
    $c("chAdd").onclick = () => { const n = $c("chName").value.trim(); if (!n) return toast("चैनल का नाम लिखें"); addCh(n, $c("chKind").value); draw(); };
    box.querySelectorAll(".chGo").forEach(b => b.onclick = () => { box.style.display = "none"; pack(CH[+b.dataset.i]); });
    box.querySelectorAll(".chIdea").forEach(b => b.onclick = () => { const c = CH[+b.dataset.i]; if (b.parentNode.querySelector("input")) return;
      const inp = document.createElement("input"); inp.placeholder = "आइडिया लिखें (जैसे: सास-बहू और टीवी का रिमोट)"; inp.style.cssText = "flex:1 1 100%;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit";
      const go = document.createElement("button"); go.className = "ib"; go.textContent = "🎬 बनाओ"; go.onclick = () => { const x = inp.value.trim(); if (!x) return toast("आइडिया लिखें"); box.style.display = "none"; pack(c, x); };
      b.parentNode.appendChild(inp); b.parentNode.appendChild(go); inp.focus(); });
    box.querySelectorAll(".chHow").forEach(b => b.onclick = () => { const c = CH[+b.dataset.i]; if (b.parentNode.querySelector("textarea")) return;
      const ta = document.createElement("textarea"); ta.rows = 3; ta.value = c.how || ""; ta.placeholder = "इस चैनल के काम का तरीका (जैसे: गाँव की बोली, 2 किरदार, हर वीडियो 30 सेकंड, अंत में सवाल)"; ta.style.cssText = "flex:1 1 100%;margin-top:6px";
      const sv = document.createElement("button"); sv.className = "ib"; sv.textContent = "💾 तरीका सेव"; sv.onclick = () => { c.how = ta.value.trim().slice(0, 800); save(); toast("✅ " + c.n + " का तरीका सेव"); draw(); };
      b.parentNode.appendChild(ta); b.parentNode.appendChild(sv); ta.focus(); });
    box.querySelectorAll(".chUp").forEach(b => b.onclick = () => upDone(CH[+b.dataset.i]));
    box.querySelectorAll(".chDel").forEach(b => b.onclick = () => { const c = CH[+b.dataset.i]; if (!confirmDel(c)) return; CH.splice(+b.dataset.i, 1); save(); draw(); toast("🗑️ " + c.n + " हटाया"); });
  }
  let delAsk = 0, delWho = "";
  function confirmDel(c){ if (delWho === c.id && Date.now() - delAsk < 5000) { delWho = ""; return true; } delWho = c.id; delAsk = Date.now(); toast("🗑️ हटाने के लिए फिर से 🗑️ दबाएँ"); return false; }
  const esc = s => String(s || "").replace(/[&<>"]/g, x => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[x]));
  function addCh(n, t){ if (CH.find(c => c.n.toLowerCase() === n.toLowerCase())) { toast("यह चैनल पहले से है"); return null; }
    const c = {id: "c" + Date.now().toString(36), n: n, t: t || "कॉमेडी", titles: []}; CH.push(c); save(); toast("✅ " + n + " जुड़ गया"); return c; }
  function show(){
    if (!box){ box = document.createElement("div"); box.id = "chBox"; box.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom));font-size:17px"; document.body.appendChild(box); }
    box.style.display = "block"; draw(); box.scrollTop = 0;
  }
  window.DipChannels = {show, plan, pack: (n, x) => { const c = find(n); if (c) pack(c, x); }, list: () => CH};

  // ऊपर 📺 बटन
  const H = document.querySelector("header");
  if (H && !$c("chHB")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "chHB"; b.style.cssText = "border-color:#f87171;color:#fca5a5"; b.innerHTML = "📺<br><small>चैनल</small>"; b.onclick = show;
    const ed = $c("hbEdit"); H.insertBefore(b, ed || $c("setBtn"));
    try { const o = JSON.parse(S("hb_order", "[]")); const i = o.indexOf("chHB"); if (i >= 0){ const nx = o.slice(i + 1).map(x => $c(x)).find(x => x); if (nx) H.insertBefore(b, nx); } } catch(e) {} }

  // ===== बोलकर / लिखकर =====
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim(); let m;
    if (/^\[/.test(s)) return o.apply(this, arguments);
    if (/^(मेरे|सारे|सभी)?\s*(चैनल|चॅनल|channel)(\s*(दिखाओ|खोलो|लिस्ट|की लिस्ट))?\s*[।.]?$/i.test(s)){ add("u", t); show(); return true; }
    if ((m = s.match(/^(?:नया\s*)?(?:चैनल|channel)\s*(?:जोड़ो|जोडो|जोड़\s*दो|बनाओ|add)\s*[:：-]?\s*(.+)$/i))){ add("u", t);
      let [n, k] = m[1].split(/\s*[-–—,]\s*/); k = KINDS.find(x => k && x.includes(k.trim())) || (k ? k.trim() : "कॉमेडी");
      const c = addCh(n.trim(), k); if (c) add("a", "✅ चैनल जुड़ गया: " + c.n + " (" + c.t + ") — कुल " + CH.length); return true; }
    if ((m = s.match(/^(.+?)\s+(?:का|की)\s+(?:तरीका|काम\s*का\s*तरीका|नियम)\s*[:：-]\s*([\s\S]{3,})$/))){ const c = find(m[1]); if (c){ add("u", t); c.how = m[2].trim().slice(0, 800); save(); add("a", "✍️ " + c.n + " का तरीका सेव — अब इसका हर काम इसी हिसाब से।"); return true; } }
    if (/^(आज\s*का|आज\s*के)\s*(वीडियो\s*)?(प्लान|योजना|आइडिया)\s*(बताओ|बनाओ|दो)?\s*[।.]?$/.test(s)){ add("u", t); plan(); return true; }
    if (/^(आवाज़|आवाज|वॉइस|voice)\s*(फ़ाइल|फाइल)?\s*(बनाओ|बना\s*दो)\s*[।.]?$/i.test(s)){ add("u", t); voice(); return true; }
    if (/(किस|कौन)\s*(से)?\s*चैनल.*(बाकी|नहीं\s*हुआ|रह\s*गया)/.test(s)){ add("u", t); add("a", pending()); try { hfSay(pending()); } catch(e) {} return true; }
    if ((m = s.match(/^(?:(.+?)\s+(?:पर|में|का)\s+)?अपलोड\s*(?:हो\s*गया|हुआ|कर\s*दिया)\s*(.*)$/))){ const c = find((m[1] || "") + " " + (m[2] || "")); if (c){ add("u", t); upDone(c); return true; } }
    if ((m = s.match(/^(.+?)\s+(?:का|की|पर|के\s*लिए)\s+(?:आज\s*का\s*)?(?:वीडियो|विडियो|शॉर्ट्स?|स्क्रिप्ट)\s*(?:बनाओ|बना\s*दो|तैयार\s*करो|लिखो)\s*[:：-]?\s*(.*)$/))){ const c = find(m[1]); if (c){ add("u", t); pack(c, m[2]); return true; } }
    if (/^(वीडियो\s*रिपोर्ट|कौन\s*सा\s*वीडियो\s*चला|कौनसा\s*वीडियो\s*चला)\s*[।.?]?$/.test(s)){ add("u", t); add("a", "📊 YouTube Studio खोल रहा हूँ — वहाँ का स्क्रीनशॉट लेकर 📥 वाले डिब्बे में डालें, पढ़कर बताऊँगा कौन-सा वीडियो ज़्यादा चला और आगे क्या बनाएँ।"); try { A.openUrl("https://studio.youtube.com"); } catch(e) {} return true; }
    return o.apply(this, arguments); }; }

  // ===== AI को: चैनल की लिस्ट (वीडियो/चैनल की बात हो तभी) =====
  if (typeof sysText === "function"){ const os = sysText; window.sysText = function(){
    let x = os.apply(this, arguments); const q = String((typeof lastQ !== "undefined" && lastQ) || "");
    if (CH.length && /(चैनल|वीडियो|विडियो|यूट्यूब|youtube|शॉर्ट|कॉमेडी|स्क्रिप्ट|कंटेंट|content|आइडिया|फैमिली|हंसी)/i.test(q))
      x += "\nBOSS'S YOUTUBE CHANNELS (80% AI videos — comedy, laughter, family; rest driving videos): " + CH.map(c => c.n + " (" + c.t + ", last upload " + ago(c) + ")").join("; ") + ". He can say: '<channel> का वीडियो बनाओ', 'आज का प्लान', 'आवाज़ बनाओ', 'अपलोड हो गया <channel>'.";
    return x; }; }

  // दिन में पहली बार ऐप खुले → बाकी चैनल की याद (बिना AI — सीमा नहीं लगती)
  setTimeout(() => { if (CH.length && S("ch_day", "") !== today() && new Date().getHours() >= 7){ W("ch_day", today());
    const d = add("a", "📺 " + pending()); const act = document.createElement("div"); act.className = "act";
    const b = document.createElement("button"); b.textContent = "📋 आज का प्लान बनाओ"; b.onclick = () => { act.remove(); plan(); }; act.appendChild(b); d.appendChild(act); } }, 4000);
})();
