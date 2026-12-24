/* 💰 कमाई मैनेजर (बॉस 2-12) — इसी 30% Partner में (नया ऐप नहीं)
   📊 हिसाब: रोज़ की कमाई (YouTube, Facebook, Telegram, रेफ़रल, एफ़िलिएट, अपना सामान…) — दिन/हफ़्ता/महीना + कौन सा काम ज़्यादा कमा रहा
   ✍️ कंटेंट: विषय बताइए → Gemini (फ़्री) YouTube टाइटल/डिस्क्रिप्शन/टैग/स्क्रिप्ट + Facebook पोस्ट + Telegram पोस्ट
   📤 प्रकाशित (सिर्फ़ ✅ Allow के बाद, अधिकृत तरीके से):
      • Telegram: अपने बॉट से अपने चैनल/ग्रुप में (Telegram Bot API, फ़्री) — या Telegram ऐप खुलता है
      • Facebook: पोस्ट तैयार होकर Facebook ऐप खुलता है — Post आप दबाते हैं
      • YouTube: फ़ोन की वीडियो + टाइटल लेकर YouTube ऐप का अपलोड पेज खुलता है — Publish आप दबाते हैं
   🔗 लिंक: रेफ़रल (पहले वाले रेफ़र लिंक भी) + एफ़िलिएट लिंक — भेजने की गिनती
   🛍️ सामान: अपना सामान + UPI पेमेंट लिंक (फ़्री, कोई गेटवे नहीं) → "बिका" दबाते ही हिसाब में
   📥 Telegram मैसेज: बॉट को आए मैसेज पढ़ना, कॉपी करना, Gemini से काम करवाना
   पैसा कभी नहीं भेजता. बॉट की चाबी सिर्फ़ इस फ़ोन में, 🔒 बैकअप/रिपोर्ट में नहीं जाती. सारा डेटा फ़ोन में (रोज़ के बैकअप में शामिल).
   बोलें: "कमाई" / "कमाई जोड़ो 500 यूट्यूब" / "आज की कमाई" / "पोस्ट बनाओ <विषय>" / "टेलीग्राम मैसेज पढ़ो" */
