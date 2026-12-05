/* 🤖 Telegram बॉट मैनेजर (बॉस 2-12) — इसी 30% Partner में (नया ऐप नहीं)
   👤 निजी + 🏢 कंपनी — दो अलग विभाग, एक ही मास्टर डैशबोर्ड
   • कई Bot: BotFather की चाबी से जोड़ना (getMe से जाँच), नाम, हटाना 🗑️, चालू ▶️ / रोकें ⏸️ / बंद ⏹️, 🚨 सब तुरंत बंद
   • संदेश: ऐप में लिखी सूची या Google Sheet (Publish to web → CSV लिंक)
   • हर 30 सेकंड या ज़्यादा, 🔕 बिना आवाज़, सिर्फ़ जोड़े हुए (अधिकृत) चैनल/ग्रुप, Telegram सीमा का पालन (429 पर रुकना)
   • नेट गया → अपने-आप दोबारा; एक ही संदेश दोबारा न जाए (भेजे हुए की पहचान रखी जाती है)
   • भेजने से पहले 🧪 जाँच + ✅ Allow; नया Bot जोड़ना भी ✅ Allow से; हर काम 📜 रिकॉर्ड में
   • AI (Gemini, फ़्री): संदेश बनाना, संदेश जाँचना, सब Bots का हाल बताना
   • 🔒 चाबी सिर्फ़ इस फ़ोन में — स्क्रीन, रिकॉर्ड, रिपोर्ट या बैकअप में कभी नहीं
   • 🧪 डेमो: नकली 2 Bot (निजी + कंपनी) — कोई असली संदेश नहीं जाता
   ध्यान: ऐप खुला रहने तक भेजता है (फ़ोन पर कोई सर्वर नहीं)।
   बोलें: "बॉट" / "बॉट मैनेजर" / "सारे बॉट बंद" / "बॉट <नाम> चालू|रोको|बंद" / "बॉट का हाल" */