(function(){
  if (window.DipIncome) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const rs = n => "₹" + Math.round(+n || 0).toLocaleString("en-IN");
  const day = (t) => { const d = t ? new Date(t) : new Date(); const z = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  const sw = (st, live) => { try { setWork("income", st, live); } catch(e) {} };
  const SRC = {yt: ["▶️", "YouTube"], fb: ["📘", "Facebook"], tg: ["✈️", "Telegram"], ref: ["🔗", "रेफ़रल"], aff: ["🛒", "एफ़िलिएट"], prod: ["🛍️", "अपना सामान"], free: ["💼", "फ़्रीलांस"], oth: ["💰", "दूसरा"]};
  const SRC_RX = [["yt", /यूट्यूब|youtube|यू\s*ट्यूब/i], ["fb", /फ़ेसबुक|फेसबुक|facebook/i], ["tg", /टेलीग्राम|telegram/i], ["ref", /रेफ़र|रेफर|refer/i], ["aff", /एफ़िलिएट|एफिलिएट|affiliate|अमेज़न|amazon|flipkart/i], ["prod", /सामान|प्रोडक्ट|product|बिक्री/i], ["free", /फ़्रीलांस|फ्रीलांस|freelanc/i]];
  const srcOf = t => (SRC_RX.find(([k, rx]) => rx.test(t)) || ["oth"])[0];

  // ===== डेटा =====
  const E = () => J("inc_e", []), saveE = v => put("inc_e", JSON.stringify(v.slice(0, 3000)));
  const P = () => J("inc_p", []), saveP = v => put("inc_p", JSON.stringify(v));
  const LK = () => J("inc_l", []), saveLK = v => put("inc_l", JSON.stringify(v));
  // ⭐ लिंक के पॉइंट (बॉस 2-12: लिंक पर कमाई नहीं, पॉइंट) — अलग डिब्बा, कमाई के हिसाब में नहीं जुड़ते
  const LP = () => J("inc_lp", []), saveLP = v => put("inc_lp", JSON.stringify(v.slice(0, 3000)));
  const ptsOf = id => LP().filter(x => x.l === String(id)).reduce((t, x) => t + (+x.p || 0), 0);
  const addPts = (id, p) => { p = Math.round(+p || 0); if (!(p > 0) || !id) return 0; const L = LP(); L.unshift({id: Date.now().toString(36), l: String(id), p, d: day()}); saveLP(L); return p; };
  const POSTS = () => J("inc_posts", []), savePosts = v => put("inc_posts", JSON.stringify(v.slice(0, 100)));
  function addEntry(amt, src, note, d, lk){ amt = +amt; if (!(amt > 0)) return null; const e = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d: d || day(), a: Math.round(amt * 100) / 100, s: SRC[src] ? src : "oth", n: String(note || "").slice(0, 80)};
    if (lk) e.l = String(lk);
    const L = E(); L.unshift(e); saveE(L); try { window.DipHub && DipHub.emit("income:add", e); } catch(x) {} return e; }

  // ===== 📊 हिसाब और विश्लेषण =====
  function sum(from, to){ const r = {total: 0, by: {}}; E().forEach(e => { if (e.d >= from && e.d <= to){ r.total += e.a; r.by[e.s] = (r.by[e.s] || 0) + e.a; } }); return r; }
  const back = n => day(Date.now() - n * 864e5);
  function analysis(){
    const t = sum(day(), day()), w = sum(back(6), day()), pw = sum(back(13), back(7)), m = sum(day().slice(0, 8) + "01", day()), all = sum("0000", "9999");
    const rank = Object.entries(m.by).sort((a, b) => b[1] - a[1]);
    const L = ["💰 कमाई का हिसाब", "आज: " + rs(t.total) + " · 7 दिन: " + rs(w.total) + " · इस महीने: " + rs(m.total) + " · कुल: " + rs(all.total)];
    if (pw.total || w.total){ const ch = pw.total ? Math.round((w.total - pw.total) * 100 / pw.total) : 100; L.push("पिछले 7 दिन के मुकाबले: " + (ch >= 0 ? "⬆️ " : "⬇️ ") + Math.abs(ch) + "%"); }
    if (rank.length){ L.push("", "🏆 इस महीने सबसे ज़्यादा कमाई:"); rank.forEach(([k, v], i) => L.push((i + 1) + ". " + SRC[k][0] + " " + SRC[k][1] + " — " + rs(v) + " (" + Math.round(v * 100 / m.total) + "%)"));
      const wk = Object.entries(w.by), pk = pw.by; const up = wk.filter(([k, v]) => v > (pk[k] || 0)).map(([k]) => SRC[k][1]), dn = Object.keys(pk).filter(k => (w.by[k] || 0) < pk[k]).map(k => SRC[k][1]);
      if (up.length) L.push("⬆️ बढ़ रहा: " + up.join(", ")); if (dn.length) L.push("⬇️ घट रहा: " + dn.join(", "));
      L.push("👉 सलाह: सबसे ज़्यादा समय " + SRC[rank[0][0]][1] + " पर लगाएँ" + (rank.length > 1 ? ", " + SRC[rank[rank.length - 1][0]][1] + " को कम" : "")); }
    else L.push("", "इस महीने अभी कोई कमाई दर्ज नहीं — बोलें: कमाई जोड़ो 500 यूट्यूब");
    const ps = POSTS().filter(p => p.at > Date.now() - 7 * 864e5); if (ps.length) L.push("", "📤 7 दिन में पोस्ट: " + ps.length + " (" + ["yt", "fb", "tg"].map(k => SRC[k][1] + " " + ps.filter(p => p.to === k).length).join(", ") + ")");
    return L.join("\n");
  }

  // ===== ✍️ कंटेंट (Gemini, फ़्री) =====
  function gem(q, maxTok){
    return new Promise(done => {
      if (!(typeof curKey === "function" && curKey()) || !A || !A.ask) return done({err: "Gemini चाबी नहीं लगी"});
      const L = (typeof MODELS_FULL !== "undefined" ? MODELS_FULL : ["gemini-flash-latest"]);
      const go = i => { const id = "inc" + (++reqN);
        pending[id] = res => { let r; try { r = JSON.parse(res); } catch(e) { r = {code: 0}; }
          if (r.code === 200){ let x = ""; try { x = JSON.parse(r.body).candidates[0].content.parts.map(p => p.text || "").join("").trim(); } catch(e) {} return done(x ? {t: x} : {err: "खाली जवाब"}); }
          if (i + 1 < L.length && (r.code === 404 || r.code === 429 || r.code >= 500)) return go(i + 1);
          done({err: "Gemini से जवाब नहीं आया (" + (r.code || "नेट") + ")"}); };
        A.ask(curKey(), L[i], JSON.stringify([{role: "user", parts: [{text: q}]}]), id, "Reply in simple Hindi (Devanagari) unless asked otherwise. Plain text, no ** or #.", false, maxTok || 1500); };
      go(0);
    });
  }
  async function makeContent(topic){
    if (window.DipLimit && !DipLimit.ok("low")){ DipLimit.enqueue({type: "cmd", text: "पोस्ट बनाओ " + topic}, "कंटेंट (कम ज़रूरी) — सीमा पास"); return {err: "सीमा पास है — कंटेंट कल की कतार में रखा, सीमा भरते ही बनेगा"}; }
    sw("✍️ पोस्ट/वीडियो का कंटेंट बना रहा हूँ…", true);
    const q = "विषय: " + topic + "\nइस विषय पर ऑनलाइन कमाई के लिए कंटेंट बनाओ। ठीक इसी ढाँचे में, हर हिस्सा अपने निशान के बाद:\n" +
      "[YT_TITLE] YouTube वीडियो का टाइटल (60 अक्षर तक, आकर्षक, सच्चा — कोई झूठा दावा नहीं)\n[YT_DESC] YouTube डिस्क्रिप्शन (5-8 लाइन + 5 हैशटैग)\n[YT_TAGS] 10 टैग, कॉमा से\n" +
      "[YT_SCRIPT] 60-90 सेकंड की वीडियो स्क्रिप्ट (शुरुआत का हुक, 3 मुख्य बात, आख़िर में सब्सक्राइब/लिंक की अपील)\n[FB] Facebook पोस्ट (4-6 लाइन, इमोजी के साथ)\n[TG] Telegram चैनल पोस्ट (3-5 लाइन)\n" +
      "नियम: आसान हिंदी, कोई झूठा कमाई का वादा नहीं, कोई गलत जानकारी नहीं.";
    const r = await gem(q, 2000); if (r.err){ sw("रुका: " + r.err); return {err: r.err}; }
    const part = k => { const m = r.t.match(new RegExp("\\[" + k + "\\]\\s*([\\s\\S]*?)(?=\\n\\s*\\[(?:YT_TITLE|YT_DESC|YT_TAGS|YT_SCRIPT|FB|TG)\\]|$)")); return m ? m[1].trim() : ""; };
    const c = {id: Date.now(), topic, at: Date.now(), ytT: part("YT_TITLE"), ytD: part("YT_DESC"), ytTags: part("YT_TAGS"), ytS: part("YT_SCRIPT"), fb: part("FB"), tg: part("TG"), raw: r.t};
    if (!c.fb && !c.tg && !c.ytT) c.fb = c.tg = r.t;
    const L = J("inc_c", []); L.unshift(c); put("inc_c", JSON.stringify(L.slice(0, 20)));
    sw("कंटेंट तैयार ✅"); return c;
  }

  // ===== 📤 प्रकाशित (Allow के बाद ही) =====
  function allow(text, run){
    close(); const d = add("a", "🔐 अनुमति चाहिए:\n" + text); if (!d) return;
    const act = document.createElement("div"); act.className = "act";
    const y = document.createElement("button"); y.textContent = "✅ Allow"; const n = document.createElement("button"); n.textContent = "❌ नहीं";
    y.onclick = () => { act.remove(); try { run(); } catch(e) { add("e", "⚠️ " + e.message); } }; n.onclick = () => { act.remove(); add("a", "ठीक है, कुछ नहीं भेजा।"); };
    act.appendChild(y); act.appendChild(n); d.appendChild(act);
  }
  const tgTok = () => S("inc_tg_tok", ""), tgChat = () => S("inc_tg_chat", "");
  const logPost = (to, topic, how) => { const L = POSTS(); L.unshift({at: Date.now(), to, topic: String(topic || "").slice(0, 60), how}); savePosts(L); };
  async function tgPost(text, topic){
    if (tgTok() && tgChat()){
      sw("✈️ Telegram चैनल में भेज रहा हूँ…", true);
      const r = await http("POST", "https://api.telegram.org/bot" + tgTok() + "/sendMessage", "", {chat_id: tgChat(), text: text.slice(0, 4000), disable_web_page_preview: false});
      const ok = r.c === 200 && r.b && r.b.ok;
      if (ok){ logPost("tg", topic, "bot"); sw("Telegram में भेज दिया ✅"); add("a", "✅ Telegram चैनल/ग्रुप में पोस्ट हो गया"); }
      else { sw("रुका: Telegram"); add("e", "⚠️ Telegram पोस्ट नहीं हुआ (" + r.c + ")" + (r.b && r.b.description ? ": " + String(r.b.description).slice(0, 100) : "") + "\n👉 बॉट को चैनल में Admin बनाया है? चैनल ID सही है? (💰 कमाई → ⚙️)"); }
      return ok;
    }
    A.setClip && A.setClip(text); A.openUrl("https://t.me/share/url?url=" + encodeURIComponent(" ") + "&text=" + encodeURIComponent(text.slice(0, 3000)));
    logPost("tg", topic, "app"); add("a", "✈️ Telegram खुल गया — चैट/चैनल चुनकर भेजें आप दबाएँ (text कॉपी भी है)"); return true;
  }
  function fbPost(text, topic){ const r = A.postFb ? A.postFb(text) : ""; if (!r){ A.setClip && A.setClip(text); A.openUrl("https://www.facebook.com/"); }
    A.setClip && A.setClip(text); logPost("fb", topic, "app"); add("a", "📘 Facebook खुल गया — पोस्ट तैयार है (कॉपी भी है)। Post आप दबाएँ।"); }
  async function ytPost(c){
    const t = (c.ytT || c.topic) + "\n\n" + (c.ytD || "") + (c.ytTags ? "\n\n" + c.ytTags : "");
    A.setClip && A.setClip(t);
    let vids = []; try { vids = await window.DipSab.find("", "video"); } catch(e) {}
    if (!vids || !vids.length){ A.openApp && A.openApp("com.google.android.youtube"); add("a", "▶️ YouTube खुल गया — टाइटल/डिस्क्रिप्शन कॉपी है। फ़ोन में कोई वीडियो नहीं मिली, पहले वीडियो रिकॉर्ड करें।"); return; }
    try { window.DipSab && document.getElementById("sbX").click(); } catch(e) {}
    const d = add("a", "▶️ कौन सी वीडियो YouTube पर डालनी है? (सबसे नई ऊपर)"); const act = document.createElement("div"); act.className = "act";
    vids.slice(0, 6).forEach(v => { const b = document.createElement("button"); b.textContent = "🎬 " + v.n.slice(0, 22) + " · " + new Date(v.d).toLocaleDateString("hi-IN");
      b.onclick = () => { act.remove(); if (A.shareMedia && A.shareMedia("com.google.android.youtube", v.u, v.m, t)){ logPost("yt", c.topic, "app"); add("a", "▶️ YouTube का अपलोड पेज खुल गया — टाइटल/डिस्क्रिप्शन कॉपी है (लंबा दबाकर पेस्ट करें)। Publish आप दबाएँ।"); } else add("e", "⚠️ YouTube नहीं खुला — YouTube ऐप फ़ोन में है?"); };
      act.appendChild(b); });
    d.appendChild(act);
  }

  // ===== 📥 Telegram मैसेज पढ़ना (बॉट को आए) =====
  async function tgRead(){
    if (!tgTok()) return {err: "पहले 💰 कमाई → ⚙️ में अपने बॉट की चाबी डालें"};
    sw("📥 Telegram मैसेज ला रहा हूँ…", true);
    // offset नहीं भेजते — मैसेज "पढ़ा हुआ" नहीं होते, दूसरी जगह (MASTER CONNECTOR) से टकराव नहीं
    const r = await http("GET", "https://api.telegram.org/bot" + tgTok() + "/getUpdates?limit=30&allowed_updates=" + encodeURIComponent('["message","channel_post","my_chat_member"]'), "");
    if (!(r.c === 200 && r.b && r.b.ok)){ sw("रुका: Telegram"); return {err: "Telegram से नहीं मिला (" + r.c + ")"}; }
    const L = (r.b.result || []).map(u => u.message || u.channel_post).filter(m => m && (m.text || m.caption)).map(m => ({at: m.date * 1000, from: (m.from && (m.from.first_name || m.from.username)) || (m.chat && m.chat.title) || "", t: m.text || m.caption})).reverse();
    // बॉस का नियम (2-12): मैसेज में recruitment हो → छोड़ दो; बाकी → 30% Partner को (हर मैसेज एक ही बार)
    const all = L.length, keep = L.filter(m => !TG_SKIP.test(m.t)), skip = all - keep.length;
    const seen = J("inc_tg_fw", []), fresh = keep.filter(m => !seen.includes(m.at + "|" + m.from));
    if (fresh.length && typeof window.send === "function"){
      put("inc_tg_fw", JSON.stringify(seen.concat(fresh.map(m => m.at + "|" + m.from)).slice(-300)));
      try { window.send("Telegram पर ये " + fresh.length + " नए मैसेज आए हैं — हर एक को समझकर बताओ इसमें क्या काम है (भेजना मत):\n\n" + fresh.map((m, i) => (i + 1) + ". " + (m.from || "?") + ": " + m.t.slice(0, 500)).join("\n").slice(0, 3000)); } catch(e) {}
    }
    sw(keep.length + " मैसेज ✅" + (skip ? " · " + skip + " recruitment वाले छोड़े" : "") + (fresh.length ? " · " + fresh.length + " नए 30% Partner को भेजे" : ""));
    return {L: keep, skip, fw: fresh.length};
  }
  const TG_SKIP = /recruit|रिक्रूट|भर्ती/i;

  // ===== पेज =====
  let open_ = false, tab = "hisab", lastC = null, tgL = null, editId = null, pickId = null;
  const css = document.createElement("style");
  css.textContent = "#icBox{position:fixed;inset:0;z-index:62;background:#0b1220;display:none;flex-direction:column}#icBox .r{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:8px}#icBox .m{color:var(--mut);font-size:13px}#icBox h4{margin:12px 0 6px;color:#93c5fd}#icTabs{display:flex;gap:5px;padding:6px 8px;overflow-x:auto}#icTabs button{flex:1;padding:10px 6px;font-size:13.5px;border-radius:12px;white-space:nowrap}#icTabs button.on{background:#15803d;color:#fff}#icBox input,#icBox select,#icBox textarea{padding:11px;font-size:16px;border-radius:12px;background:var(--card);color:var(--txt);border:1px solid var(--line);width:100%;box-sizing:border-box;margin-bottom:6px}#icBox .big{font-size:24px;font-weight:700}#icBox .g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}#icBox .g div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px;text-align:center;font-size:12.5px}#icBox .g b{display:block;font-size:17px}#icBox .bw{width:100%;padding:12px;border-radius:12px;margin-bottom:6px}";
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "icBox";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13203a"><b style="flex:1;color:#86efac">💰 कमाई मैनेजर</b><button class="ib" id="icX">✖</button></div>' +
    '<div id="icTabs"><button data-t="hisab">📊 हिसाब</button><button data-t="post">✍️ पोस्ट</button><button data-t="link">🔗 लिंक</button><button data-t="prod">🛍️ सामान</button><button data-t="tgin">📥 Telegram</button><button data-t="set">⚙️</button></div>' +
    '<div id="icBody" style="flex:1;overflow-y:auto;padding:6px 12px"></div>';
  document.body.appendChild(box);
  const $i = id => document.getElementById(id);
  const opts = sel => Object.entries(SRC).map(([k, v]) => '<option value="' + k + '"' + (k === sel ? " selected" : "") + '>' + v[0] + ' ' + v[1] + '</option>').join("");

  function draw(){
    if (!open_) return; const H = [];
    box.querySelectorAll("#icTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
    if (tab === "hisab"){
      const t = sum(day(), day()), w = sum(back(6), day()), m = sum(day().slice(0, 8) + "01", day());
      H.push('<div class="g"><div><b>' + rs(t.total) + '</b>आज</div><div><b>' + rs(w.total) + '</b>7 दिन</div><div><b>' + rs(m.total) + '</b>इस महीने</div></div>');
      H.push('<h4>➕ कमाई जोड़ें</h4><input id="icAmt" type="number" inputmode="decimal" placeholder="रकम ₹"><select id="icSrc">' + opts("yt") + '</select><input id="icNote" placeholder="नोट (वैकल्पिक)"><input id="icDay" type="date" value="' + day() + '"><button class="bw" id="icAdd" style="background:#15803d;color:#fff">✅ जोड़ें</button>');
      H.push('<h4>🏆 कौन सा काम ज़्यादा कमा रहा (इस महीने)</h4>');
      const rank = Object.entries(m.by).sort((a, b) => b[1] - a[1]), mx = rank.length ? rank[0][1] : 1;
      H.push(rank.length ? rank.map(([k, v]) => '<div class="r"><span style="font-size:18px">' + SRC[k][0] + '</span><div style="flex:1"><b>' + SRC[k][1] + '</b> — ' + rs(v) + '<div style="height:8px;border-radius:4px;background:#1e293b;margin-top:5px"><div style="height:100%;width:' + Math.round(v * 100 / mx) + '%;background:#22c55e;border-radius:4px"></div></div></div></div>').join("") : '<div class="m">अभी कुछ दर्ज नहीं</div>');
      H.push('<button class="bw" id="icAna">📋 पूरा हिसाब और विश्लेषण</button><button class="bw" id="icAI">🤖 Gemini से कमाई बढ़ाने की सलाह</button>');
      H.push('<h4>🕒 हाल की एंट्री</h4>' + (E().slice(0, 15).map(e => '<div class="r"><span>' + SRC[e.s][0] + '</span><div style="flex:1"><b>' + rs(e.a) + '</b> · ' + SRC[e.s][1] + '<div class="m">' + esc(e.d) + (e.n ? ' · ' + esc(e.n) : '') + '</div></div><button data-del="' + e.id + '">✖</button></div>').join("") || '<div class="m">—</div>'));
    } else if (tab === "post"){
      H.push('<h4>✍️ किस विषय पर वीडियो/पोस्ट?</h4><input id="icTopic" placeholder="जैसे: घर बैठे मोबाइल से कमाई के 3 सही तरीके"><button class="bw" id="icMake" style="background:#15803d;color:#fff">✨ कंटेंट बनाओ (Gemini, फ़्री)</button>');
      const c = lastC || J("inc_c", [])[0];
      if (c){ H.push('<h4>📝 ' + esc(c.topic) + '</h4>');
        const blk = (t, v, k) => v ? '<div class="r"><div style="flex:1;min-width:0"><b>' + t + '</b><div style="white-space:pre-wrap;font-size:14px;margin-top:4px">' + esc(v) + '</div></div><button data-cp="' + k + '">📋</button></div>' : '';
        H.push(blk("▶️ YouTube टाइटल", c.ytT, "ytT") + blk("▶️ डिस्क्रिप्शन", c.ytD, "ytD") + blk("🏷️ टैग", c.ytTags, "ytTags") + blk("🎬 वीडियो स्क्रिप्ट", c.ytS, "ytS") + blk("📘 Facebook पोस्ट", c.fb, "fb") + blk("✈️ Telegram पोस्ट", c.tg, "tg"));
        H.push('<h4>📤 प्रकाशित करें (आपकी ✅ Allow के बाद)</h4><button class="bw" id="icPtg">✈️ Telegram ' + (tgTok() && tgChat() ? "चैनल में भेजें" : "में खोलें") + '</button><button class="bw" id="icPfb">📘 Facebook में खोलें</button><button class="bw" id="icPyt">▶️ वीडियो चुनकर YouTube में खोलें</button>'); }
      const ps = POSTS().slice(0, 8); if (ps.length) H.push('<h4>🕒 हाल की पोस्ट</h4>' + ps.map(p => '<div class="m">' + SRC[p.to][0] + ' ' + new Date(p.at).toLocaleString("hi-IN") + ' · ' + esc(p.topic) + (p.how === "bot" ? " · ✅ भेजी" : " · ऐप खोला") + '</div>').join(""));
    } else if (tab === "link"){
      const old = J("ref_links", []);
      const ed = editId ? LK().find(z => z.id === editId) : null; if (editId && !ed) editId = null;
      H.push('<h4>' + (ed ? '✏️ लिंक बदलें' : '➕ रेफ़रल / एफ़िलिएट लिंक') + '</h4><input id="icLn" placeholder="नाम (जैसे: Amazon जूते)" value="' + esc(ed ? ed.n : "") + '"><input id="icLu" placeholder="https://… लिंक" value="' + esc(ed ? ed.u : "") + '"><select id="icLt"><option value="aff"' + (ed && ed.t !== "ref" ? " selected" : "") + '>🛒 एफ़िलिएट</option><option value="ref"' + (ed && ed.t === "ref" ? " selected" : "") + '>🔗 रेफ़रल</option></select><button class="bw" id="icLadd">' + (ed ? '✅ बदलाव सेव करें' : '✅ सेव करें') + '</button>' + (ed ? '<button class="bw" id="icLcancel">❌ रहने दें</button>' : ''));
      const all = LK().map(l => Object.assign({own: 1}, l)).concat(old.map(l => ({id: "r" + l.id, n: l.n, u: l.u, t: "ref", c: 0})));
      if (all.length) H.push('<h4>⭐ लिंक के पॉइंट जोड़ें</h4><select id="icLe">' + all.map(l => '<option value="' + esc(l.id) + '"' + (l.id === pickId ? " selected" : "") + '>' + (l.t === "aff" ? "🛒 " : "🔗 ") + esc(l.n) + '</option>').join("") + '</select><input id="icLa" type="number" inputmode="numeric" placeholder="पॉइंट"><button class="bw" id="icLearn" style="background:#15803d;color:#fff">✅ पॉइंट जोड़ें</button>');
      const allSorted = all.slice().sort((a, b) => ptsOf(b.id) - ptsOf(a.id));
      H.push('<h4>🔗 आपके लिंक (' + all.length + ') — ज़्यादा पॉइंट वाला ऊपर</h4>' + (allSorted.map(l => '<div class="r"><span>' + (l.t === "aff" ? "🛒" : "🔗") + '</span><div style="flex:1;min-width:0"><b>' + esc(l.n) + '</b><div class="m" style="word-break:break-all">' + esc(l.u) + '</div><div class="m">भेजा: ' + (l.c || 0) + ' बार · ⭐ पॉइंट: ' + ptsOf(l.id) + (l.own ? '' : ' · (पुराना रेफ़र लिंक)') + '</div></div><div style="display:flex;flex-direction:column;gap:4px"><button data-ls="' + esc(l.id) + '" data-to="tg">✈️</button><button data-ls="' + esc(l.id) + '" data-to="fb">📘</button><button data-ls="' + esc(l.id) + '" data-to="wa">🟢</button><button data-le="' + esc(l.id) + '" title="पॉइंट जोड़ें">⭐</button>' + (l.own ? '<button data-led="' + esc(l.id) + '" title="बदलें">✏️</button><button data-ldel="' + esc(l.id) + '" title="हटाएँ">🗑️</button>' : '') + '</div></div>').join("") || '<div class="m">कोई लिंक नहीं</div>'));
      H.push('<div class="m">⭐ लिंक चुनकर पॉइंट जोड़ें। बोलकर भी: "लिंक पॉइंट 50 Amazon"।</div><div class="m">🗄️ लिंक और पॉइंट रोज़ के बैकअप में जाते हैं — फ़ोन बदलें तो ⚙️ में "बैकअप से वापस लाएँ"।</div>');
    } else if (tab === "prod"){
      H.push('<h4>➕ अपना सामान</h4><input id="icPn" placeholder="नाम"><input id="icPp" type="number" inputmode="decimal" placeholder="दाम ₹"><input id="icPd" placeholder="छोटा विवरण"><button class="bw" id="icPadd">✅ सेव करें</button>');
      if (!S("inc_upi", "")) H.push('<div class="m" style="color:#fbbf24">⚠️ पैसे लेने के लिए ⚙️ में अपनी UPI ID डालें</div>');
      H.push('<h4>🛍️ सामान (' + P().length + ')</h4>' + (P().map(p => '<div class="r"><div style="flex:1"><b>' + esc(p.n) + '</b> — ' + rs(p.p) + '<div class="m">' + esc(p.d || "") + ' · बिका: ' + (p.sold || 0) + '</div></div><div style="display:flex;flex-direction:column;gap:4px"><button data-sell="' + p.id + '">📤 बेचें</button><button data-sold="' + p.id + '">✅ बिका</button><button data-pdel="' + p.id + '">🗑️</button></div></div>').join("") || '<div class="m">अभी कोई सामान नहीं</div>'));
    } else if (tab === "tgin"){
      H.push('<div class="m">आपके 30% Partner वाले बॉट को आए मैसेज (पिछले 24 घंटे)। MASTER CONNECTOR वाले बॉट से टकराव नहीं होता।</div><button class="bw" id="icTgR">📥 मैसेज लाओ</button>');
      if (tgL && tgL.err) H.push('<div style="color:#fca5a5">⚠️ ' + esc(tgL.err) + '</div>');
      if (tgL && tgL.L) H.push(tgL.L.length ? tgL.L.map((m, i) => '<div class="r"><div style="flex:1;min-width:0"><b>' + esc(m.from) + '</b> <span class="m">' + new Date(m.at).toLocaleString("hi-IN") + '</span><div style="white-space:pre-wrap;font-size:14px">' + esc(m.t.slice(0, 600)) + '</div></div><div style="display:flex;flex-direction:column;gap:4px"><button data-tc="' + i + '">📋</button><button data-tp="' + i + '">🤖</button></div></div>').join("") : '<div class="m">कोई नया मैसेज नहीं</div>');
      if (tgL && tgL.L && (tgL.skip || tgL.fw)) H.push('<div class="m">' + (tgL.skip ? '🚫 ' + tgL.skip + ' recruitment वाले मैसेज छोड़े। ' : '') + (tgL.fw ? '➡️ ' + tgL.fw + ' नए मैसेज 30% Partner को भेजे।' : '') + '</div>');
      H.push('<div class="m">📋 = कॉपी · 🤖 = यह मैसेज 30% Partner को काम के लिए दें (जवाब भेजना फिर भी आपकी Allow से)</div>');
    } else {
      H.push('<h4>💳 UPI ID (पैसे लेने के लिए)</h4><input id="icUpi" placeholder="जैसे: 9xxxxxxxxx@upi" value="' + esc(S("inc_upi", "")) + '"><input id="icUpn" placeholder="नाम जो ग्राहक को दिखे" value="' + esc(S("inc_upn", "")) + '">');
      H.push('<h4>✈️ अपना Telegram बॉट (चैनल में पोस्ट + मैसेज पढ़ना)</h4><div class="m">BotFather से नया बॉट बनाएँ (फ़्री)। MASTER CONNECTOR वाला @EarnReferIndiaBot यहाँ न डालें।</div>');
      H.push('<input id="icTok" placeholder="' + (tgTok() ? "🔒 चाबी लगी है — बदलनी हो तो नई डालें" : "बॉट की चाबी (BotFather से)") + '" autocomplete="off"><input id="icChat" placeholder="चैनल: @mychannel या ग्रुप ID" value="' + esc(tgChat()) + '">');
      H.push('<button class="bw" id="icSave" style="background:#15803d;color:#fff">✅ सेव करें</button><button class="bw" id="icTest">🧪 बॉट जाँचो</button><div class="m">🔒 बॉट की चाबी सिर्फ़ इस फ़ोन में — बैकअप, रिपोर्ट या Claude को नहीं जाती।</div>');
    }
    const b = $i("icBody"), y = b.scrollTop; b.innerHTML = H.join(""); b.scrollTop = y; bind(b);
  }
  const v = id => (($i(id) || {}).value || "").trim();
  function bind(b){
    const on = (id, f) => { const e = $i(id); if (e) e.onclick = f; };
    on("icAdd", () => { const e = addEntry(v("icAmt"), v("icSrc"), v("icNote"), v("icDay") || day()); if (!e) return toast("रकम डालें"); toast("✅ " + rs(e.a) + " जुड़ गया"); sw("कमाई जोड़ी ✅ " + rs(e.a)); draw(); });
    on("icAna", () => { close(); addAnswer(analysis()); });
    on("icAI", async () => { close(); if (window.DipLimit && !DipLimit.ok("low")){ add("a", "🗂️ सीमा पास है — सलाह बाद में (बोलें: कतार)"); return; } const w = add("a", "🤖 सलाह सोच रहा हूँ"); w.classList.add("dots");
      const r = await gem("मेरी ऑनलाइन कमाई का हिसाब नीचे है। आसान हिंदी में 5 छोटी, सच्ची, फ़्री सलाह दो कि कौन सा काम बढ़ाऊँ और कौन सा कम करूँ। कोई झूठा वादा नहीं.\n\n" + analysis(), 700); w.remove();
      r.err ? add("e", "⚠️ " + r.err) : addAnswer("🤖 कमाई बढ़ाने की सलाह:\n" + r.t); });
    b.querySelectorAll("button[data-del]").forEach(el => el.onclick = () => allow("यह कमाई की एंट्री हटाऊँ?", () => { saveE(E().filter(e => e.id !== el.dataset.del)); toast("हटाई"); }));
    on("icMake", async () => { const t = v("icTopic"); if (!t) return toast("विषय लिखें"); const bt = $i("icMake"); bt.disabled = true; bt.textContent = "⏳ बना रहा हूँ…";
      const c = await makeContent(t); if (c.err){ toast("⚠️ " + c.err); bt.disabled = false; bt.textContent = "✨ कंटेंट बनाओ"; return; } lastC = c; draw(); });
    b.querySelectorAll("button[data-cp]").forEach(el => el.onclick = () => { const c = lastC || J("inc_c", [])[0]; if (c && A.setClip){ A.setClip(c[el.dataset.cp] || ""); toast("📋 कॉपी हो गया"); } });
    const C = () => lastC || J("inc_c", [])[0];
    on("icPtg", () => { const c = C(); if (!c) return; allow("यह पोस्ट Telegram " + (tgTok() && tgChat() ? "चैनल (" + tgChat() + ") में भेजूँ?" : "में खोलूँ? (भेजें आप दबाएँगे)") + "\n\n" + (c.tg || "").slice(0, 300), () => tgPost(c.tg || c.raw, c.topic)); });
    on("icPfb", () => { const c = C(); if (!c) return; allow("यह पोस्ट Facebook में खोलूँ? (Post आप दबाएँगे)\n\n" + (c.fb || "").slice(0, 300), () => fbPost(c.fb || c.raw, c.topic)); });
    on("icPyt", () => { const c = C(); if (!c) return; allow("YouTube के लिए वीडियो चुनकर अपलोड पेज खोलूँ? (Publish आप दबाएँगे)\nटाइटल: " + (c.ytT || c.topic), () => ytPost(c)); });
    on("icLearn", () => { const id = v("icLe"), p = addPts(id, v("icLa")); if (!p) return toast("लिंक चुनें और पॉइंट डालें");
      pickId = id; toast("⭐ " + p + " पॉइंट जुड़े"); sw("लिंक के पॉइंट जोड़े ⭐ " + p); draw(); });
    on("icLadd", () => { const n = v("icLn"), u = v("icLu"); if (!n || !/^https?:\/\//i.test(u)) return toast("नाम और सही लिंक (https://…) डालें"); const L = LK();
      if (editId){ const x = L.find(z => z.id === editId); if (x){ x.n = n; x.u = u; x.t = v("icLt") || x.t || "aff"; } editId = null; saveLK(L); toast("✅ बदल गया"); draw(); return; }
      L.unshift({id: Date.now().toString(36), n, u, t: v("icLt") || "aff", c: 0}); saveLK(L); toast("✅ सेव"); draw(); });
    on("icLcancel", () => { editId = null; draw(); });
    b.querySelectorAll("button[data-le]").forEach(el => el.onclick = () => { pickId = el.dataset.le; draw(); const a = $i("icLa"); if (a){ a.scrollIntoView({block: "center"}); a.focus(); } });
    b.querySelectorAll("button[data-led]").forEach(el => el.onclick = () => { editId = el.dataset.led; draw(); $i("icBody").scrollTop = 0; });
    b.querySelectorAll("button[data-ldel]").forEach(el => el.onclick = () => { const l = LK().find(z => z.id === el.dataset.ldel); if (!l) return;
      allow("यह लिंक हटाऊँ?\n" + l.n + "\n(इसके पॉइंट भी हट जाएँगे)", () => { saveLK(LK().filter(z => z.id !== l.id)); saveLP(LP().filter(x => x.l !== l.id)); if (editId === l.id) editId = null; toast("🗑️ लिंक हटाया"); draw(); }); });
    b.querySelectorAll("button[data-ls]").forEach(el => el.onclick = () => {
      const id = el.dataset.ls, to = el.dataset.to; const own = LK().find(l => l.id === id); const old = J("ref_links", []).find(l => "r" + l.id === id); const l = own || (old && {n: old.n, u: old.u}); if (!l) return;
      const msg = l.n + "\n" + l.u; const where = {tg: "Telegram", fb: "Facebook", wa: "WhatsApp"}[to];
      allow("यह लिंक " + where + " में खोलूँ? (भेजें/पोस्ट आप दबाएँगे)\n" + msg, () => {
        if (to === "tg") tgPost(msg, l.n); else if (to === "fb") fbPost(msg, l.n); else { A.openUrl("https://wa.me/?text=" + encodeURIComponent(msg)); add("a", "🟢 WhatsApp खुला — किसे भेजना है चुनें"); }
        if (own){ const L = LK(); const x = L.find(z => z.id === id); if (x){ x.c = (x.c || 0) + 1; saveLK(L); } } });
    });
    on("icPadd", () => { const n = v("icPn"), p = +v("icPp"); if (!n || !(p > 0)) return toast("नाम और दाम डालें"); const L = P(); L.unshift({id: Date.now().toString(36), n, p, d: v("icPd"), sold: 0}); saveP(L); toast("✅ सेव"); draw(); });
    b.querySelectorAll("button[data-sell]").forEach(el => el.onclick = () => { const p = P().find(x => x.id === el.dataset.sell); if (!p) return; const upi = S("inc_upi", "");
      const pay = upi ? "upi://pay?pa=" + encodeURIComponent(upi) + "&pn=" + encodeURIComponent(S("inc_upn", "") || "Seller") + "&am=" + p.p + "&cu=INR&tn=" + encodeURIComponent(p.n.slice(0, 40)) : "";
      const msg = "🛍️ " + p.n + "\n💰 दाम: " + rs(p.p) + (p.d ? "\n" + p.d : "") + (pay ? "\n\nUPI से पेमेंट: " + upi + "\n" + pay : "");
      const d = add("a", "📤 कहाँ भेजें? (भेजें आप दबाएँगे)"); const act = document.createElement("div"); act.className = "act"; close();
      [["🟢 WhatsApp", () => A.openUrl("https://wa.me/?text=" + encodeURIComponent(msg))], ["✈️ Telegram", () => tgPost(msg, p.n)], ["📘 Facebook", () => fbPost(msg, p.n)]].forEach(([t, f]) => { const bt = document.createElement("button"); bt.textContent = t; bt.onclick = () => { act.remove(); allow(t + " में यह मैसेज खोलूँ?\n" + msg.slice(0, 200), f); }; act.appendChild(bt); });
      d.appendChild(act); });
    b.querySelectorAll("button[data-pdel]").forEach(el => el.onclick = () => { const p = P().find(x => x.id === el.dataset.pdel); if (!p) return; allow("यह सामान हटाऊँ?\n" + p.n, () => { saveP(P().filter(x => x.id !== p.id)); toast("🗑️ सामान हटाया"); }); });
    b.querySelectorAll("button[data-sold]").forEach(el => el.onclick = () => { const L = P(); const p = L.find(x => x.id === el.dataset.sold); if (!p) return; p.sold = (p.sold || 0) + 1; saveP(L); addEntry(p.p, "prod", p.n); toast("✅ " + rs(p.p) + " हिसाब में जुड़ा"); draw(); });
    on("icTgR", async () => { tgL = {L: []}; draw(); tgL = await tgRead(); draw(); });
    b.querySelectorAll("button[data-tc]").forEach(el => el.onclick = () => { const m = tgL && tgL.L[+el.dataset.tc]; if (m && A.setClip){ A.setClip(m.t); toast("📋 कॉपी"); } });
    b.querySelectorAll("button[data-tp]").forEach(el => el.onclick = () => { const m = tgL && tgL.L[+el.dataset.tp]; if (!m) return; close(); window.send("Telegram पर " + (m.from || "किसी") + " का यह मैसेज आया है — समझकर बताओ इसमें क्या काम है और जवाब का छोटा नमूना लिखो (भेजना मत):\n" + m.t.slice(0, 1500)); });
    on("icSave", () => { put("inc_upi", v("icUpi")); put("inc_upn", v("icUpn")); const t = v("icTok"); if (t){ if (!/^\d{6,12}:[0-9A-Za-z_\-]{30,}$/.test(t)) return toast("⚠️ बॉट की चाबी सही नहीं लग रही"); put("inc_tg_tok", t); }
      put("inc_tg_chat", v("icChat")); toast("✅ सेव"); draw(); });
    on("icTest", async () => { if (!tgTok()) return toast("पहले बॉट की चाबी डालें"); const r = await http("GET", "https://api.telegram.org/bot" + tgTok() + "/getMe", "");
      toast(r.c === 200 && r.b && r.b.ok ? "✅ बॉट ठीक: @" + r.b.result.username : "❌ बॉट नहीं चला (" + r.c + ")"); });
  }
  function open(t){ open_ = true; if (t) tab = t; box.style.display = "flex"; draw(); }
  function close(){ open_ = false; box.style.display = "none"; }
  box.querySelectorAll("#icTabs button").forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  $i("icX").onclick = close;
  try { const re = $i("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "💰"; b.title = "कमाई"; b.onclick = () => open("hisab"); re.parentNode.insertBefore(b, re); } } catch(e) {}

  // ===== 🎤 हुक्म =====
  const num = t => { const m = String(t).replace(/,/g, "").match(/(\d+(?:\.\d+)?)/); return m ? +m[1] : 0; };
  function linkEarnSay(rest){
    const a = num(rest), nm = String(rest).replace(/[\d,.]+|पॉइंट|पॉइंट्स|पोइंट|point|points|जोड़ो|से|की|का|लिंक/gi, " ").trim().toLowerCase();
    const all = LK().map(l => ({id: l.id, n: l.n, t: l.t || "aff"})).concat(J("ref_links", []).map(l => ({id: "r" + l.id, n: l.n, t: "ref"})));
    const hit = nm ? all.filter(l => String(l.n).toLowerCase().includes(nm) || nm.includes(String(l.n).toLowerCase())) : [];
    if (a > 0 && hit.length === 1){ const p = addPts(hit[0].id, a); add("a", "⭐ " + p + " पॉइंट जोड़े — 🔗 " + hit[0].n + "\nइस लिंक के कुल पॉइंट: " + ptsOf(hit[0].id)); sw("लिंक के पॉइंट जोड़े ⭐ " + p); return; }
    pickId = hit.length === 1 ? hit[0].id : null; open("link"); const i = $i("icLa"); if (i && a > 0) i.value = a;
    add("a", !all.length ? "🔗 पहले कोई लिंक सेव करें" : hit.length > 1 ? "❓ कई लिंक मिलते-जुलते हैं — लिंक चुनकर ✅ दबाएँ" : "🔗 लिंक चुनें, पॉइंट डालें और ✅ दबाएँ");
  }
  const AUTO_IDEAS = [
    "राम राम 🙏 घर बैठे मोबाइल से काम सीखना चाहते हैं? हमसे जुड़िए।",
    "आज का विचार: छोटा काम रोज़ करें — बड़ा नतीजा ख़ुद बनता है। 🌱",
    "नए साथियों का स्वागत है — ईमानदारी से काम, मिलकर आगे बढ़ना। 🤝",
    "सीखिए, कीजिए, सिखाइए — यही असली तरक़्क़ी है। 📈",
    "हमारी टीम हर दिन कुछ नया सीख रही है। आप भी साथ आइए। 🙂",
    "मेहनत और भरोसा — हमारी पहचान। जुड़िए, ख़ुद देखिए। 💪",
    "छोटी शुरुआत से बड़े सपने — बस सही साथ चाहिए। 🌟"
  ];
  async function autoPost(){
    try{
      if (S("inc_autopost","") !== "1") return;
      const tok = S("inc_tg_tok",""), chat = S("inc_tg_chat","");
      if (!(tok && chat)) return;
      if (S("inc_autopost_day","") === day()) return;
      const txt = AUTO_IDEAS[new Date().getDate() % AUTO_IDEAS.length];
      const r = await http("POST", "https://api.telegram.org/bot" + tok + "/sendMessage", "", {chat_id: chat, text: txt.slice(0,4000), disable_web_page_preview: false});
      if (r && r.c === 200){ put("inc_autopost_day", day()); try{ logPost("tg","ऑटो पोस्ट","bot"); }catch(e){} }
    }catch(e){}
  }
  const CMD = [
    [/^\s*(कमाई|इनकम|income)(\s*(मैनेजर|manager|पेज|दिखाओ|खोलो))?\s*$/i, () => open("hisab")],
    [/^\s*(?:कमाई|इनकम|income)\s*(?:जोड़ो|जोड़|लिखो|add)(?:\s|$)/i, (m, t) => { const a = num(t); if (!(a > 0)) { open("hisab"); return; } const e = addEntry(a, srcOf(t), ""); add("a", "✅ " + rs(e.a) + " जोड़ा — " + SRC[e.s][0] + " " + SRC[e.s][1] + "\n" + "आज की कुल कमाई: " + rs(sum(day(), day()).total)); sw("कमाई जोड़ी ✅"); }],
    [/^\s*(आज\s*की|हफ़्ते\s*की|महीने\s*की|कुल)\s*(कमाई|इनकम)\s*\??\s*$|^\s*(कमाई\s*का\s*हिसाब|कौन\s*सा\s*काम\s*ज़्यादा\s*कमा)/i, () => addAnswer(analysis())],
    [/^\s*(?:पोस्ट|वीडियो|कंटेंट)\s*(?:बनाओ|तैयार\s*करो)\s*[:：-]?\s*(.*)$/i, async (m) => { const t = (m[1] || "").trim(); open("post"); if (t){ const i = $i("icTopic"); if (i) i.value = t; const c = await makeContent(t); if (!c.err){ lastC = c; draw(); } else toast("⚠️ " + c.err); } }],
    [/^\s*(टेलीग्राम|telegram)\s*(के\s*)?(मैसेज|संदेश)\s*(पढ़ो|लाओ|दिखाओ)\s*$/i, async () => { open("tgin"); tgL = {L: []}; draw(); tgL = await tgRead(); draw(); }],
    [/^\s*(रेफ़रल|रेफरल|एफ़िलिएट|एफिलिएट|affiliate)\s*(लिंक)?\s*$/i, () => open("link")],
    [/^\s*(?:लिंक|रेफ़रल|रेफरल|एफ़िलिएट|एफिलिएट)\s*(?:की\s*|से\s*)?(?:पॉइंट|पॉइंट्स|पोइंट|point|points|कमाई)\s*(?:जोड़ो|जोड़)?\s*(.*)$/i, (m, t) => linkEarnSay(m[1] || "")],
    [/^\s*(मेरा\s*)?(सामान|प्रोडक्ट)\s*(बेचो|दिखाओ)?\s*$/i, () => open("prod")],
    [/^\s*(?:ऑटो\s*पोस्ट|आटो\s*पोस्ट|auto\s*post)\s*(?:चालू|चलाओ|शुरू|on|ऑन)\s*$/i, () => { put("inc_autopost","1"); const set = S("inc_tg_tok","") && S("inc_tg_chat",""); add("u","ऑटो पोस्ट चालू"); add("a", set ? "✅ ऑटो पोस्ट चालू — अब रोज़ अपने-आप एक सेफ़ मैसेज आपके Telegram चैनल में जाएगा। रोकना हो तो बोलें: ऑटो पोस्ट बंद।" : "✅ ऑटो पोस्ट चालू कर दिया — पर पहले 💰 कमाई → ⚙️ में अपना Telegram बॉट और चैनल डालिए, तभी पोस्ट जाएगी।"); try{ autoPost(); }catch(e){} }],
    [/^\s*(?:ऑटो\s*पोस्ट|आटो\s*पोस्ट|auto\s*post)\s*(?:बंद|रोको|off|ऑफ)\s*$/i, () => { put("inc_autopost",""); add("u","ऑटो पोस्ट बंद"); add("a","⏹️ ऑटो पोस्ट बंद — अब अपने-आप कुछ नहीं जाएगा।"); }]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ const m = String(t || "").match(rx); if (m){ add("u", t); f(m, t); return true; } }
    return o.apply(this, arguments); }; }

  // रात 9 बजे के बाद पहली बार ऐप खुले तो आज का हिसाब (दिन में 1 बार, नेट नहीं)
  setTimeout(() => { try{ autoPost(); }catch(e){} const h = new Date().getHours(); if (h >= 21 && S("inc_daily", "") !== day() && E().length){ put("inc_daily", day()); toast("💰 आज की कमाई: " + rs(sum(day(), day()).total) + " — बोलें: आज की कमाई"); } }, 30000);

  window.DipIncome = {open, addEntry, analysis, makeContent, tgRead, sum, gem};
  if (!window.DipAllow) window.DipAllow = allow;   // 🤖 बॉट मैनेजर भी यही ✅ Allow इस्तेमाल करता है
})();