(function(){
  if (window.DipBots) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const tm = () => new Date().toLocaleTimeString("hi-IN", {hour: "2-digit", minute: "2-digit", second: "2-digit"});
  const sw = (st, live) => { try { setWork("bots", st, live); } catch(e) {} };
  const say = (t) => { try { add("a", t); } catch(e) {} };
  const tst = t => { try { toast(t); } catch(e) {} };
  // ✅ Allow चैट में आता है — पहले यह पेज बंद, Allow के बाद पेज फिर खुलता है
  const okAsk = (text, run) => { const was = open_; if (was) close(); const go = () => { try { run(); } finally { if (was) open(); } };
    try { if (typeof window.DipAllow === "function") return window.DipAllow(text, go); } catch(e) {}
    try { if (confirm("🔐 अनुमति चाहिए:\n" + text)) go(); else if (was) open(); } catch(e) { go(); } };
  const MIN_INT = 30, GAP = 3500, PER_MIN = 18;   // Telegram: एक chat में ~1/सेकंड, ग्रुप में ~20/मिनट — हम इससे काफ़ी नीचे
  const SEC = {p: ["👤", "निजी", "Personal"], c: ["🏢", "कंपनी", "Company"]};
  const L = {
    hi: {t: "🤖 Telegram बॉट मैनेजर", tot: "कुल", run: "चालू", off: "बंद", bad: "फेल जुड़ाव", sent: "भेजे", pend: "बाकी", net: "नेट", ok: "ठीक", no: "नहीं",
      add: "➕ नया Bot", name: "Bot का नाम", tok: "BotFather की चाबी", chats: "चैनल/ग्रुप (@channel या -100… ID, कॉमा से)", int: "हर कितने सेकंड (30+)",
      sil: "🔕 बिना आवाज़", msgs: "संदेश (हर लाइन एक संदेश)", sheet: "या Google Sheet CSV लिंक (वैकल्पिक)", save: "✅ जोड़ें", start: "▶️ चालू", pause: "⏸️ रोकें", stop: "⏹️ बंद",
      test: "🧪 जाँच", del: "🗑️", edit: "✏️", emer: "🚨 सब तुरंत बंद", log: "📜 रिकॉर्ड", ai: "🤖 AI", demo: "🧪 डेमो चालू करें", demoOff: "🧪 डेमो हटाएँ", lang: "English",
      st: {running: "चल रहा", paused: "रुका", stopped: "बंद", waiting: "नेट का इंतज़ार"}, none: "अभी कोई Bot नहीं"},
    en: {t: "🤖 Telegram Bot Manager", tot: "Total", run: "Running", off: "Stopped", bad: "Failed", sent: "Sent", pend: "Pending", net: "Network", ok: "OK", no: "No",
      add: "➕ New Bot", name: "Bot name", tok: "BotFather token", chats: "Channels/Groups (@channel or -100… ID, comma)", int: "Every N seconds (30+)",
      sil: "🔕 Silent", msgs: "Messages (one per line)", sheet: "or Google Sheet CSV link (optional)", save: "✅ Add", start: "▶️ Start", pause: "⏸️ Pause", stop: "⏹️ Stop",
      test: "🧪 Test", del: "🗑️", edit: "✏️", emer: "🚨 Emergency stop", log: "📜 Log", ai: "🤖 AI", demo: "🧪 Start demo", demoOff: "🧪 Remove demo", lang: "हिंदी",
      st: {running: "running", paused: "paused", stopped: "stopped", waiting: "waiting for network"}, none: "No bots yet"}
  };
  const W = () => L[S("tgb_lang", "hi")] || L.hi;

  // ===== डेटा (चाबी अलग डिब्बे "tgbk_<id>" में — बैकअप में नहीं जाती) =====
  const B = () => J("tgb_bots", []), saveB = v => put("tgb_bots", JSON.stringify(v));
  // पुराना Bot (💰 कमाई मैनेजर वाला) अपनी जगह "inc_tg_tok" से ही चाबी लेता है — दोबारा नहीं माँगी जाती, कॉपी भी नहीं होती
  const tok = id => { const b = B().find(x => x.id === id); return b && b.tokKey ? S(b.tokKey, "") : S("tgbk_" + id, ""); };
  const setTok = (id, t) => put("tgbk_" + id, t), delTok = id => { put("tgbk_" + id, ""); try { localStorage.removeItem("tgbk_" + id); } catch(e) {} };
  const LOG = () => J("tgb_log", []), log = m => { const l = LOG(); l.unshift({t: new Date().toLocaleString("hi-IN"), m: String(m).slice(0, 200)}); put("tgb_log", JSON.stringify(l.slice(0, 300))); };
  const SENT = () => J("tgb_sent", {}), markSent = k => { const s = SENT(); s[k] = Date.now(); const ks = Object.keys(s); if (ks.length > 2000) ks.sort((a, b) => s[a] - s[b]).slice(0, ks.length - 1500).forEach(x => delete s[x]); put("tgb_sent", JSON.stringify(s)); };
  const hash = t => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
  const upd = (id, f) => { const L0 = B(); const b = L0.find(x => x.id === id); if (b){ f(b); saveB(L0); } return b; };
  const mask = t => t ? "🔒 चाबी लगी है" : "—";
  let net = {ok: true, at: 0}, live = {};   // live[id] = {next, busy, recent:{chat:[t]}}

  // ===== Telegram (असली या डेमो) =====
  async function tg(b, method, payload){
    if (b.demo){ await new Promise(r => setTimeout(r, 150));
      if (!navigator.onLine) return {c: 0};
      const x = Math.random(); if (x < 0.06) return {c: 429, b: {ok: false, parameters: {retry_after: 2}}}; if (x < 0.1) return {c: 0};
      if (method === "getUpdates") return {c: 200, b: {ok: true, result: [{update_id: 1, my_chat_member: {chat: {id: -100777000111, title: "डेमो नया ग्रुप", type: "supergroup"}, new_chat_member: {status: "administrator"}}}]}};
      if (method === "getChatMember") return {c: 200, b: {ok: true, result: {status: "administrator", can_post_messages: true}}};
      return {c: 200, b: {ok: true, result: method === "getMe" ? {id: 1000, username: b.name.replace(/\s+/g, "_") + "_bot"} : method === "getChat" ? {id: /^-?\d+$/.test(payload.chat_id) ? +payload.chat_id : -100555000 - String(payload.chat_id).length, title: String(payload.chat_id).replace("@", ""), username: /^@/.test(payload.chat_id) ? String(payload.chat_id).slice(1) : undefined, type: "channel"} : {message_id: Date.now()}}}; }
    const t = tok(b.id); if (!t) return {c: 401, b: {ok: false, description: "चाबी नहीं"}};
    const r = await http("POST", "https://api.telegram.org/bot" + t + "/" + method, "", payload);
    let body = r.b; if (typeof body === "string"){ try { body = JSON.parse(body); } catch(e) {} }
    return {c: r.c, b: body};
  }
  // दोबारा कोशिश: नेट नहीं (0) / 429 / 5xx — 429 पर Telegram जितना कहे उतना रुकना
  async function tgRetry(b, method, payload, tries){
    let wait = 2000;
    for (let i = 0; i < (tries || 5); i++){
      const r = await tg(b, method, payload);
      if (r.c === 200 && r.b && r.b.ok){ net = {ok: true, at: Date.now()}; return r; }
      if (r.c === 429){ const s = ((r.b && r.b.parameters && r.b.parameters.retry_after) || 5) + 1; upd(b.id, x => x.err = "Telegram ने कहा धीरे — " + s + " सेकंड रुका"); await new Promise(z => setTimeout(z, s * 1000)); continue; }
      if (r.c === 0 || r.c >= 500){ net = {ok: false, at: Date.now()}; upd(b.id, x => x.err = "नेट नहीं — दोबारा कोशिश " + (i + 1)); await new Promise(z => setTimeout(z, wait)); wait = Math.min(wait * 2, 60000); continue; }
      return r;   // 400/401/403 — दोबारा कोशिश बेकार
    }
    return {c: -1, b: {ok: false, description: "कई बार कोशिश के बाद भी नहीं"}};
  }

  // ===== 🚨 7. सुरक्षा अलर्ट =====
  const AL = () => J("tgb_alerts", []);
  function alert(b, kind, m){
    const L0 = AL(), k = (b ? b.id : "-") + "|" + kind, t = Date.now();
    if (L0.some(a => a.k === k && t - a.at < 3600000)) return;     // एक ही अलर्ट घंटे में एक बार
    L0.unshift({k, at: t, t: new Date().toLocaleString("hi-IN"), m: String(m).slice(0, 200)}); put("tgb_alerts", JSON.stringify(L0.slice(0, 50)));
    log("🚨 " + m); tst("🚨 " + m); say("🚨 सुरक्षा अलर्ट: " + m);
  }
  function errKind(r){ const d = String((r.b && r.b.description) || "").toLowerCase();
    if (r.c === 401) return "tok"; if (r.c === 403 || /kicked|not a member|have no rights|not enough rights/.test(d)) return "kick"; if (r.c === 400 && /chat not found/.test(d)) return "nochat"; return ""; }

  // ===== ⚖️ 4. स्मार्ट लोड बैलेंसर: एक Bot अटके तो उसी विभाग का दूसरा Bot (जिसके पास वही चैनल है) भेजे =====
  const backupFor = (b, chat) => B().find(x => x.id !== b.id && !!x.demo === !!b.demo && x.sec === b.sec && (x.chats || []).includes(chat) && x.conn !== "bad" && !x.tokBad);

  // ===== संदेश कहाँ से =====
  const sheetCache = {};
  async function msgsOf(b){
    let L0 = (b.msgs || []).filter(Boolean);
    if (b.sheet){
      const c = sheetCache[b.id]; if (c && Date.now() - c.at < 60000) return L0.concat(c.L);
      let L1 = [];
      if (b.demo) L1 = ["📋 Sheet का डेमो संदेश 1", "📋 Sheet का डेमो संदेश 2"];
      else { const r = await http("GET", b.sheet, "", null); const txt = typeof r.b === "string" ? r.b : (r.raw || "");
        if (r.c === 200 && txt) L1 = txt.replace(/^﻿/, "").split(/\r?\n/).slice(1).map(l => { const m = l.match(/^"((?:[^"]|"")*)"/); return (m ? m[1].replace(/""/g, '"') : l.split(",")[0]).trim(); }).filter(Boolean); }
      sheetCache[b.id] = {at: Date.now(), L: L1}; L0 = L0.concat(L1);
    }
    return L0;
  }
  const pendingOf = async b => { try { const m = await msgsOf(b); return b.mode === "once" ? Math.max(0, m.length - (b.idx || 0)) : m.length; } catch(e) { return 0; } };

  // ===== भेजना =====
  function rateOk(id, chat){ const R = (live[id] = live[id] || {}).recent = live[id].recent || {}; const t = Date.now(); const l = (R[chat] || []).filter(x => t - x < 60000); R[chat] = l; return !(l.length && t - l[l.length - 1] < GAP) && l.length < PER_MIN; }
  async function sendOne(b, chat, text, viaLB){
    if (!(b.chats || []).includes(chat)){ alert(b, "unauth" + chat, b.name + ": बिना अनुमति वाले चैनल " + chat + " में भेजने की कोशिश रोकी"); return false; }
    const slot = Math.floor(Date.now() / (Math.max(b.int, MIN_INT) * 1000));
    const key = b.id + "|" + chat + "|" + hash(text) + "|" + slot;
    if (SENT()[key]) return true;                                  // यही संदेश इसी समय पहले जा चुका — दोबारा नहीं
    while (!rateOk(b.id, chat)) await new Promise(z => setTimeout(z, 500));
    const t0 = Date.now();
    const r = await tgRetry(b, "sendMessage", {chat_id: chat, text: String(text).slice(0, 4096), disable_notification: !!b.silent});
    const took = Date.now() - t0;
    live[b.id].recent[chat].push(Date.now());
    const ok = !!(r.b && r.b.ok), kind = ok ? "" : errKind(r);
    if (ok) markSent(key);
    upd(b.id, x => { if (ok){ x.sent = (x.sent || 0) + 1; x.last = tm(); x.err = ""; x.cf = 0; x.ms = Math.round(x.ms ? x.ms * 0.8 + took * 0.2 : took); } else { x.fail = (x.fail || 0) + 1; x.cf = (x.cf || 0) + 1; x.err = String((r.b && r.b.description) || r.c).slice(0, 120); }
      const d = new Date().toISOString().slice(0, 10); x.days = x.days || {}; const e = x.days[d] = x.days[d] || [0, 0]; e[ok ? 0 : 1]++;
      x.cs = x.cs || {}; const c = x.cs[chat] = x.cs[chat] || {s: 0, f: 0}; if (ok){ c.s++; c.last = new Date().toLocaleString("hi-IN"); c.err = ""; } else { c.f++; c.err = x.err; }
      if (kind === "tok"){ x.tokBad = 1; x.state = "stopped"; x.conn = "bad"; } if (kind === "kick" && x.ci && x.ci[chat]) x.ci[chat].ok = false; });
    if (kind === "tok") alert(b, "tok", b.name + ": चाबी काम नहीं कर रही (बदली या रद्द हुई) — Bot रोका");
    if (kind === "kick") alert(b, "kick" + chat, b.name + ": चैनल " + chat + " में भेजने की अनुमति नहीं / Bot हटाया गया");
    if (kind === "nochat") alert(b, "nochat" + chat, b.name + ": चैनल " + chat + " नहीं मिला");
    const cur = B().find(x => x.id === b.id);
    if (!ok && cur && (cur.cf || 0) >= 3 && !kind) alert(b, "cf", b.name + ": लगातार " + cur.cf + " बार फेल");
    if (!ok && !viaLB && (kind || (cur && cur.cf >= 3))){ const o = backupFor(b, chat);
      if (o){ log("⚖️ " + b.name + " अटका — " + o.name + " ने " + chat + " में भेजा"); upd(b.id, x => x.lb = (x.lb || 0) + 1); return sendOne(o, chat, text, true); } }
    return ok;
  }

  // ===== 🔍 1. चैनल अपने-आप ढूँढना (Bot को जहाँ जोड़ा/हटाया गया — Telegram के updates से; कुछ जोड़ा नहीं जाता, सिर्फ़ सूची) =====
  const FOUND = () => J("tgb_found", []);
  async function discover(quiet){
    let n = 0; const F = FOUND();
    for (const b of B()){
      if (!b.demo && !tok(b.id)) continue;
      const r = await tgRetry(b, "getUpdates", {limit: 100, allowed_updates: ["message", "channel_post", "my_chat_member"]}, 2);
      if (!(r.b && r.b.ok)) continue;
      for (const u of r.b.result || []){
        const mc = u.my_chat_member, ch = (mc && mc.chat) || (u.channel_post && u.channel_post.chat) || (u.message && u.message.chat);
        if (!ch || ch.type === "private") continue;
        const id = String(ch.id), uname = ch.username ? "@" + ch.username : "", st = mc && mc.new_chat_member ? mc.new_chat_member.status : "member";
        const known = (b.chats || []).includes(id) || (uname && (b.chats || []).includes(uname));
        if (st === "left" || st === "kicked"){ if (known) alert(b, "kick" + id, b.name + ": \"" + (ch.title || id) + "\" से Bot हटाया गया"); continue; }
        if (known || F.some(x => x.bot === b.id && x.id === id)) continue;
        F.unshift({bot: b.id, bname: b.name, sec: b.sec, id, uname, title: ch.title || "", type: ch.type, at: new Date().toLocaleString("hi-IN")}); n++;
      }
    }
    put("tgb_found", JSON.stringify(F.slice(0, 100)));
    if (n) log("🔍 " + n + " नए चैनल/ग्रुप मिले"); if (!quiet) tst(n ? "🔍 " + n + " नए चैनल मिले — ✅ Allow से जोड़ें" : "🔍 कोई नया चैनल नहीं मिला");
    if (open_) draw(); return n;
  }
  function addFound(key){ const f = FOUND().find(z => z.bot + "|" + z.id === key); if (!f) return;
    okAsk("\"" + (f.title || f.id) + "\" (" + (f.uname || f.id) + ") को " + f.bname + " के चैनलों में जोड़ूँ?", () => {
      upd(f.bot, x => { const k = f.uname || f.id; if (!(x.chats || []).includes(k)) x.chats = (x.chats || []).concat(k); x.err = ""; });
      put("tgb_found", JSON.stringify(FOUND().filter(z => !(z.bot === f.bot && z.id === f.id)))); log("➕ " + f.bname + ": चैनल जोड़ा " + (f.uname || f.id)); draw(); }); }

  // ===== 🩺 2. चैनल हेल्थ चेक: नाम, Username, ID, Bot admin है या नहीं =====
  async function health(quiet){
    for (const b of B()){
      if (!b.demo && !tok(b.id)) continue;
      const me = await tgRetry(b, "getMe", {}, 2);
      if (!(me.b && me.b.ok)){ const k = errKind(me); upd(b.id, x => { x.conn = "bad"; if (k === "tok"){ x.tokBad = 1; x.state = "stopped"; } }); if (k === "tok") alert(b, "tok", b.name + ": चाबी काम नहीं कर रही — Bot रोका"); continue; }
      upd(b.id, x => { x.conn = "ok"; x.tokBad = 0; x.botId = me.b.result.id; if (x.imported && me.b.result.username) x.name = "@" + me.b.result.username; });
      for (const c of b.chats || []){
        const g = await tgRetry(b, "getChat", {chat_id: c}, 2); let info;
        if (g.b && g.b.ok){ const ch = g.b.result, m = await tgRetry(b, "getChatMember", {chat_id: c, user_id: me.b.result.id}, 2);
          const stt = m.b && m.b.ok ? m.b.result.status : "", canPost = ch.type !== "channel" || (m.b && m.b.ok && (m.b.result.status === "creator" || m.b.result.can_post_messages !== false));
          const ok = (stt === "administrator" || stt === "creator" || (ch.type !== "channel" && stt === "member")) && canPost;
          info = {title: ch.title || "", uname: ch.username ? "@" + ch.username : "", id: String(ch.id), type: ch.type, ok, why: ok ? "" : stt ? "Bot admin नहीं / पोस्ट की अनुमति नहीं" : "Bot सदस्य नहीं"};
          if (!ok) alert(b, "kick" + c, b.name + ": " + (ch.title || c) + " — " + info.why);
        } else info = {ok: false, why: errKind(g) === "nochat" ? "चैनल नहीं मिला / Bot सदस्य नहीं" : "जाँच नहीं हो पाई (" + g.c + ")"};
        info.at = new Date().toLocaleString("hi-IN"); upd(b.id, x => { x.ci = x.ci || {}; x.ci[c] = info; });
      }
    }
    log("🩺 सारे चैनलों की जाँच हुई"); if (!quiet) tst("🩺 चैनल जाँच पूरी"); if (open_) draw();
  }

  // ===== 📢 8. चैनल सूची + बाकी चैनल =====
  function channelRows(){ const R = [];
    for (const b of B()) for (const c of b.chats || []){ const i = (b.ci || {})[c], st = (b.cs || {})[c] || {};
      const grp = !i ? "nainfo" : !i.ok ? "off" : st.s ? "done" : "pend";
      R.push({b, c, i, st, grp}); }
    for (const b of B()) if (!(b.chats || []).length) R.push({b, c: "", i: null, st: {}, grp: "nainfo"});
    return R; }
  const GRP = {done: "✅ अपडेट हो चुके", pend: "⏳ अपडेट बाकी", off: "❌ बंद / डिस्कनेक्ट", nainfo: "❓ जानकारी नहीं"};
  function pendingText(){ const R = channelRows().filter(r => r.grp !== "done");
    return R.length ? "⏳ बाकी Telegram चैनल:\n" + R.map((r, k) => (k + 1) + ". " + SEC[r.b.sec][1] + " · " + (r.c ? ((r.i && r.i.title) || r.c) + " (" + ((r.i && (r.i.uname || r.i.id)) || r.c) + ")" : "कोई चैनल नहीं") + " — Bot: " + r.b.name + " — " + GRP[r.grp].slice(2) + (r.i && r.i.why ? " (" + r.i.why + ")" : "")).join("\n") : "✅ कोई चैनल बाकी नहीं"; }

  // ===== 💾 3. Bot बैकअप और वापसी (चाबी कभी नहीं — वह फ़ोन में अपनी जगह रहती है) =====
  function snapshot(manual){ const d = {at: new Date().toLocaleString("hi-IN"), day: new Date().toDateString(), bots: B(), found: FOUND()};
    put("tgb_snap", JSON.stringify(d)); if (manual){ try { if (A && A.saveBackup) A.saveBackup("30-Partner-bots-" + Date.now() + ".json", JSON.stringify(d)); } catch(e) {} log("💾 Bot बैकअप बना"); tst("💾 बैकअप बन गया (चाबी के बिना)"); } }
  function restore(){ const d = J("tgb_snap", null); if (!d || !d.bots) return tst("कोई बैकअप नहीं");
    okAsk("💾 " + d.at + " वाला Bot बैकअप वापस लाऊँ? (" + d.bots.length + " Bot) — चाबियाँ जैसी हैं वैसी रहेंगी", () => {
      const L0 = d.bots.map(b => Object.assign({}, b, {state: "stopped", err: (b.tokKey || b.demo || tok(b.id)) ? "" : "चाबी नहीं — Bot दोबारा जोड़ें"})); saveB(L0); log("♻️ Bot बैकअप वापस आया (" + d.at + ")"); draw(); }); }
  setTimeout(() => { const d = J("tgb_snap", null); if (B().length && (!d || d.day !== new Date().toDateString())) snapshot(false); }, 5000);

  async function tick(){
    const now = Date.now();
    for (const b of B()){
      if (b.state !== "running") continue;
      if (!(b.chats || []).length){ upd(b.id, x => { x.state = "stopped"; x.err = "चैनल/ग्रुप नहीं — ✏️ दबाकर जोड़ें"; }); continue; }
      const lv = live[b.id] = live[b.id] || {};
      if (lv.busy || (lv.next && now < lv.next)) continue;
      lv.busy = true;
      try {
        const M = await msgsOf(b);
        if (!M.length){ upd(b.id, x => x.err = "कोई संदेश नहीं"); }
        else {
          let i = b.idx || 0;
          if (i >= M.length){ if (b.mode === "once"){ upd(b.id, x => { x.state = "stopped"; x.idx = 0; }); log("✅ " + b.name + ": सारे संदेश भेज दिए — बंद"); lv.busy = false; continue; } i = 0; }
          const text = M[i];
          for (const c of b.chats){ const cur = B().find(x => x.id === b.id); if (!cur || cur.state !== "running") break; await sendOne(cur, c, text); }
          upd(b.id, x => x.idx = i + 1);
        }
      } catch(e) { upd(b.id, x => x.err = "गड़बड़ी: " + (e.message || e)); }
      lv.next = Date.now() + Math.max(+b.int || MIN_INT, MIN_INT) * 1000; lv.busy = false;
    }
    if (open_) drawSoft();
  }
  setInterval(() => { if (S("tgb_bots", "").indexOf('"running"') < 0){ if (open_) drawSoft(); return; } tick(); }, 1000);
  setTimeout(() => { importOld(); }, 1500);

  // ===== नियंत्रण =====
  function control(id, act){
    const b = B().find(x => x.id === id); if (!b) return;
    if (act === "start" && b.state !== "running"){
      okAsk(SEC[b.sec][0] + " " + b.name + " से संदेश भेजना शुरू करूँ?\nकहाँ: " + b.chats.join(", ") + "\nहर " + b.int + " सेकंड" + (b.silent ? " · 🔕 बिना आवाज़" : "") + (b.demo ? "\n(डेमो — असली संदेश नहीं जाएगा)" : ""),
        () => { upd(id, x => { x.state = "running"; x.err = ""; }); (live[id] = live[id] || {}).next = 0; log("▶️ " + b.name + " चालू"); sw("▶️ " + b.name + " चालू", true); draw(); });
      return;
    }
    if (act === "pause"){ upd(id, x => x.state = "paused"); log("⏸️ " + b.name + " रोका"); }
    if (act === "stop"){ upd(id, x => { x.state = "stopped"; x.idx = 0; }); log("⏹️ " + b.name + " बंद"); }
    sw((act === "pause" ? "⏸️ " : "⏹️ ") + b.name); draw();
  }
  function emergency(){ const L0 = B(); L0.forEach(b => b.state = "stopped"); saveB(L0); log("🚨 सब Bot तुरंत बंद"); sw("🚨 सब Bot बंद"); tst("🚨 सारे Bot बंद"); draw(); }
  function remove(id){ const b = B().find(x => x.id === id); if (!b) return;
    okAsk("Bot \"" + b.name + "\" हटाऊँ? " + (b.tokKey ? "(यह पुराना Bot सिर्फ़ इस पेज से हटेगा — उसकी चाबी और 💰 कमाई मैनेजर वाला जुड़ाव वैसे ही रहेगा)" : "उसकी चाबी भी इस फ़ोन से हट जाएगी।"),
      () => { saveB(B().filter(x => x.id !== id)); if (b.tokKey) put("tgb_old_hidden", "1"); else delTok(id); delete live[id]; log("🗑️ " + b.name + " हटाया"); tst("🗑️ हटाया"); draw(); }); }
  // ✏️ सिर्फ़ जो चाहिए वही बदलें: चैनल/ग्रुप, समय, आवाज़ (चाबी नहीं माँगी जाती)
  function editBot(id){ const b = B().find(x => x.id === id); if (!b) return;
    const c = prompt("चैनल/ग्रुप (@नाम या -100… ID, कॉमा से):", (b.chats || []).join(", ")); if (c == null) return;
    const chats = parseChats(c); if (!chats.length) return tst("कम से कम एक सही चैनल/ग्रुप डालें");
    const i = prompt("हर कितने सेकंड (30 या ज़्यादा):", b.int); if (i == null) return;
    const sil = confirm("🔕 बिना आवाज़ भेजें? (OK = हाँ, Cancel = आवाज़ के साथ)");
    upd(id, x => { x.chats = chats; x.int = Math.max(+i || MIN_INT, MIN_INT); x.silent = sil; }); log("✏️ " + b.name + ": चैनल/समय बदला"); draw(); }
  // 🔁 पहले से जुड़े Bot अपने-आप — 💰 कमाई मैनेजर में लगी चाबी + चैनल (एक ही बार, दोबारा register नहीं)
  async function importOld(){
    if (!S("inc_tg_tok", "") || S("tgb_old_hidden", "") === "1" || B().some(b => b.tokKey === "inc_tg_tok")) return;
    const ch = String(S("inc_tg_chat", "") || "").trim(), chats = parseChats(ch);
    const b = {id: "old_inc", tokKey: "inc_tg_tok", imported: 1, name: "पुराना बॉट", sec: "p", chats, int: 30, silent: true, msgs: [], mode: "loop", state: "stopped", sent: 0, fail: 0, idx: 0,
      err: chats.length ? "" : "चैनल/ग्रुप नहीं मिला — ✏️ दबाकर जोड़ें"};
    const L0 = B(); L0.unshift(b); saveB(L0); log("🔁 पहले से जुड़ा Bot अपने-आप लोड हुआ (चाबी दोबारा नहीं माँगी)");
    try { const me = await tg(b, "getMe", {}); if (me.b && me.b.ok && me.b.result.username) upd("old_inc", x => { x.name = "@" + me.b.result.username; x.conn = "ok"; }); } catch(e) {}
    if (open_) draw();
  }
  async function test(id){
    const b = B().find(x => x.id === id); if (!b) return;
    tst("🧪 जाँच रहा हूँ…"); const me = await tgRetry(b, "getMe", {}, 2);
    const okC = me.b && me.b.ok; let res = [(okC ? "✅ जुड़ाव ठीक: @" + me.b.result.username : "❌ जुड़ाव नहीं: " + ((me.b && me.b.description) || me.c))];
    if (okC) for (const c of b.chats){ const g = await tgRetry(b, "getChat", {chat_id: c}, 2); res.push((g.b && g.b.ok ? "✅ " : "❌ ") + c + (g.b && g.b.ok ? "" : " — Bot को वहाँ admin बनाएँ")); }
    const M = await msgsOf(b); res.push("📝 अगला संदेश: " + (M.length ? "\"" + String(M[(b.idx || 0) % M.length]).slice(0, 120) + "\"" : "कोई नहीं"));
    upd(id, x => x.conn = okC ? "ok" : "bad"); log("🧪 " + b.name + ": " + (okC ? "जुड़ाव ठीक" : "जुड़ाव फेल")); say("🧪 " + b.name + " की जाँच:\n" + res.join("\n")); draw();
  }

  // ===== AI =====
  const gemOk = () => window.DipIncome && typeof DipIncome.gem === "function";
  async function aiCheck(id){
    const b = B().find(x => x.id === id); if (!b) return; if (!gemOk()) return tst("Gemini चाबी नहीं लगी");
    const M = (await msgsOf(b)).slice(0, 30); if (!M.length) return tst("कोई संदेश नहीं");
    close(); say("🤖 संदेश जाँच रहा हूँ…");
    const r = await DipIncome.gem("नीचे Telegram पर भेजे जाने वाले संदेश हैं। हर संदेश जाँचो: वर्तनी, गलत/अधूरी जानकारी, गलत लिंक, बहुत बार दोहराव, ऐसा कुछ जिससे Telegram spam मान ले। आसान हिंदी में छोटी सूची दो: नंबर — ठीक ✅ या ⚠️ + क्या बदलें.\n\n" + M.map((m, i) => (i + 1) + ". " + m).join("\n"), 800);
    say(r.err ? "⚠️ " + r.err : "🤖 " + b.name + " — संदेश जाँच:\n" + r.t);
  }
  async function aiMake(id){
    const b = B().find(x => x.id === id); if (!b) return; if (!gemOk()) return tst("Gemini चाबी नहीं लगी");
    const topic = (prompt("किस बात पर संदेश बनाऊँ?") || "").trim(); if (!topic) return;
    tst("✨ बना रहा हूँ…"); const r = await DipIncome.gem("Telegram चैनल के लिए इस विषय पर 5 छोटे, साफ़ संदेश लिखो (हर संदेश एक लाइन में, नंबर नहीं, झूठा वादा नहीं): " + topic, 600);
    if (r.err) return tst("⚠️ " + r.err);
    const N = r.t.split(/\n+/).map(x => x.replace(/^\s*[-*•\d.)]+\s*/, "").trim()).filter(x => x.length > 3).slice(0, 10);
    okAsk("ये " + N.length + " संदेश " + b.name + " में जोड़ूँ?\n\n" + N.join("\n"), () => { upd(id, x => x.msgs = (x.msgs || []).concat(N)); log("✨ " + b.name + ": AI से " + N.length + " संदेश जुड़े"); draw(); });
  }
  async function aiAll(){
    if (!gemOk()) return tst("Gemini चाबी नहीं लगी");
    const t = B().map(b => SEC[b.sec][1] + " · " + b.name + ": " + b.state + ", भेजे " + (b.sent || 0) + ", फेल " + (b.fail || 0) + (b.err ? ", गड़बड़ी: " + b.err : "")).join("\n");
    if (!t) return tst("कोई Bot नहीं"); close(); say("🤖 सब Bots देख रहा हूँ…");
    const r = await DipIncome.gem("मेरे Telegram Bots का हाल नीचे है। आसान हिंदी में 4-5 लाइन बताओ: कौन ठीक चल रहा, किसमें दिक्कत, और हर दिक्कत का सीधा हल.\n\n" + t, 500);
    say(r.err ? "⚠️ " + r.err : "🤖 सब Bots का हाल:\n" + r.t);
  }

  // ===== जोड़ना / डेमो =====
  const parseChats = s => String(s || "").split(/[\s,]+/).map(x => x.trim()).filter(x => /^@[A-Za-z0-9_]{4,}$|^-?\d{5,}$/.test(x));
  async function addBot(f){
    const name = f.name.trim().slice(0, 30), t = f.tok.trim(), chats = parseChats(f.chats), int = Math.max(+f.int || MIN_INT, MIN_INT);
    if (!name) return tst("Bot का नाम डालें");
    if (!/^\d{6,12}:[A-Za-z0-9_-]{30,}$/.test(t)) return tst("⚠️ चाबी सही नहीं लग रही (BotFather वाली डालें)");
    if (!chats.length) return tst("कम से कम एक चैनल/ग्रुप डालें (@नाम या -100… ID)");
    if (B().some(b => !b.demo && tok(b.id) === t)) return tst("यह Bot पहले से जुड़ा है");
    okAsk(SEC[f.sec][0] + " " + SEC[f.sec][1] + " विभाग में नया Bot \"" + name + "\" जोड़ूँ?\nचैनल/ग्रुप: " + chats.join(", "), async () => {
      const id = Date.now().toString(36); setTok(id, t);
      const b = {id, name, sec: f.sec, chats, int, silent: !!f.silent, msgs: f.msgs.split(/\n+/).map(x => x.trim()).filter(Boolean), sheet: /^https:\/\//.test(f.sheet.trim()) ? f.sheet.trim() : "", mode: "loop", state: "stopped", sent: 0, fail: 0, idx: 0};
      const L0 = B(); L0.push(b); saveB(L0); log("➕ " + SEC[f.sec][1] + ": Bot \"" + name + "\" जोड़ा"); addOpen = false; draw(); test(id); });
  }
  function demo(on){
    if (on){ const now = Date.now().toString(36);
      const L0 = B().filter(b => !b.demo).concat([
        {id: "d1" + now, demo: 1, name: "डेमो निजी", sec: "p", chats: ["@my_demo_channel"], int: 30, silent: true, msgs: ["नमस्ते 🙏 यह डेमो संदेश 1 है", "डेमो संदेश 2 — कोई असली संदेश नहीं जाता"], mode: "loop", state: "stopped", sent: 0, fail: 0, idx: 0},
        {id: "d2" + now, demo: 1, name: "डेमो कंपनी", sec: "c", chats: ["@company_demo_group", "-1001234567890"], int: 45, silent: false, msgs: ["टीम: आज की मीटिंग 11 बजे", "टीम: रिपोर्ट शाम 6 बजे तक"], sheet: "https://demo.sheet/csv", mode: "loop", state: "stopped", sent: 0, fail: 0, idx: 0}]);
      saveB(L0); log("🧪 डेमो चालू (2 नकली Bot)"); }
    else { saveB(B().filter(b => !b.demo)); log("🧪 डेमो हटाया"); }
    draw();
  }

  // ===== पेज =====
  let open_ = false, sec = "all", addOpen = false, showLog = false, showCh = false;
  const css = document.createElement("style");
  css.textContent = "#tbBox{position:fixed;inset:0;z-index:63;background:#0b1220;color:#e5e7eb;display:none;flex-direction:column}#tbBox .c{border:1px solid #1e3a5f;border-radius:12px;background:#13203a;padding:9px 10px;margin-bottom:8px}#tbBox .m{color:#9ab;font-size:13px}#tbBox .e{color:#fca5a5;font-size:13px}#tbBox button{font-size:15px;padding:8px 10px;margin:2px;border:0;border-radius:9px;background:#1e3a5f;color:#fff}#tbBox input,#tbBox textarea,#tbBox select{width:100%;box-sizing:border-box;margin:3px 0;padding:9px;border-radius:9px;border:1px solid #334;background:#0b1220;color:#fff;font-size:15px}#tbBox .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}#tbBox .g div{background:#13203a;border-radius:10px;padding:6px;text-align:center;font-size:12px;color:#9ab}#tbBox .g b{display:block;font-size:20px;color:#fff}#tbTabs button.on{background:#2563eb}";
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "tbBox";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:6px;padding:8px 10px;background:#13203a"><b id="tbT" style="flex:1;color:#93c5fd"></b><button id="tbLang"></button><button id="tbX">✖</button></div><div id="tbTabs" style="display:flex;gap:4px;padding:6px 10px"></div><div id="tbBody" style="flex:1;overflow-y:auto;padding:4px 10px 20px"></div>';
  document.body.appendChild(box);
  const $b = id => document.getElementById(id);

  async function stats(){
    const L0 = B().filter(b => sec === "all" || b.sec === sec); let pend = 0; for (const b of L0) pend += await pendingOf(b);
    return {tot: L0.length, run: L0.filter(b => b.state === "running").length, off: L0.filter(b => b.state !== "running").length, bad: L0.filter(b => b.conn === "bad" || (b.fail || 0) > 0 && b.err).length, sent: L0.reduce((t, b) => t + (b.sent || 0), 0), pend};
  }
  function card(b){ const w = W(), lv = live[b.id] || {}, st = net.ok || b.state !== "running" ? b.state : "waiting";
    const nx = b.state === "running" && lv.next ? Math.max(0, Math.round((lv.next - Date.now()) / 1000)) + "s" : "—";
    return '<div class="c"><div style="display:flex;align-items:center;gap:6px"><b style="flex:1;font-size:17px">' + SEC[b.sec][0] + ' ' + esc(b.name) + (b.demo ? ' <span class="m">(डेमो)</span>' : b.imported ? ' <span class="m">(पहले से जुड़ा)</span>' : '') + '</b><span class="m">' + (st === "running" ? "🟢" : st === "paused" ? "🟡" : st === "waiting" ? "🟠" : "⚪") + ' ' + esc(w.st[st] || st) + '</span></div>' +
      '<div class="m">' + w.sent + ': <b>' + (b.sent || 0) + '</b> · फेल: ' + (b.fail || 0) + ' · हर ' + b.int + 's' + (b.silent ? ' · 🔕' : '') + ' · अगला: ' + nx + ' · आख़िरी: ' + esc(b.last || "—") + '</div>' +
      '<div class="m">📈 सफलता: ' + ((b.sent || 0) + (b.fail || 0) ? Math.round((b.sent || 0) * 100 / ((b.sent || 0) + (b.fail || 0))) + '%' : '—') + ' · रफ़्तार: ' + (b.ms ? (b.ms / 1000).toFixed(1) + ' सेकंड' : '—') + ' · आज: ' + (((b.days || {})[new Date().toISOString().slice(0, 10)] || [0])[0]) + (b.lb ? ' · ⚖️ दूसरे Bot ने ' + b.lb + ' बार संभाला' : '') + (b.tokBad ? ' · 🔐 चाबी खराब' : '') + '</div>' +
      '<div class="m">📢 ' + b.chats.map(esc).join(", ") + ' · ' + (b.demo ? "डेमो" : mask(tok(b.id))) + (b.sheet ? ' · 📋 Sheet' : '') + ' · 📝 ' + (b.msgs || []).length + '</div>' + (b.err ? '<div class="e">⚠️ ' + esc(b.err) + '</div>' : '') +
      '<div><button data-a="start" data-i="' + b.id + '">' + w.start + '</button><button data-a="pause" data-i="' + b.id + '">' + w.pause + '</button><button data-a="stop" data-i="' + b.id + '">' + w.stop + '</button><button data-a="test" data-i="' + b.id + '">' + w.test + '</button><button data-a="aic" data-i="' + b.id + '">🤖 जाँच</button><button data-a="aim" data-i="' + b.id + '">✨ AI संदेश</button><button data-a="msg" data-i="' + b.id + '">📝</button>' + (b.demo ? '' : '<button data-a="edit" data-i="' + b.id + '">✏️</button>') + '<button data-a="del" data-i="' + b.id + '" style="background:#7f1d1d">' + w.del + '</button></div></div>'; }
  async function draw(){
    if (!open_) return; const w = W();
    $b("tbT").textContent = w.t; $b("tbLang").textContent = w.lang;
    $b("tbTabs").innerHTML = [["all", "🗂️ सब"], ["p", "👤 निजी"], ["c", "🏢 कंपनी"]].map(([k, t]) => '<button data-s="' + k + '" class="' + (sec === k ? "on" : "") + '">' + t + '</button>').join("");
    const s = await stats(), H = [];
    H.push('<div class="g"><div><b>' + s.tot + '</b>' + w.tot + '</div><div><b>' + s.run + '</b>' + w.run + '</div><div><b>' + s.off + '</b>' + w.off + '</div><div><b>' + s.bad + '</b>' + w.bad + '</div><div><b>' + s.sent + '</b>' + w.sent + '</div><div><b>' + s.pend + '</b>' + w.pend + '</div><div><b>' + (navigator.onLine && net.ok ? "🟢" : "🔴") + '</b>' + w.net + '</div><div><b>' + B().filter(b => b.demo).length + '</b>डेमो</div></div>');
    H.push('<div><button id="tbEm" style="background:#b91c1c;width:100%;font-size:17px">' + w.emer + '</button></div>');
    H.push('<div><button id="tbAdd">' + w.add + '</button><button id="tbAiAll">🤖 सब का हाल</button><button id="tbLog">' + w.log + '</button><button id="tbRep">📊 रिपोर्ट</button><button id="tbDemo">' + (B().some(b => b.demo) ? w.demoOff : w.demo) + '</button></div>');
    H.push('<div><button id="tbCh">📢 चैनल सूची</button><button id="tbHl">🩺 चैनल जाँच</button><button id="tbDs">🔍 चैनल ढूँढो</button><button id="tbBk">💾 बैकअप</button><button id="tbRs">♻️ वापस लाओ</button></div>');
    const al = AL(); if (al.length) H.push('<div class="c" style="border-color:#b91c1c"><b>🚨 सुरक्षा अलर्ट (' + al.length + ')</b>' + al.slice(0, 5).map(a => '<div class="e">' + esc(a.t) + ' — ' + esc(a.m) + '</div>').join("") + '<button id="tbAlOk">✔ देख लिया</button></div>');
    const F = FOUND().filter(f => sec === "all" || f.sec === sec); if (F.length) H.push('<div class="c"><b>🔍 नए मिले चैनल/ग्रुप (' + F.length + ')</b>' + F.map(f => '<div class="m">' + SEC[f.sec][0] + ' ' + esc(f.title || "—") + ' · ' + esc(f.uname || "—") + ' · ID ' + esc(f.id) + ' · Bot: ' + esc(f.bname) + ' <button data-f="' + esc(f.bot + '|' + f.id) + '">➕ जोड़ें</button></div>').join("") + '</div>');
    if (showCh){ const R = channelRows().filter(r => sec === "all" || r.b.sec === sec);
      H.push('<div class="c"><b>📢 सारे चैनल</b>' + ["p", "c"].filter(k => sec === "all" || sec === k).map(k => '<div style="margin-top:6px"><b>' + SEC[k][0] + ' ' + SEC[k][1] + '</b>' + (Object.keys(GRP).map(g => { const X = R.filter(r => r.b.sec === k && r.grp === g); return X.length ? '<div class="m" style="margin-top:4px"><b>' + GRP[g] + ' (' + X.length + ')</b></div>' + X.map(r => '<div class="m">• ' + (r.c ? esc((r.i && r.i.title) || r.c) + ' · ' + esc((r.i && r.i.uname) || (/^@/.test(r.c) ? r.c : "—")) + ' · ID ' + esc((r.i && r.i.id) || (/^-?\d+$/.test(r.c) ? r.c : "?")) : 'कोई चैनल नहीं') + ' · Bot: ' + esc(r.b.name) + (r.st.s ? ' · भेजे ' + r.st.s + (r.st.f ? ', फेल ' + r.st.f : '') + ' · आख़िरी ' + esc(r.st.last || "") : '') + (r.i && r.i.why ? ' · <span class="e">' + esc(r.i.why) + '</span>' : '') + '</div>').join("") : ""; }).join("") || '<div class="m">—</div>') + '</div>').join("") + '<button id="tbPend">📋 बाकी चैनल सूची कॉपी</button></div>'); }
    if (addOpen) H.push('<div class="c"><b>' + w.add + '</b><select id="fSec"><option value="p">👤 निजी</option><option value="c"' + (sec === "c" ? " selected" : "") + '>🏢 कंपनी</option></select><input id="fName" placeholder="' + w.name + '"><input id="fTok" placeholder="' + w.tok + '" autocomplete="off"><input id="fChats" placeholder="' + w.chats + '"><input id="fInt" type="number" inputmode="numeric" value="30" placeholder="' + w.int + '"><label class="m"><input id="fSil" type="checkbox" checked style="width:auto"> ' + w.sil + '</label><textarea id="fMsgs" rows="3" placeholder="' + w.msgs + '"></textarea><input id="fSheet" placeholder="' + w.sheet + '"><button id="fSave" style="background:#15803d">' + w.save + '</button><button id="fCancel">❌</button><div class="m">🔒 चाबी सिर्फ़ इस फ़ोन में रहती है — स्क्रीन, रिकॉर्ड, रिपोर्ट या बैकअप में नहीं। Bot को उस चैनल/ग्रुप में admin बनाएँ।</div></div>');
    const L0 = B().filter(b => sec === "all" || b.sec === sec);
    H.push(L0.length ? L0.map(card).join("") : '<div class="m">' + w.none + '</div>');
    if (showLog) H.push('<div class="c"><b>📜 रिकॉर्ड</b>' + (LOG().slice(0, 60).map(l => '<div class="m">' + esc(l.t) + ' — ' + esc(l.m) + '</div>').join("") || '<div class="m">—</div>') + '</div>');
    H.push('<div class="m">ऐप खुला रहने तक संदेश जाते हैं। Telegram की सीमा: हर chat में 3.5 सेकंड से कम में दूसरा संदेश नहीं, मिनट में 18 से ज़्यादा नहीं।</div>');
    const body = $b("tbBody"), y = body.scrollTop; body.innerHTML = H.join(""); body.scrollTop = y; bind();
  }
  let softT = 0; function drawSoft(){ if (addOpen || Date.now() - softT < 2000) return; softT = Date.now(); draw(); }
  const v = id => (($b(id) || {}).value || "");
  function report(){
    const R = B().map(b => { const d = Object.entries(b.days || {}).sort().slice(-7).map(([k, [s, f]]) => "  " + k.slice(5) + ": भेजे " + s + (f ? ", फेल " + f : "")).join("\n");
      const cs = Object.entries(b.cs || {}).map(([c, v]) => "  📢 " + (((b.ci || {})[c] || {}).title || c) + ": भेजे " + v.s + (v.f ? ", फेल " + v.f : "") + (v.last ? " · आख़िरी " + v.last : "")).join("\n");
      return SEC[b.sec][0] + " " + b.name + " — कुल भेजे " + (b.sent || 0) + ", फेल " + (b.fail || 0) + ((b.sent || 0) + (b.fail || 0) ? " · सफलता " + Math.round((b.sent || 0) * 100 / ((b.sent || 0) + (b.fail || 0))) + "%" : "") + (cs ? "\n" + cs : "") + (d ? "\n" + d : ""); });
    close(); say("📊 Bot रिपोर्ट:\n" + (R.join("\n\n") || "कोई Bot नहीं")); }
  function bind(){
    const on = (id, f) => { const e = $b(id); if (e) e.onclick = f; };
    box.querySelectorAll("#tbTabs button").forEach(x => x.onclick = () => { sec = x.dataset.s; draw(); });
    on("tbEm", emergency); on("tbAdd", () => { addOpen = !addOpen; draw(); }); on("tbAiAll", aiAll); on("tbLog", () => { showLog = !showLog; draw(); }); on("tbRep", report);
    on("tbCh", () => { showCh = !showCh; draw(); }); on("tbHl", () => health()); on("tbDs", () => discover()); on("tbBk", () => snapshot(true)); on("tbRs", restore);
    on("tbAlOk", () => { put("tgb_alerts", "[]"); log("✔ अलर्ट देख लिए"); draw(); });
    on("tbPend", () => { const t = pendingText(); try { A.setClip(t); tst("📋 कॉपी हो गया"); } catch(e) { say(t); } });
    $b("tbBody").querySelectorAll("button[data-f]").forEach(x => x.onclick = () => addFound(x.dataset.f));
    on("tbDemo", () => demo(!B().some(b => b.demo))); on("fCancel", () => { addOpen = false; draw(); });
    on("fSave", () => addBot({sec: v("fSec") || "p", name: v("fName"), tok: v("fTok"), chats: v("fChats"), int: v("fInt"), silent: ($b("fSil") || {}).checked, msgs: v("fMsgs"), sheet: v("fSheet")}));
    $b("tbBody").querySelectorAll("button[data-a]").forEach(x => x.onclick = () => { const id = x.dataset.i, a = x.dataset.a;
      if (a === "del") return remove(id); if (a === "edit") return editBot(id); if (a === "test") return test(id); if (a === "aic") return aiCheck(id); if (a === "aim") return aiMake(id);
      if (a === "msg"){ const b = B().find(z => z.id === id); const t = prompt("संदेश (हर लाइन एक संदेश) — खाली करें = सब हटाएँ:", (b.msgs || []).join("\n")); if (t == null) return; upd(id, z => { z.msgs = t.split(/\n+/).map(q => q.trim()).filter(Boolean); z.idx = 0; }); log("📝 " + b.name + ": संदेश बदले"); return draw(); }
      control(id, a); });
  }
  function open(s){ open_ = true; if (s) sec = s; box.style.display = "flex"; importOld(); draw(); }
  function close(){ open_ = false; box.style.display = "none"; }
  $b("tbX").onclick = close; $b("tbLang").onclick = () => { put("tgb_lang", S("tgb_lang", "hi") === "hi" ? "en" : "hi"); draw(); };
  try { const re = document.getElementById("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "🤖"; b.title = "Telegram बॉट"; b.onclick = () => open(); re.parentNode.insertBefore(b, re); } } catch(e) {}

  // ===== 🎤 हुक्म =====
  const findBot = t => { const n = String(t).toLowerCase(); return B().filter(b => n.includes(String(b.name).toLowerCase())); };
  const CMD = [
    [/^\s*(?:टेलीग्राम\s*)?(?:बॉट|बोट|bot)\s*(?:मैनेजर|manager|डैशबोर्ड|dashboard|पेज|दिखाओ|खोलो)?\s*$/i, () => open()],
    [/(सारे|सब|सभी|all)\s*(बॉट|बोट|bots?)\s*(तुरंत\s*)?(बंद|रोको|stop)/i, () => { emergency(); say("🚨 सारे Telegram Bot बंद कर दिए।"); }],
    [/(बाकी|पेंडिंग|लंबित)\s*(टेलीग्राम\s*)?चैनल/i, () => say(pendingText())],
    [/चैनल\s*(की\s*)?(जाँच|जांच|चेक)/i, () => { open(); showCh = true; health(); }],
    [/चैनल\s*(ढूँढो|ढूंढो|खोजो)/i, () => { open(); discover(); }],
    [/(बॉट|बोट|bots?)\s*(का|की|के)?\s*(हाल|स्थिति|status|रिपोर्ट)/i, () => report()],
    [/^\s*(?:बॉट|बोट|bot)\s+(.+?)\s+(चालू|शुरू|start|रोको|pause|बंद|stop)\s*(?:करो)?\s*$/i, (m) => { const h = findBot(m[1]); if (h.length !== 1) { say(h.length ? "❓ कई Bot मिलते हैं — नाम पूरा बोलें" : "❓ यह Bot नहीं मिला"); return open(); }
      control(h[0].id, /चालू|शुरू|start/i.test(m[2]) ? "start" : /रोको|pause/i.test(m[2]) ? "pause" : "stop"); if (!/चालू|शुरू|start/i.test(m[2])) say("✅ " + h[0].name + ": " + m[2]); }]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ const m = String(t || "").match(rx); if (m){ try { add("u", t); } catch(e) {} f(m, t); return true; } }
    return o.apply(this, arguments); }; }

  window.DipBots = {open, close, emergency, control, demo, test, list: B, health, discover, pendingText, snapshot, restore, alerts: AL};
})();
