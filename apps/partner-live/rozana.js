/* 🗓️ बॉस 6-12 (दोपहर): रोज़ाना — एक पेज पर पूरा दिन
   🔁 बाकी काम: बिना तय समय, जब तक "हो गया" न बोलें, हर कुछ घंटे याद (सुबह 8 से रात 9 के बीच)
   📞 फॉलो-अप (स्क्रीनशॉट से भी) · 💳 पेमेंट हिसाब + 🎯 रोज़ का लक्ष्य · 🆕 नए ग्राहक/वर्कर 10 मिनट में
   📨 Telegram रिपोर्ट (सुबह 8, रात 7:45) · 🗓️ 10 घंटे का टाइम-टेबल · 📚 अंग्रेज़ी धीरे-धीरे · 💡 क्या बदला + शब्दों का मतलब
   📣 Telegram चैनल के नाम · 🔗 मेरे दो लिंक · ✍️ कमी: … · 🧭 आगे का प्लान (पैकेज/काम) · 🎨 दिन का रंग · 🎵 धीमी धुन
   कुछ भी अपने-आप चालू नहीं होता जिसमें आवाज़ हो — बॉस एक बार खुद चालू करें. सब फ़ोन में, फ़्री, कम डेटा. */
(function(){
  const A = window.DipAI || null; if (!A || window.DipRozana) return;
  const VER = "rz1";
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { const v = JSON.parse(S(k, "")); return v == null ? d : v; } catch(e) { return d; } };
  const PJ = (k, v) => W(k, JSON.stringify(v));
  const $r = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, x => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[x]));
  const say = t => { try { A.speak && A.speak(String(t).replace(/[\p{Extended_Pictographic}️‍•*#_`]/gu, " ").slice(0, 700)); } catch(e) {} };
  const tst = t => { try { toast(t); } catch(e) {} };
  const msg = t => { try { return add("a", t); } catch(e) { return null; } };
  const rs = n => "₹" + Math.round(+n || 0).toLocaleString("en-IN");
  const day = (t) => { const d = t ? new Date(t) : new Date(); const z = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  const when2 = ms => new Date(ms).toLocaleString("hi-IN", {day: "numeric", month: "short", hour: "numeric", minute: "2-digit"});
  const nid = () => { const n = (+S("rz_n", "0") || 0) + 1; W("rz_n", String(n)); return n; };
  const toMs = v => v instanceof Date ? v.getTime() : typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : (Date.parse(v) || 0);
  const OWNER_TG = "WorkforhomeIndia";

  // ================= 🎨 दिन का रंग (शास्त्र: दिन का ग्रह) =================
  const DAYS = [
    {d: "रविवार", g: "सूर्य", c: "नारंगी", acc: "#f97316", tx: "#111111"},
    {d: "सोमवार", g: "चंद्र", c: "सफ़ेद / चाँदी", acc: "#e2e8f0", tx: "#0b1220"},
    {d: "मंगलवार", g: "मंगल", c: "लाल", acc: "#dc2626", tx: "#ffffff"},
    {d: "बुधवार", g: "बुध", c: "हरा", acc: "#16a34a", tx: "#ffffff"},
    {d: "गुरुवार", g: "बृहस्पति", c: "पीला", acc: "#facc15", tx: "#111111"},
    {d: "शुक्रवार", g: "शुक्र", c: "गुलाबी", acc: "#f9a8d4", tx: "#111111"},
    {d: "शनिवार", g: "शनि", c: "नीला", acc: "#2563eb", tx: "#ffffff"}
  ];
  const today = () => DAYS[new Date().getDay()];
  const st = document.createElement("style"); document.head.appendChild(st);
  function paint(){
    const on = S("rz_color", "1") === "1", x = today();
    st.textContent = (on ? ":root{--acc:" + x.acc + ";--accTxt:" + x.tx + "}header{border-top:4px solid var(--acc)}"
      + ".u,.big,#modes button.sel,#refBox .sb{color:var(--accTxt)!important}" : "")
      + "#rzBox{position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(28px + env(safe-area-inset-bottom));font-size:17px}"
      + "#rzBox .rc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:10px}"
      + "#rzBox .rr{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}#rzBox .rr:first-of-type{border-top:0}"
      + "#rzBox .rr span{flex:1;line-height:1.45}#rzBox .mut{color:var(--mut);font-size:14px}"
      + "#rzBox input,#rzBox select{width:100%;margin-top:6px;padding:10px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit;box-sizing:border-box}"
      + "#rzBox .tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}#rzBox .tabs button{flex:1 1 30%;min-width:96px;padding:10px 6px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;font-size:15px}"
      + "#rzBox .tabs button.on{background:var(--acc)!important;color:var(--accTxt,#fff)!important;border-color:var(--acc)!important;font-weight:700}"
      + "#rzBox .go{background:var(--acc);color:var(--accTxt,#fff);border:0;border-radius:12px;padding:10px 12px;font:inherit;font-weight:700;width:100%;margin-top:8px}"
      + "#rzBox .lk{font-family:monospace;font-size:14px;word-break:break-all;background:#0b1220;border:1px dashed var(--line);border-radius:10px;padding:8px;margin:6px 0}"
      + "#rzBox .del{border-color:#ef4444!important;color:#fca5a5!important}";
  }
  paint();
  setInterval(() => { if (S("rz_paint_d", "") !== day()){ W("rz_paint_d", day()); paint(); } }, 60000);

  // ================= 🔁 बाकी काम / 📞 फॉलो-अप / 💳 पेमेंट / ✍️ कमी =================
  // item: {id, k: kaam|follow|pay|kami, t, who, amt, due, done, at}
  const L = () => J("rz_items", []);
  const saveL = v => { PJ("rz_items", v.slice(-300)); armCombo(); };
  const open = () => L().filter(x => !x.done && x.k !== "kami");
  const every = () => Math.min(12, Math.max(1, +S("rz_every", "2") || 2));
  function ordered(){
    const now = Date.now();
    return open().filter(x => !x.due || x.due <= now + 3600e3)
      .sort((a, b) => (a.k === "follow" ? 0 : a.k === "pay" ? 1 : 2) - (b.k === "follow" ? 0 : b.k === "pay" ? 1 : 2) || (a.due || a.at) - (b.due || b.at));
  }
  const label = x => x.k === "follow" ? "📞 " + (x.who || "") + (x.t ? " — " + x.t : "")
    : x.k === "pay" ? "💳 " + (x.who || "") + " से " + rs(x.amt) + (x.due ? " (" + when2(x.due) + ")" : "")
    : x.k === "kami" ? "✍️ " + x.t : "🔁 " + x.t;
  function add1(o){ const x = Object.assign({id: nid(), done: false, at: Date.now()}, o); const v = L(); v.push(x); saveL(v); if (x.due && x.k !== "kami") armOne(x); return x; }
  function doneIt(id, quiet){
    const v = L(); const x = v.find(y => y.id === id); if (!x) return null;
    x.done = true; x.doneAt = Date.now(); unarm("(#f" + id + ")");
    if (x.k === "pay" && x.amt > 0 && window.DipIncome && DipIncome.addEntry){ try { DipIncome.addEntry(x.amt, "free", "पेमेंट: " + (x.who || "")); x.inc = 1; } catch(e) {} }
    saveL(v); if (!quiet) tst("✅ हो गया: " + label(x).slice(0, 40)); return x;
  }
  function delIt(id){ const v = L().filter(y => y.id !== id); unarm("(#f" + id + ")"); saveL(v); }

  // फ़ोन की याद (बिना नेट, ऐप बंद हो तब भी — 30% Partner की ⏰ याद से)
  function yIds(tag){ try { return JSON.parse(A.yaadAll() || "[]").filter(y => String(y.text || "").indexOf(tag) >= 0).map(y => y.id); } catch(e) { return []; } }
  function unarm(tag){ if (!A.yaadDel) return; yIds(tag).forEach(id => { try { A.yaadDel(id); } catch(e) {} }); }
  function wake(ms){ const d = new Date(ms); const h = d.getHours();
    if (h < 8){ d.setHours(8, 0, 0, 0); return d.getTime(); }
    if (h >= 21){ d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d.getTime(); }
    return ms; }
  function armOne(x){ if (!A.yaadAdd || !x.due || x.due < Date.now() + 30000) return; unarm("(#f" + x.id + ")");
    try { A.yaadAdd((x.k === "pay" ? "💳 आज पेमेंट आना है: " : "📞 फॉलो-अप: ") + label(x).replace(/^\S+\s/, "") + " (#f" + x.id + ")", String(x.due), false); } catch(e) {} }
  let comboT = 0;
  function armCombo(){ clearTimeout(comboT); comboT = setTimeout(() => {
    if (!A.yaadAdd) return; unarm("(#rz)");
    if (S("rz_remind", "1") !== "1") return;
    const o = ordered(); if (!o.length) return;
    const txt = "🔁 बाकी काम (" + o.length + "): " + o.slice(0, 4).map((x, i) => (i + 1) + ") " + label(x).replace(/^\S+\s/, "").slice(0, 40)).join(" · ")
      + " — हो जाए तो 30% Partner में बोलें: 1 हो गया (#rz)";
    let at = wake(Date.now() + every() * 3600e3);
    for (let i = 0; i < 4; i++){ try { A.yaadAdd(txt, String(at), false); } catch(e) {} at = wake(at + every() * 3600e3); }
    W("rz_combo_t", String(Date.now())); }, 800); }
  // ऐप खुला रहे तो: आगे की याद ख़त्म हो गई हो या समय पर आया काम जुड़ा हो → फिर से लगाओ
  setInterval(() => { if (S("rz_remind", "1") === "1" && ordered().length && !yIds("(#rz)").length) armCombo(); }, 20 * 60e3);
  setTimeout(() => { if (ordered().length) armCombo(); }, 7000);

  // "कब" समझना
  const WW = ["परसों", "कल", "आज", "शाम", "सुबह", "दोपहर", "रात", "को", "बाद", "में", "तक", "घंटे", "घंटा", "मिनट", "तारीख", "दिन", "रुपये", "रुपए"];
  function whenOf(s){
    s = String(s || ""); const tk = s.split(/\s+/), has = w => tk.indexOf(w) >= 0; let m;
    const at = (dd, h, mi) => { const x = new Date(); x.setDate(x.getDate() + dd); x.setHours(h, mi || 0, 0, 0); return x.getTime(); };
    const later = (h, mi) => { const t = at(0, h, mi); return t > Date.now() ? t : at(1, h, mi); };
    if ((m = s.match(/(\d{1,2})\s*(?:घंटे|घंटा|hour)/i))) return Date.now() + Math.min(72, +m[1]) * 3600e3;
    if ((m = s.match(/(\d{1,3})\s*(?:मिनट|minute)/i))) return Date.now() + Math.min(720, +m[1]) * 60e3;
    if ((m = s.match(/(\d{1,2})\s*तारीख/))){ const x = new Date(); x.setDate(+m[1]); x.setHours(10, 0, 0, 0); if (x.getTime() < Date.now()) x.setMonth(x.getMonth() + 1); return x.getTime(); }
    if ((m = s.match(/(\d{1,2})\s*दिन/))) return at(+m[1], 10);
    if (has("परसों")) return at(2, 10);
    if (has("कल")) return at(1, has("शाम") ? 19 : 10);
    if (has("शाम")) return later(19);
    if (has("रात")) return later(20, 30);
    if (has("दोपहर")) return later(14);
    if (has("सुबह")) return later(10);
    if (has("आज")) return Math.max(Date.now() + 3600e3, at(0, new Date().getHours() < 18 ? 18 : new Date().getHours() + 1));
    return 0;
  }
  const stripWhen = s => String(s || "").split(/\s+/).filter(w => w && WW.indexOf(w) < 0 && !/^\d{1,2}$/.test(w)).join(" ").trim();
  const phoneOf = s => { const m = String(s || "").replace(/[\s-]/g, "").match(/(?:\+?91)?([6-9]\d{9})/); return m ? m[1] : ""; };

  // ================= 🆕 नए लोग (मास्टर कनेक्टर + Telegram बॉट) =================
  function botTok(){ const t = S("inc_tg_tok", ""); if (t) return t; try { const b = J("tgb_bots", []); const x = (Array.isArray(b) ? b : []).find(y => y && y.tok); return x ? x.tok : ""; } catch(e) { return ""; } }
  async function newPeople(){
    const seen = +S("rz_seen", "0") || (Date.now() - 7 * 864e5);
    const out = {cust: [], work: [], tg: [], err: "", seen};
    if (typeof mcOn === "function" && mcOn() && typeof mcQuery === "function"){
      const [u, c] = await Promise.all([
        mcQuery({from: [{collectionId: "users"}], select: sel("name", "mobile", "role", "status", "createdAt"), limit: 300}),
        mcQuery({from: [{collectionId: "tCustomers"}], select: sel("name", "mobile", "wa", "tg", "ref", "at"), limit: 500})
      ]);
      if (u.err) out.err = u.err;
      (u.rows || []).forEach(r => { if (r.role !== "admin" && toMs(r.createdAt) > seen) out.work.push({n: r.name || "?", p: r.mobile || "", s: r.status === "pending" ? "⏳ मंज़ूरी बाकी" : "", t: toMs(r.createdAt)}); });
      (c.rows || []).forEach(r => { if (toMs(r.at) > seen) out.cust.push({n: r.name || "?", p: r.mobile || r.wa || "", ref: r.ref || "", t: toMs(r.at)}); });
    } else out.err = "⚙️ सेटिंग में मालिक वाला Gmail (मास्टर कनेक्टर) जोड़ें — तब नए ग्राहक/वर्कर यहाँ आएँगे";
    const tk = botTok();
    if (tk && typeof http === "function"){
      try { const r = await http("GET", "https://api.telegram.org/bot" + tk + "/getUpdates?limit=100", "");
        const res = (r.b && r.b.result) || [];
        res.forEach(x => { const m = x.message; if (!m || !m.from || !/^\/start/.test(m.text || "")) return; if ((m.date || 0) * 1000 <= seen) return;
          if (String(m.from.username || "").toLowerCase() === OWNER_TG.toLowerCase()) return;
          out.tg.push({n: [m.from.first_name, m.from.last_name].filter(Boolean).join(" ") || "?", u: m.from.username || "", t: m.date * 1000}); });
      } catch(e) {}
    }
    return out;
  }
  function vcf(list){ return list.filter(x => x.p).map(x => "BEGIN:VCARD\nVERSION:3.0\nFN:" + x.fn + "\nTEL;TYPE=CELL:" + x.p + "\nEND:VCARD").join("\n"); }

  // ================= 💰 हिसाब + 🎯 लक्ष्य =================
  const target = () => +S("rz_target", "0") || 0;
  function incomeOf(d){ try { return window.DipIncome ? DipIncome.sum(d, d).total : 0; } catch(e) { return 0; } }
  const dueToday = () => open().filter(x => x.k === "pay" && x.due && day(x.due) === day());
  const late = () => open().filter(x => x.k === "pay" && x.due && x.due < Date.now() && day(x.due) !== day());
  const followToday = () => open().filter(x => x.k === "follow" && (!x.due || x.due <= new Date().setHours(23, 59, 59, 999)));

  // ================= 📨 Telegram रिपोर्ट =================
  async function buildReport(slot){
    const morning = slot === "am"; const D = morning ? day(Date.now() - 864e5) : day();
    const inc = incomeOf(D), tg = target();
    const L1 = [(morning ? "☀️ सुबह" : "🌙 शाम") + " की रिपोर्ट — " + new Date().toLocaleDateString("hi-IN", {weekday: "long", day: "numeric", month: "long"}) + " (" + today().c + " रंग)"];
    try { const p = await newPeople(); const n = p.cust.length + p.work.length + p.tg.length;
      L1.push("🆕 नए लोग: " + (n ? "ग्राहक " + p.cust.length + ", वर्कर " + p.work.length + (p.tg.length ? ", Telegram " + p.tg.length : "") : "कोई नहीं"));
      p.cust.concat(p.work).slice(0, 5).forEach(x => L1.push("   • " + x.n + (x.p ? " " + x.p : ""))); } catch(e) {}
    L1.push("💰 " + (morning ? "कल" : "आज") + " की कमाई: " + rs(inc) + (tg ? " / लक्ष्य " + rs(tg) + (inc >= tg ? " ✅ पूरा" : " — " + rs(tg - inc) + " कम") : ""));
    const dt = dueToday(), lt = late();
    if (dt.length) L1.push("💳 आज आने वाले पेमेंट: " + dt.map(x => (x.who || "?") + " " + rs(x.amt)).join(", "));
    if (lt.length) L1.push("⚠️ देर वाले पेमेंट: " + lt.map(x => (x.who || "?") + " " + rs(x.amt)).join(", "));
    const f = followToday(); if (f.length) L1.push("📞 आज बात करनी है: " + f.map(x => x.who || x.t).slice(0, 6).join(", "));
    const o = open().filter(x => x.k === "kaam"); if (o.length) L1.push("🔁 बाकी काम (" + o.length + "): " + o.slice(0, 3).map(x => x.t).join(" · "));
    const w = enToday()[0]; if (w) L1.push("📚 आज का शब्द: " + w.e + " (" + w.p + ") = " + w.h);
    L1.push("— 30% Partner");
    return L1.join("\n");
  }
  const tgChat = () => S("rz_tg_chat", "");
  async function findChat(){
    const tk = botTok(); if (!tk) return {err: "पहले 💰 कमाई → ⚙️ में या 🤖 बॉट मैनेजर में अपने बॉट की चाबी डालें"};
    const r = await http("GET", "https://api.telegram.org/bot" + tk + "/getUpdates?limit=100", "");
    if (r.c === 409) return {err: "यह बॉट किसी और जगह से चल रहा है (webhook) — दूसरा बॉट इस्तेमाल करें"};
    const res = (r.b && r.b.result) || [];
    const m = res.map(x => x.message).filter(Boolean).reverse().find(x => x.from && String(x.from.username || "").toLowerCase() === OWNER_TG.toLowerCase());
    if (m){ W("rz_tg_chat", String(m.chat.id)); return {ok: 1}; }
    let un = ""; try { const g = await http("GET", "https://api.telegram.org/bot" + tk + "/getMe", ""); un = (g.b && g.b.result && g.b.result.username) || ""; } catch(e) {}
    return {err: "अपने Telegram (@" + OWNER_TG + ") से बॉट" + (un ? " @" + un : "") + " खोलकर एक बार Start दबाएँ, फिर यहाँ दोबारा दबाएँ", bot: un};
  }
  async function sendReport(slot, manual){
    const txt = await buildReport(slot);
    const tk = botTok(), ch = tgChat();
    if (tk && ch && typeof http === "function"){
      const r = await http("POST", "https://api.telegram.org/bot" + tk + "/sendMessage", "", {chat_id: ch, text: txt.slice(0, 4000)});
      if (r.c === 200){ W("rz_rep_" + slot, day()); if (manual) msg("📨 रिपोर्ट आपके Telegram पर भेज दी ✅\n\n" + txt); return true; }
    }
    if (manual){
      const d = msg("📨 रिपोर्ट तैयार (Telegram अपने-आप भेजने के लिए 🗓️ रोज़ाना › ⚙️ में \"Telegram जोड़ें\" दबाएँ):\n\n" + txt);
      if (d){ const act = document.createElement("div"); act.className = "act";
        const b = document.createElement("button"); b.textContent = "✈️ Telegram में खोलो"; b.onclick = () => { try { A.setClip(txt); } catch(e) {} if (!(A.openTgUser && A.openTgUser(OWNER_TG, txt))) tst("Telegram ऐप नहीं मिला"); else tst("📋 रिपोर्ट कॉपी — चिपकाकर भेजें"); };
        act.appendChild(b); d.appendChild(act); }
    } else {
      W("rz_rep_" + slot, day()); msg("📨 " + (slot === "am" ? "सुबह" : "शाम") + " की रिपोर्ट:\n\n" + txt);
    }
    return false;
  }
  // तय समय पर (ऐप खुला/पीछे चल रहा हो तब) — छूट जाए तो अगली बार ऐप खुलते ही
  setInterval(repTick, 60000); setTimeout(repTick, 9000);
  function repTick(){
    if (S("rz_rep_on", "0") !== "1") return;
    const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
    if (m >= 8 * 60 && m < 14 * 60 && S("rz_rep_am", "") !== day()){ W("rz_rep_am", day()); sendReport("am", false); }
    if (m >= 19 * 60 + 45 && S("rz_rep_pm", "") !== day()){ W("rz_rep_pm", day()); sendReport("pm", false); }
  }

  // ================= 🗓️ 10 घंटे का टाइम-टेबल =================
  const TT_DEF = [
    ["08:00", "08:15", "Telegram पर सुबह की रिपोर्ट पढ़ें", "ai"],
    ["08:15", "10:00", "वर्करों को लिस्ट-लिंक, फिर कंटेंट और एक वीडियो", "ai"],
    ["10:00", "13:00", "मार्केट: ग्राहक और दुकानें, रास्ते में वीडियो शूट", "mkt"],
    ["13:00", "14:00", "खाना और आराम", "rest"],
    ["14:00", "15:00", "पेमेंट और हिसाब, स्क्रीनशॉट, फॉलो-अप", "ai"],
    ["15:00", "18:00", "मार्केट: नए ग्राहक, सर्विस का काम", "mkt"],
    ["18:00", "19:00", "आराम", "rest"],
    ["19:00", "19:45", "वीडियो चैनल पर डालना + क्लास और अंग्रेज़ी", "ai"],
    ["19:45", "20:00", "Telegram पर दिन की रिपोर्ट", "ai"]
  ];
  const TT = () => { const v = J("rz_tt", null); return Array.isArray(v) && v.length ? v : TT_DEF; };
  const KIND = {ai: "🤖 AI", mkt: "🚗 मार्केट", rest: "☕ आराम"};
  const hm = s => { const [h, m] = String(s).split(":").map(x => +x || 0); return h * 60 + m; };
  function nowBlock(){ const n = new Date(), m = n.getHours() * 60 + n.getMinutes(); return TT().find(b => m >= hm(b[0]) && m < hm(b[1])) || null; }
  function ttArm(on){
    unarm("(#tt)"); W("rz_tt_on", on ? "1" : "0"); if (!on || !A.yaadAdd) return;
    TT().forEach(b => { if (b[3] === "rest") return; const [h, m] = b[0].split(":").map(x => +x || 0); const k = new Date(); k.setHours(h, m, 0, 0);
      try { A.yaadAdd("🗓️ " + b[0] + " — " + b[2] + " (" + KIND[b[3]] + ") (#tt)", String(k.getTime()), true); } catch(e) {} });
  }

  // ================= 🎵 धीमी धुन (फ़ोन में बनती है — डेटा नहीं) =================
  const DH = {ctx: null, nodes: [], g: null, on: false, auto: false, kind: "", startedAt: 0, pauseUntil: 0, offAt: 0};
  const DH_KINDS = {tanpura: "🪕 तानपुरा", rain: "🌧️ बारिश", om: "🕉️ ओम् गूँज", birds: "🐦 हवा + पक्षी"};
  const MAXV = 0.07;   // कानों की सुरक्षा: इससे ऊपर कभी नहीं
  const night = () => { const h = new Date().getHours(); return h >= 21 || h < 6; };
  const baseVol = () => Math.min(MAXV, (night() ? 0.022 : 0.045) * (+S("rz_dh_vol", "1") || 1));
  function dhStop(){ DH.nodes.forEach(n => { try { n.stop && n.stop(); } catch(e) {} try { n.disconnect(); } catch(e) {} }); DH.nodes = []; DH.on = false; DH.auto = false; }
  function dhStart(kind, auto){
    try {
      dhStop(); kind = DH_KINDS[kind] ? kind : S("rz_dh_kind", "tanpura");
      if (!DH.ctx) DH.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const c = DH.ctx; if (c.state === "suspended") c.resume();
      const g = c.createGain(); g.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1200;   // तीखी आवाज़ नहीं
      lp.connect(g); g.connect(c.destination); DH.g = g; DH.nodes.push(g, lp);
      const osc = (f, type, v, lfoHz) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; const og = c.createGain(); og.gain.value = v;
        if (lfoHz){ const l = c.createOscillator(); l.frequency.value = lfoHz; const lg = c.createGain(); lg.gain.value = v * 0.6; l.connect(lg); lg.connect(og.gain); l.start(); DH.nodes.push(l, lg); }
        o.connect(og); og.connect(lp); o.start(); DH.nodes.push(o, og); };
      const noise = (lo, hi, v) => { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let last = 0;
        for (let i = 0; i < n; i++){ last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
        const s = c.createBufferSource(); s.buffer = b; s.loop = true; const h = c.createBiquadFilter(); h.type = "highpass"; h.frequency.value = lo; const l2 = c.createBiquadFilter(); l2.type = "lowpass"; l2.frequency.value = hi;
        const ng = c.createGain(); ng.gain.value = v; s.connect(h); h.connect(l2); l2.connect(ng); ng.connect(lp); s.start(); DH.nodes.push(s, h, l2, ng); };
      if (kind === "tanpura"){ osc(130.81, "triangle", 0.5, 0.11); osc(196.0, "sine", 0.32, 0.07); osc(261.63, "sine", 0.22, 0.09); osc(130.81 * 1.002, "sine", 0.25, 0.05); }
      else if (kind === "rain") noise(180, 900, 1.0);
      else if (kind === "om"){ osc(136.1, "sine", 0.6, 0.06); osc(272.2, "sine", 0.18, 0.04); osc(68.05, "sine", 0.25, 0.03); }
      else { noise(250, 700, 0.6); osc(523.25, "sine", 0.03, 0.4); }
      g.gain.setTargetAtTime(baseVol(), c.currentTime, 2.5);   // धीरे-धीरे शुरू
      DH.on = true; DH.auto = !!auto; DH.kind = kind; DH.startedAt = Date.now(); DH.pauseUntil = 0;
      DH.offAt = night() ? Date.now() + 30 * 60e3 : 0;   // रात में 30 मिनट बाद अपने-आप बंद
      W("rz_dh_kind", kind); return true;
    } catch(e) { tst("धुन नहीं चल पाई"); return false; }
  }
  // हर 1 घंटे पर 5 मिनट आराम · पार्टनर बोले/"राम राम" सुने तो और धीमा · रात में 30 मिनट बाद बंद · ऑटो: सिर्फ़ AI वाले समय में
  setInterval(() => {
    try {
      if (S("rz_dh_auto", "0") === "1"){ const b = nowBlock(); const ai = b && b[3] === "ai" && !night();
        if (ai && !DH.on && S("rz_dh_off_d", "") !== day()) dhStart(S("rz_dh_kind", "tanpura"), true);
        if (!ai && DH.on && DH.auto) dhStop(); }
      if (!DH.on || !DH.g || !DH.ctx) return;
      const now = Date.now(), c = DH.ctx;
      if (DH.offAt && now > DH.offAt){ dhStop(); return; }
      if (!DH.pauseUntil && now - DH.startedAt > 60 * 60e3){ DH.pauseUntil = now + 5 * 60e3; }
      if (DH.pauseUntil && now > DH.pauseUntil){ DH.pauseUntil = 0; DH.startedAt = now; }
      let v = baseVol();
      if (DH.pauseUntil) v = 0;
      else { let talk = false; try { talk = (A.speaking && A.speaking()) || /listen|सुन/i.test(A.ramState ? A.ramState() : ""); } catch(e) {} if (talk) v = v * 0.25; }
      DH.g.gain.setTargetAtTime(Math.min(MAXV, v), c.currentTime, 0.4);
    } catch(e) {}
  }, 700);

  // ================= 📚 अंग्रेज़ी धीरे-धीरे =================
  const EN1 = [["Update", "अपडेट", "नया करना"], ["Settings", "सेटिंग्स", "सेटिंग, बदलने की जगह"], ["Backup", "बैकअप", "सुरक्षित कॉपी"], ["Download", "डाउनलोड", "फ़ोन में लेना"], ["Share", "शेयर", "भेजना, बाँटना"], ["Copy", "कॉपी", "नकल"], ["Delete", "डिलीट", "मिटाना"], ["Save", "सेव", "बचाकर रखना"], ["Open", "ओपन", "खोलना"], ["Close", "क्लोज़", "बंद करना"],
    ["Send", "सेंड", "भेजना"], ["Search", "सर्च", "खोजना"], ["Payment", "पेमेंट", "भुगतान, पैसा देना"], ["Customer", "कस्टमर", "ग्राहक"], ["Worker", "वर्कर", "काम करने वाला"], ["Report", "रिपोर्ट", "हिसाब, जानकारी"], ["Target", "टारगेट", "लक्ष्य"], ["Income", "इनकम", "कमाई"], ["Meeting", "मीटिंग", "बैठक, मिलना"], ["Today", "टुडे", "आज"],
    ["Tomorrow", "टुमॉरो", "आने वाला कल"], ["Morning", "मॉर्निंग", "सुबह"], ["Evening", "ईवनिंग", "शाम"], ["Work", "वर्क", "काम"], ["Done", "डन", "हो गया"], ["Pending", "पेंडिंग", "बाकी"], ["Call", "कॉल", "फ़ोन करना"], ["Message", "मैसेज", "संदेश"], ["Channel", "चैनल", "चैनल, अपना पेज"], ["Price", "प्राइस", "दाम"]];
  const EN2 = [["आज का work done है", "Today's work is done.", "टुडेज़ वर्क इज़ डन"], ["मुझे report भेजो", "Send me the report.", "सेंड मी द रिपोर्ट"], ["payment कब आएगा?", "When will the payment come?", "वेन विल द पेमेंट कम"], ["customer को call करो", "Call the customer.", "कॉल द कस्टमर"], ["video upload करो", "Upload the video.", "अपलोड द वीडियो"],
    ["मैं market जा रहा हूँ", "I am going to the market.", "आई ऐम गोइंग टू द मार्केट"], ["कल meeting है", "There is a meeting tomorrow.", "देयर इज़ अ मीटिंग टुमॉरो"], ["app update करो", "Update the app.", "अपडेट द ऐप"], ["worker duty पर है", "The worker is on duty.", "द वर्कर इज़ ऑन ड्यूटी"], ["मुझे screenshot भेजो", "Please send me a screenshot.", "प्लीज़ सेंड मी अ स्क्रीनशॉट"],
    ["आज का target पूरा हुआ", "Today's target is complete.", "टुडेज़ टारगेट इज़ कम्प्लीट"], ["कितना pending है?", "How much is pending?", "हाउ मच इज़ पेंडिंग"], ["मैं busy हूँ, बाद में call करो", "I am busy, call me later.", "आई ऐम बिज़ी, कॉल मी लेटर"], ["payment मिल गया, thank you", "I got the payment, thank you.", "आई गॉट द पेमेंट, थैंक यू"], ["आज मैं late हूँ", "I am late today.", "आई ऐम लेट टुडे"],
    ["यह link खोलो", "Open this link.", "ओपन दिस लिंक"], ["नया customer आया", "A new customer came.", "अ न्यू कस्टमर केम"], ["मुझे help चाहिए", "I need help.", "आई नीड हेल्प"], ["सब ठीक है", "Everything is fine.", "एवरीथिंग इज़ फ़ाइन"], ["price कितना है?", "What is the price?", "वॉट इज़ द प्राइस"]];
  const EN3 = [["Good morning, how are you?", "गुड मॉर्निंग, हाउ आर यू?", "सुप्रभात, आप कैसे हैं?"], ["I run my own business.", "आई रन माई ओन बिज़नेस", "मैं अपना काम चलाता हूँ।"], ["Please pay by tomorrow.", "प्लीज़ पे बाय टुमॉरो", "कृपया कल तक पैसे दे दीजिए।"], ["I will call you in the evening.", "आई विल कॉल यू इन द ईवनिंग", "मैं शाम को फ़ोन करूँगा।"], ["Can you send me the details?", "कैन यू सेंड मी द डिटेल्स?", "क्या आप जानकारी भेज सकते हैं?"],
    ["Your work is very good.", "योर वर्क इज़ वेरी गुड", "आपका काम बहुत अच्छा है।"], ["Let us meet tomorrow at ten.", "लेट अस मीट टुमॉरो ऐट टेन", "कल दस बजे मिलते हैं।"], ["How much does it cost?", "हाउ मच डज़ इट कॉस्ट?", "इसका कितना दाम है?"], ["I am driving, I will talk later.", "आई ऐम ड्राइविंग, आई विल टॉक लेटर", "मैं गाड़ी चला रहा हूँ, बाद में बात करूँगा।"], ["Please share this video.", "प्लीज़ शेयर दिस वीडियो", "कृपया यह वीडियो शेयर करें।"],
    ["Subscribe to my channel.", "सब्सक्राइब टू माई चैनल", "मेरे चैनल को सब्सक्राइब करें।"], ["I have received your message.", "आई हैव रिसीव्ड योर मैसेज", "आपका संदेश मिल गया।"], ["What time is the meeting?", "वॉट टाइम इज़ द मीटिंग?", "मीटिंग कितने बजे है?"], ["Thank you for your support.", "थैंक यू फ़ॉर योर सपोर्ट", "आपके साथ के लिए धन्यवाद।"], ["See you tomorrow.", "सी यू टुमॉरो", "कल मिलते हैं।"]];
  // पाठ: पहले 10 दिन रोज़ 3 शब्द → फिर 10 दिन रोज़ 2 आधे-आधे वाक्य → फिर रोज़ 2 पूरे अंग्रेज़ी वाक्य
  const enI = () => Math.max(0, +S("rz_en_i", "0") || 0);
  const enLevel = () => enI() < 10 ? 1 : enI() < 20 ? 2 : 3;
  function enToday(){
    const i = enI();
    if (i < 10) return EN1.slice(i * 3, i * 3 + 3).map(x => ({e: x[0], p: x[1], h: x[2]}));
    if (i < 20){ const j = (i - 10) * 2; return EN2.slice(j, j + 2).map(x => ({e: x[1], p: x[2], h: x[0]})); }
    const j = ((i - 20) * 2) % EN3.length; return EN3.slice(j, j + 2).map(x => ({e: x[0], p: x[1], h: x[2]}));
  }
  const RATES = {slow: 0.8, normal: 0.95, fast: 1.15};
  function slowSay(parts){
    try { if (A.setRate) A.setRate(0.7); } catch(e) {}
    say(parts.join("। "));
    let n = 0; const t = setInterval(() => { n++; let sp = false; try { sp = A.speaking && A.speaking(); } catch(e) {}
      if ((!sp && n > 4) || n > 240){ clearInterval(t); try { if (A.setRate) A.setRate(RATES[S("tts_rate", "normal")] || 0.95); } catch(e) {} } }, 500);
  }
  function enLesson(){
    const w = enToday(), lv = enLevel();
    const d = msg("📚 आज का अंग्रेज़ी पाठ (लेवल " + lv + ", दिन " + (enI() + 1) + ")\n\n" + w.map((x, k) => (k + 1) + ". " + x.e + "\n   बोलें: " + x.p + "\n   मतलब: " + x.h).join("\n\n")
      + "\n\n✍️ अभ्यास: हर एक को 3 बार ज़ोर से बोलें। आज किसी से बात में एक बार इस्तेमाल करें।");
    slowSay(["आज का अंग्रेज़ी पाठ"].concat(w.map(x => x.h + "। अंग्रेज़ी में: " + x.e + "। फिर से: " + x.e)));
    if (d){ const act = document.createElement("div"); act.className = "act";
      const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
      mk("🔁 धीरे फिर सुनाओ", () => slowSay(w.map(x => x.e + "। " + x.e + "। मतलब: " + x.h)));
      mk("✅ याद हो गया", () => { act.remove(); W("rz_en_i", String(enI() + 1)); W("rz_en_d", day()); msg("👍 शाबाश बॉस! अगला पाठ कल — या अभी बोलें: अगला अंग्रेज़ी पाठ"); });
      d.appendChild(act); }
  }

  // ================= 💡 शब्दों का मतलब + क्या बदला =================
  const GL = {"apk": "ऐप की इंस्टॉल वाली फ़ाइल — इसी से फ़ोन में ऐप लगता है", "अपडेट": "ऐप का नया रूप — कमियाँ ठीक, नई सुविधा", "update": "ऐप का नया रूप — कमियाँ ठीक, नई सुविधा", "बिल्ड": "कोड से ऐप की फ़ाइल (APK) बनाना", "build": "कोड से ऐप की फ़ाइल (APK) बनाना",
    "github": "इंटरनेट पर आपके ऐप के कोड की अलमारी — हर बदलाव वहाँ सुरक्षित रहता है", "गिटहब": "इंटरनेट पर आपके ऐप के कोड की अलमारी", "कोड": "ऐप के अंदर लिखे निर्देश — ऐप इन्हीं से चलता है", "code": "ऐप के अंदर लिखे निर्देश", "सर्वर": "इंटरनेट पर हमेशा चालू रहने वाला कंप्यूटर",
    "api": "दो ऐप/साइट के बीच बात करने का रास्ता", "एपीआई": "दो ऐप/साइट के बीच बात करने का रास्ता", "बॉट": "अपने-आप जवाब देने वाला Telegram खाता", "bot": "अपने-आप जवाब देने वाला Telegram खाता", "टोकन": "चाबी — किसी ऐप/बॉट को चलाने का गुप्त नंबर, किसी को न दें", "token": "चाबी — गुप्त नंबर, किसी को न दें",
    "firebase": "Google का मुफ़्त डिब्बा जहाँ वर्कर/ग्राहक का डेटा रहता है", "फायरबेस": "Google का मुफ़्त डिब्बा जहाँ डेटा रहता है", "कैश": "फ़ोन में रखी पुरानी कॉपी ताकि ऐप जल्दी खुले", "cache": "फ़ोन में रखी पुरानी कॉपी", "वर्ज़न": "ऐप का नंबर — बड़ा नंबर = नया", "version": "ऐप का नंबर — बड़ा नंबर = नया",
    "बग": "ऐप की गड़बड़ी/कमी", "bug": "ऐप की गड़बड़ी/कमी", "फ़ीचर": "ऐप की कोई सुविधा", "feature": "ऐप की कोई सुविधा", "डेटा": "जानकारी (नाम, नंबर, हिसाब) — या नेट का MB/GB", "data": "जानकारी — या नेट का MB/GB", "लॉगिन": "अपने खाते में अंदर जाना", "login": "अपने खाते में अंदर जाना",
    "otp": "एक बार का गुप्त नंबर — किसी को न बताएँ", "कनेक्टर": "30% Partner को किसी दूसरे ऐप से जोड़ने वाला पुल", "connector": "दूसरे ऐप से जोड़ने वाला पुल", "gemini": "Google का मुफ़्त AI — 30% Partner इसी से सोचता है", "जेमिनी": "Google का मुफ़्त AI", "ai": "सोचने-समझने वाला कंप्यूटर दिमाग",
    "प्रॉम्प्ट": "AI को दिया गया हुक्म/सवाल", "prompt": "AI को दिया गया हुक्म", "परमिशन": "इजाज़त — फ़ोन किसी ऐप को कोई काम करने देता है", "permission": "इजाज़त", "लिंक": "किसी पेज का पता — दबाते ही खुलता है", "link": "किसी पेज का पता", "webhook": "किसी बॉट का अपने-आप वाला रास्ता",
    "मोनेटाइज़ेशन": "चैनल से पैसा मिलना शुरू होना", "monetization": "चैनल से पैसा मिलना शुरू होना", "rpm": "1000 व्यू पर आपको मिलने वाला पैसा", "सब्सक्राइबर": "चैनल से जुड़े लोग", "एफ़िलिएट": "किसी और का सामान बिकवाकर कमीशन", "affiliate": "सामान बिकवाकर कमीशन", "vcf": "कॉन्टैक्ट (नाम-नंबर) की फ़ाइल"};
  const glossOf = w => { const k = String(w || "").toLowerCase().replace(/[?।.!"']/g, "").trim(); return GL[k] || GL[k.replace(/ों$|ें$|s$/, "")] || ""; };
  const CHANGES = [
    "🗓️ नया बटन \"रोज़ाना\" — पूरा दिन एक पेज पर",
    "🔁 बाकी काम की याद बार-बार (हर 2 घंटे, सुबह 8 से रात 9) — जब तक \"हो गया\" न बोलें",
    "📞 स्क्रीनशॉट से फॉलो-अप याद · 💳 पेमेंट का हिसाब · 🎯 रोज़ का लक्ष्य",
    "🆕 नए ग्राहक/वर्कर एक जगह + 📒 सबको फ़ोन के कॉन्टैक्ट में सेव करने की फ़ाइल",
    "📨 सुबह 8 और शाम 7:45 की रिपोर्ट आपके Telegram पर",
    "🗓️ 10 घंटे का टाइम-टेबल (4 घंटे AI + 6 घंटे मार्केट) — हर हिस्से पर याद",
    "📚 अंग्रेज़ी धीरे-धीरे (3 लेवल) + 💡 कोई भी शब्द पूछें: \"API का मतलब\"",
    "📣 Telegram चैनल के नाम · 🔗 मेरे दो लिंक (कॉपी बटन) · ✍️ \"कमी: …\" · 🧭 आगे के पैकेज और काम",
    "🎨 ऐप का रंग हर दिन उस दिन के ग्रह के हिसाब से · 🎵 काम के समय धीमी धुन (कानों के लिए सुरक्षित)"
  ];
  function showChanges(){ const d = msg("🆕 इस अपडेट में क्या बदला:\n\n" + CHANGES.map((x, i) => (i + 1) + ". " + x).join("\n") + "\n\nखोलने के लिए ऊपर 🗓️ रोज़ाना दबाएँ, या बोलें: आज का काम");
    if (d){ const act = document.createElement("div"); act.className = "act"; const b = document.createElement("button"); b.textContent = "🗓️ रोज़ाना खोलो"; b.onclick = () => show("today"); act.appendChild(b);
      const s = document.createElement("button"); s.textContent = "🔊 सुनाओ"; s.onclick = () => say("इस अपडेट में क्या बदला। " + CHANGES.join("। ")); act.appendChild(s); d.appendChild(act); } }
  setTimeout(() => { if (S("rz_ver_seen", "") !== VER){ W("rz_ver_seen", VER); showChanges(); } }, 4500);

  // ================= 📣 चैनल नाम · 🧭 आगे का प्लान · 🔗 लिंक =================
  const CHN = () => J("rz_chn", []), saveCHN = v => PJ("rz_chn", v.slice(0, 50));
  const CH_STEPS = ["Telegram खोलें → ऊपर ✏️ (पेंसिल) दबाएँ → New Channel", "चैनल का नाम चिपकाएँ (यहाँ 📋 से कॉपी करें), फ़ोटो लगाएँ → आगे (→)", "Public चुनें, छोटा लिंक लिखें (जैसे dip_comedy) → आगे", "चैनल खुलने पर ऊपर नाम दबाएँ → Administrators → Add Admin → अपना बॉट खोजकर जोड़ें", "यहाँ \"✅ बन गया\" दबाएँ — फिर 🤖 बॉट मैनेजर में चैनल का @लिंक जोड़ें"];
  const PKG_DEF = [
    {n: "Canva Pro (डिज़ाइन, थंबनेल)", p: "करीब ₹500 महीना", w: "जब चैनल से कमाई शुरू हो"},
    {n: "मार्केटिंग टूल", p: "₹400–500 पैकेज", w: "जब महीने की कमाई इसके 5 गुना से ज़्यादा हो"},
    {n: "बिज़नेस का आसान/शुभ नंबर (Jio Choice Number)", p: "एक बार का पैसा (MyJio में देखें)", w: "जब नए ग्राहक ज़्यादा आने लगें"}];
  const WORK_DEF = [
    {n: "15 की जगह 2-3 चैनल पर पूरा ध्यान (1 गाड़ी वाला, 1 कॉमेडी)", w: "पहला महीना"},
    {n: "3 लोकल दुकानों को रील बनाने की सर्विस ऑफ़र करना", w: "पहला महीना"},
    {n: "Facebook मोनेटाइज़ेशन का फ़ॉर्म भरना (Professional Dashboard › Monetization)", w: "दूसरा महीना"},
    {n: "यूट्यूब शुरुआती मोनेटाइज़ेशन के लिए अप्लाई (500 सब्सक्राइबर होने पर)", w: "तीसरा महीना"},
    {n: "अंग्रेज़ी लेवल 2 और 3", w: "1 महीने बाद"}];
  const PKG = () => J("rz_pkg", PKG_DEF), WORK = () => J("rz_work", WORK_DEF);
  const LINKS = [["👷 वर्कर पेज (MASTER CONNECTOR)", "https://thakurdip881-cloud.github.io/master-connector/"], ["🧳 कस्टमर पेज (DIP Tour & Travels)", "https://thakurdip881-cloud.github.io/master-connector/tour/"]];
  const WORKER_LIST = "वर्कर को देना है:\n1. वर्कर पेज का लिंक: " + LINKS[0][1] + "\n2. उसकी शिफ्ट का समय (बॉट में: शिफ्ट <नाम> <समय>)\n3. रोज़ का काम (बॉट में: ड्यूटी काम <नाम>: …)\n4. Telegram बॉट में एक बार Start दबाना\n5. उसका 8 अंक वाला ID (ग्राहक लिंक में जाता है)\n\nग्राहक को देना है:\n1. कस्टमर पेज का लिंक: " + LINKS[1][1] + "\n2. जिस वर्कर ने ग्राहक लाया, उसका ID";

  // ================= 📋 आज का काम (2 घंटे वाली लिस्ट) =================
  function todayList(speak){
    const o = ordered(), dt = dueToday(), f = followToday(), b = nowBlock();
    const lines = ["🗓️ आज का काम — " + today().d + " (" + today().c + " रंग)"];
    if (b) lines.push("⏰ अभी का समय: " + b[0] + "–" + b[1] + " · " + b[2]);
    let n = 0; const P = t => lines.push((++n) + ". " + t);
    o.filter(x => x.k === "kaam").slice(0, 3).forEach(x => P("🔁 " + x.t));
    if (f.length) P("📞 बात करनी है: " + f.map(x => x.who || x.t).slice(0, 5).join(", "));
    if (dt.length) P("💳 आज आने वाले पेमेंट: " + dt.map(x => (x.who || "?") + " " + rs(x.amt)).join(", "));
    if (late().length) P("⚠️ देर वाले पेमेंट: " + late().length + " — याद दिलाएँ");
    P("📰 आज का कंटेंट पढ़ें + 1 वीडियो/पोस्ट बनाएँ");
    P("📚 अंग्रेज़ी पाठ (5 मिनट)");
    P("🆕 नए ग्राहक/वर्कर देखें (10 मिनट)");
    const tg = target(); if (tg){ const inc = incomeOf(day()); P("🎯 आज का लक्ष्य " + rs(tg) + " — अभी तक " + rs(inc)); }
    const d = msg(lines.join("\n"));
    if (d){ const act = document.createElement("div"); act.className = "act";
      const mk = (l, f2) => { const bb = document.createElement("button"); bb.textContent = l; bb.onclick = f2; act.appendChild(bb); };
      mk("📰 कंटेंट", () => { try { DipKhabar.showLast(false); } catch(e) { tst("📰 कंटेंट वाला बटन ऊपर दबाएँ"); } });
      mk("📚 पाठ", enLesson); mk("🆕 नए लोग", () => show("new")); mk("🗓️ रोज़ाना", () => show("today"));
      d.appendChild(act); }
    if (speak) say(lines.join("। "));
  }

  // ================= 🗓️ पेज =================
  let box = null, tab = "today";
  const TABS = [["today", "📋 आज"], ["kaam", "🔁 बाकी काम"], ["pay", "💳 पेमेंट"], ["new", "🆕 नए लोग"], ["tt", "🗓️ टाइम-टेबल"], ["learn", "📚 सीखो"], ["chn", "📣 चैनल नाम"], ["links", "🔗 मेरे लिंक"], ["plan", "🧭 आगे का प्लान"], ["dhun", "🎵 धुन"], ["set", "⚙️ रिपोर्ट/रंग"]];
  function show(t){ if (!box){ box = document.createElement("div"); box.id = "rzBox"; document.body.appendChild(box); }
    if (t) tab = t; box.style.display = "block"; draw(); box.scrollTop = 0; }
  const hide = () => { if (box) box.style.display = "none"; };
  const row = (txt, btns) => '<div class="rr"><span>' + txt + '</span>' + (btns || "") + '</div>';
  const bt = (cls, data, l) => '<button class="ib ' + cls + '" data-i="' + esc(data) + '">' + l + '</button>';
  function draw(){
    const x = today();
    let h = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="flex:1;font-size:20px">🗓️ रोज़ाना</b><button class="ib" id="rzX">↩ वापस</button></div>'
      + '<div class="mut" style="margin-bottom:8px">आज ' + x.d + ' · ' + x.g + ' · रंग: <b style="color:' + x.acc + '">' + x.c + '</b></div>'
      + '<div class="tabs">' + TABS.map(t => '<button data-t="' + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + '</button>').join("") + '</div>';
    h += '<div id="rzBody">' + body() + '</div>';
    box.innerHTML = h;
    $r("rzX").onclick = hide;
    box.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    wire();
  }
  function body(){
    if (tab === "today"){
      const o = ordered(), b = nowBlock(), tg = target(), inc = incomeOf(day());
      return '<div class="rc"><b>⏰ अभी</b><div style="margin-top:6px">' + (b ? b[0] + "–" + b[1] + " · " + esc(b[2]) + " (" + KIND[b[3]] + ")" : "अभी टाइम-टेबल का कोई काम नहीं") + '</div></div>'
        + '<div class="rc"><b>🔁 बाकी (' + o.length + ')</b>' + (o.length ? o.slice(0, 6).map((y, i) => row((i + 1) + ". " + esc(label(y)), bt("rzDone", y.id, "✅"))).join("") : '<div class="mut">कुछ बाकी नहीं 👍</div>') + '</div>'
        + '<div class="rc"><b>🎯 आज का लक्ष्य</b><div style="margin-top:6px">' + (tg ? rs(inc) + " / " + rs(tg) + (inc >= tg ? " ✅ पूरा" : " — " + rs(tg - inc) + " कम") : 'अभी लक्ष्य नहीं — 💳 पेमेंट में लिखें') + '</div></div>'
        + '<button class="go" id="rzToday">📋 आज के काम की लिस्ट (बोलकर भी)</button><button class="go" id="rzRep" style="background:var(--card);color:var(--txt);border:1px solid var(--line)">📨 अभी रिपोर्ट भेजो</button>'
        + '<div class="mut" style="margin-top:10px">बोलकर: "आज का काम" · "बाकी काम: …" · "1 हो गया" · "फॉलो-अप: राजू कल" · "पेमेंट: राजू 500 कल" · "कमी: …" · "API का मतलब" · "क्या बदला"</div>';
    }
    if (tab === "kaam"){
      const v = L().filter(y => !y.done && (y.k === "kaam" || y.k === "follow")), km = L().filter(y => y.k === "kami" && !y.done), dn = L().filter(y => y.done).slice(-5).reverse();
      return '<div class="rc"><b>🔁 बाकी काम + 📞 फॉलो-अप (' + v.length + ')</b>' + v.map(y => row(esc(label(y)) + (y.due ? '<br><small class="mut">⏰ ' + when2(y.due) + '</small>' : ""), bt("rzDone", y.id, "✅") + bt("rzDel del", y.id, "🗑️"))).join("")
        + '<input id="rzKt" placeholder="नया काम (जैसे: बैंक जाना)"><button class="go" id="rzKadd">➕ बाकी काम जोड़ो</button></div>'
        + '<div class="rc"><b>📞 फॉलो-अप (किसी से बात करनी है)</b><input id="rzFw" placeholder="किससे — नाम या नंबर"><input id="rzFn" placeholder="क्या बात (जैसे: पेमेंट, नया ऑर्डर)">'
        + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + [["1 घंटे बाद", "1 घंटे"], ["आज शाम 7", "शाम"], ["कल सुबह 10", "कल"], ["2 दिन बाद", "2 दिन"]].map(w => '<button class="ib rzFwhen" data-w="' + w[1] + '">' + w[0] + '</button>').join("") + '</div></div>'
        + '<div class="rc"><b>✍️ ऐप की कमियाँ (अगले अपडेट में ठीक होंगी)</b>' + (km.length ? km.map(y => row(esc(y.t), bt("rzDel del", y.id, "🗑️"))).join("") : '<div class="mut">बोलें: कमी: …</div>')
        + (km.length ? '<button class="go" id="rzKamiCopy" style="background:var(--card);color:var(--txt);border:1px solid var(--line)">📋 सारी कमियाँ कॉपी (Claude को भेजने के लिए)</button>' : "") + '</div>'
        + '<div class="rc"><b>⏰ याद कितनी देर में दोबारा</b><select id="rzEvery">' + [1, 2, 3, 4, 6].map(n => '<option value="' + n + '"' + (n === every() ? " selected" : "") + '>हर ' + n + ' घंटे</option>').join("") + '</select>'
        + '<label style="display:flex;gap:8px;margin-top:8px;align-items:center"><input type="checkbox" id="rzRem" style="width:auto;margin:0"' + (S("rz_remind", "1") === "1" ? " checked" : "") + '> बाकी काम की याद चालू (सुबह 8 – रात 9)</label></div>'
        + (dn.length ? '<div class="rc"><b>✅ हाल में पूरे हुए</b>' + dn.map(y => row('<s class="mut">' + esc(label(y)) + '</s>')).join("") + '</div>' : "");
    }
    if (tab === "pay"){
      const v = L().filter(y => y.k === "pay" && !y.done).sort((a, b) => (a.due || 0) - (b.due || 0)), got = L().filter(y => y.k === "pay" && y.done).slice(-5).reverse();
      return '<div class="rc"><b>🎯 रोज़ का लक्ष्य (कमाई)</b><input id="rzTg" type="number" inputmode="numeric" placeholder="जैसे 2000" value="' + (target() || "") + '"><button class="go" id="rzTgS">💾 लक्ष्य सेव</button>'
        + '<div class="mut" style="margin-top:6px">आज की कमाई (💰 कमाई मैनेजर से): ' + rs(incomeOf(day())) + '</div></div>'
        + '<div class="rc"><b>💳 आने वाले पेमेंट (' + v.length + ')</b>' + v.map(y => row(esc(y.who || "?") + " — <b>" + rs(y.amt) + "</b>" + (y.due ? '<br><small class="' + (y.due < Date.now() ? "" : "mut") + '" style="' + (y.due < Date.now() ? "color:#fbbf24" : "") + '">' + (y.due < Date.now() ? "⚠️ देर: " : "⏰ ") + when2(y.due) + '</small>' : "") + (y.t ? '<br><small class="mut">' + esc(y.t) + '</small>' : ""),
          bt("rzDone", y.id, "✅ आ गया") + bt("rzAsk", y.id, "📸 माँगो") + bt("rzDel del", y.id, "🗑️"))).join("")
        + '<input id="rzPw" placeholder="किससे (नाम/ऐप)"><input id="rzPa" type="number" inputmode="numeric" placeholder="कितना ₹"><input id="rzPn" placeholder="किस काम का / कहाँ से (ऐप का नाम)">'
        + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + [["आज", "आज"], ["कल", "कल"], ["परसों", "परसों"], ["7 दिन में", "7 दिन"]].map(w => '<button class="ib rzPwhen" data-w="' + w[1] + '">' + w[0] + '</button>').join("") + '</div>'
        + '<div class="mut" style="margin-top:6px">✅ आ गया दबाते ही रकम 💰 कमाई मैनेजर में भी जुड़ जाएगी। 📸 माँगो = स्क्रीनशॉट माँगने का मैसेज तैयार (भेजेंगे आप)।</div></div>'
        + (got.length ? '<div class="rc"><b>✅ हाल में आए</b>' + got.map(y => row('<span class="mut">' + esc(y.who) + " " + rs(y.amt) + '</span>')).join("") + '</div>' : "");
    }
    if (tab === "new") return '<div class="rc"><b>🆕 नए ग्राहक और वर्कर</b><div class="mut" style="margin-top:4px">आख़िरी बार देखा: ' + (S("rz_seen", "") ? when2(+S("rz_seen", "0")) : "कभी नहीं (पिछले 7 दिन दिखेंगे)") + '</div>'
        + '<div id="rzNew" class="mut" style="margin-top:8px">ला रहा हूँ…</div></div>'
        + '<div class="rc mut">कहाँ से आते हैं: वर्कर पेज और कस्टमर पेज के फ़ॉर्म, Telegram बॉट पर Start दबाने वाले। WhatsApp वाले: उनका स्क्रीनशॉट 30% Partner में Share करें → "⏰ इस बंदे की याद" दबाएँ।</div>';
    if (tab === "tt"){
      const b = nowBlock(), on = S("rz_tt_on", "0") === "1";
      return '<div class="rc"><b>🗓️ रोज़ 10 घंटे: 4 घंटे AI + 6 घंटे मार्केट</b>' + TT().map(t => row('<b>' + t[0] + "–" + t[1] + '</b> ' + esc(t[2]) + ' <small class="mut">' + KIND[t[3]] + '</small>' + (b && b[0] === t[0] ? ' 👈 अभी' : ""))).join("") + '</div>'
        + '<button class="go" id="rzTT">' + (on ? "🔕 टाइम-टेबल की याद बंद करो" : "⏰ टाइम-टेबल की याद चालू करो") + '</button>'
        + '<div class="mut" style="margin-top:8px">चालू करने पर हर हिस्सा शुरू होते ही फ़ोन याद दिलाएगा (आराम वाले समय नहीं)। बोलकर: "टाइम-टेबल चालू" / "टाइम-टेबल बंद"।</div>';
    }
    if (tab === "learn"){
      const w = enToday(), on = S("rz_en_on", "1") === "1";
      return '<div class="rc"><b>📚 अंग्रेज़ी — लेवल ' + enLevel() + ' (दिन ' + (enI() + 1) + ')</b><div class="mut" style="margin:4px 0 6px">लेवल 1: रोज़ 3 शब्द · लेवल 2: आधे हिंदी-आधे अंग्रेज़ी वाक्य · लेवल 3: पूरे अंग्रेज़ी वाक्य</div>'
        + w.map(y => row('<b>' + esc(y.e) + '</b><br><small>बोलें: ' + esc(y.p) + ' · मतलब: ' + esc(y.h) + '</small>')).join("") + '<button class="go" id="rzEn">🔊 आज का पाठ धीरे सुनाओ</button></div>'
        + '<label class="rc" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="rzEnOn" style="width:auto;margin:0"' + (on ? " checked" : "") + '> हर जवाब के नीचे एक अंग्रेज़ी शब्द/वाक्य (लेवल के हिसाब से)</label>'
        + '<div class="rc"><b>💡 किसी शब्द का मतलब</b><input id="rzGl" placeholder="जैसे: API, बिल्ड, टोकन"><button class="go" id="rzGlB">🔎 मतलब बताओ</button><div id="rzGlR" style="margin-top:8px"></div></div>'
        + '<button class="go" id="rzCh" style="background:var(--card);color:var(--txt);border:1px solid var(--line)">🆕 इस अपडेट में क्या बदला</button>';
    }
    if (tab === "chn"){
      const v = CHN();
      return '<div class="rc"><b>📣 Telegram चैनल के नाम (' + v.length + ')</b>' + (v.length ? v.map((y, i) => row(esc(y.n) + ' <small class="mut">' + esc(y.s) + '</small>' + (y.d ? " ✅" : ""), bt("rzChC", i, "📋") + (y.d ? "" : bt("rzChD", i, "✅ बन गया")) + bt("rzChX del", i, "🗑️"))).join("") : '<div class="mut">अभी कोई नाम नहीं</div>')
        + '<input id="rzChN" placeholder="चैनल का नाम (जैसे: DIP कॉमेडी)"><select id="rzChS"><option>👤 निजी</option><option>🏢 कंपनी</option></select><button class="go" id="rzChA">➕ नाम जोड़ो</button></div>'
        + '<div class="rc"><b>🪜 चैनल बनाने के कदम</b>' + CH_STEPS.map((s, i) => row((i + 1) + ". " + esc(s))).join("") + '<button class="go" id="rzBots" style="background:var(--card);color:var(--txt);border:1px solid var(--line)">🤖 बॉट मैनेजर खोलो</button></div>';
    }
    if (tab === "links") return LINKS.map((l, i) => '<div class="rc"><b>' + l[0] + '</b><div class="lk">' + l[1] + '</div><div style="display:flex;gap:6px"><button class="ib rzLc" data-i="' + i + '" style="flex:1">📋 कॉपी</button><button class="ib rzLs" data-i="' + i + '" style="flex:1">📤 भेजो</button><button class="ib rzLo" data-i="' + i + '" style="flex:1">🌐 खोलो</button></div></div>').join("")
        + '<div class="rc"><b>📝 किसे क्या देना है</b><div style="white-space:pre-wrap;margin-top:6px;font-size:15px">' + esc(WORKER_LIST) + '</div><button class="go" id="rzWl">📋 लिस्ट कॉपी</button></div>';
    if (tab === "plan"){
      const pk = PKG(), wk = WORK();
      return '<div class="rc"><b>🛒 आगे लेने वाले पैकेज (अभी नहीं — कमाई बढ़ने पर)</b>' + pk.map((y, i) => row(esc(y.n) + '<br><small class="mut">' + esc(y.p || "") + ' · कब: ' + esc(y.w || "") + '</small>', bt("rzPkX del", i, "🗑️"))).join("")
        + '<input id="rzPkN" placeholder="पैकेज/टूल का नाम"><input id="rzPkP" placeholder="दाम (जैसे ₹500 महीना)"><input id="rzPkW" placeholder="कब लेना है (जैसे: कमाई ₹10,000 होने पर)"><button class="go" id="rzPkA">➕ जोड़ो</button></div>'
        + '<div class="rc"><b>🧭 आगे के काम</b>' + wk.map((y, i) => row(esc(y.n) + '<br><small class="mut">कब: ' + esc(y.w || "") + '</small>', bt("rzWkX del", i, "🗑️"))).join("")
        + '<input id="rzWkN" placeholder="काम"><input id="rzWkW" placeholder="कब (जैसे: दूसरा महीना)"><button class="go" id="rzWkA">➕ जोड़ो</button></div>';
    }
    if (tab === "dhun") return '<div class="rc"><b>🎵 काम के समय धीमी धुन</b><div class="mut" style="margin:4px 0 8px">ईयरफ़ोन में बहुत धीमी। हर घंटे 5 मिनट आराम। पार्टनर बोले तो और धीमी। रात में और धीमी, 30 मिनट बाद बंद।</div>'
        + '<select id="rzDk">' + Object.keys(DH_KINDS).map(k => '<option value="' + k + '"' + (k === S("rz_dh_kind", "tanpura") ? " selected" : "") + '>' + DH_KINDS[k] + '</option>').join("") + '</select>'
        + '<select id="rzDv">' + [["0.6", "बहुत धीमी"], ["1", "धीमी"], ["1.4", "थोड़ी साफ़"]].map(v => '<option value="' + v[0] + '"' + (v[0] === S("rz_dh_vol", "1") ? " selected" : "") + '>आवाज़: ' + v[1] + '</option>').join("") + '</select>'
        + '<button class="go" id="rzDp">' + (DH.on ? "⏹️ धुन बंद" : "▶️ धुन चालू") + '</button>'
        + '<label style="display:flex;gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="rzDa" style="width:auto;margin:0"' + (S("rz_dh_auto", "0") === "1" ? " checked" : "") + '> AI वाले समय (टाइम-टेबल) में अपने-आप चले, मार्केट में बंद</label></div>';
    if (tab === "set") return '<div class="rc"><b>📨 Telegram रिपोर्ट (सुबह 8 और शाम 7:45)</b><div class="mut" style="margin:4px 0">' + (tgChat() ? "✅ आपके Telegram (@" + OWNER_TG + ") से जुड़ी है" : botTok() ? "बॉट की चाबी मिल गई — अब नीचे \"Telegram जोड़ें\" दबाएँ" : "पहले 💰 कमाई → ⚙️ या 🤖 बॉट मैनेजर में अपने बॉट की चाबी डालें") + '</div>'
        + '<button class="go" id="rzTgF">🔗 Telegram जोड़ें / जाँचें</button>'
        + '<label style="display:flex;gap:8px;margin-top:10px;align-items:center"><input type="checkbox" id="rzRepOn" style="width:auto;margin:0"' + (S("rz_rep_on", "0") === "1" ? " checked" : "") + '> रोज़ अपने-आप रिपोर्ट भेजो</label>'
        + '<div class="mut" style="margin-top:6px">ऐप उस समय पीछे चल रहा हो तो तुरंत, नहीं तो ऐप खुलते ही भेजेगा।</div></div>'
        + '<div class="rc"><b>🎨 ऐप का रंग</b><label style="display:flex;gap:8px;margin-top:8px;align-items:center"><input type="checkbox" id="rzCol" style="width:auto;margin:0"' + (S("rz_color", "1") === "1" ? " checked" : "") + '> हर दिन उस दिन के ग्रह का रंग</label>'
        + DAYS.map(y => row(y.d + ' · ' + y.g, '<span style="display:inline-block;width:56px;height:22px;border-radius:6px;background:' + y.acc + '"></span>')).join("") + '</div>';
    return "";
  }
  function wire(){
    const on = (id, f) => { const e = $r(id); if (e) e.onclick = f; };
    const all = (cls, f) => box.querySelectorAll("." + cls).forEach(b => b.onclick = () => f(b.dataset.i, b));
    const val = id => (($r(id) || {}).value || "").trim();
    all("rzDone", i => { doneIt(+i); draw(); });
    all("rzDel", i => { delIt(+i); draw(); tst("🗑️ हटाया"); });
    on("rzToday", () => { hide(); todayList(true); });
    on("rzRep", () => { hide(); sendReport(new Date().getHours() < 14 ? "am" : "pm", true); });
    on("rzKadd", () => { const t = val("rzKt"); if (!t) return tst("काम लिखें"); add1({k: "kaam", t}); tst("✅ जुड़ गया — हर " + every() + " घंटे याद आएगी"); draw(); });
    box.querySelectorAll(".rzFwhen").forEach(b => b.onclick = () => { const w = val("rzFw"); if (!w) return tst("किससे बात करनी है — लिखें"); const due = whenOf(b.dataset.w); add1({k: "follow", who: w, t: val("rzFn"), due}); tst("📞 याद लगी: " + when2(due)); draw(); });
    on("rzKamiCopy", () => { const t = L().filter(y => y.k === "kami" && !y.done).map((y, i) => (i + 1) + ". " + y.t).join("\n"); try { A.setClip("[30% Partner] कमियाँ:\n" + t); } catch(e) {} tst("📋 कॉपी हो गया"); });
    const ev = $r("rzEvery"); if (ev) ev.onchange = () => { W("rz_every", ev.value); armCombo(); tst("⏰ हर " + ev.value + " घंटे"); };
    const rm = $r("rzRem"); if (rm) rm.onchange = () => { W("rz_remind", rm.checked ? "1" : "0"); armCombo(); tst(rm.checked ? "🔔 याद चालू" : "🔕 याद बंद"); };
    on("rzTgS", () => { const v = Math.round(+val("rzTg") || 0); W("rz_target", String(v)); tst(v ? "🎯 लक्ष्य: " + rs(v) : "लक्ष्य हटाया"); draw(); });
    box.querySelectorAll(".rzPwhen").forEach(b => b.onclick = () => { const w = val("rzPw"), a = +val("rzPa"); if (!w || !(a > 0)) return tst("नाम और रकम लिखें");
      const due = b.dataset.w === "आज" ? new Date().setHours(Math.max(new Date().getHours() + 1, 18), 0, 0, 0) : whenOf(b.dataset.w); add1({k: "pay", who: w, amt: a, t: val("rzPn"), due}); tst("💳 जुड़ गया: " + w + " " + rs(a)); draw(); });
    all("rzAsk", i => { const y = L().find(z => z.id === +i); if (!y) return; const t = "नमस्ते " + (y.who || "") + " जी, " + rs(y.amt) + " का पेमेंट " + (y.due && y.due < Date.now() ? "बाकी है" : "आज आना है") + "। भेज दें तो उसका स्क्रीनशॉट भी भेज दीजिए। धन्यवाद 🙏";
      const p = phoneOf(y.who); try { if (p && A.openWa) A.openWa("https://wa.me/91" + p + "?text=" + encodeURIComponent(t)); else A.share(t); } catch(e) { try { A.share(t); } catch(e2) {} } });
    on("rzTT", () => { const v = S("rz_tt_on", "0") !== "1"; ttArm(v); tst(v ? "⏰ टाइम-टेबल की याद चालू" : "🔕 टाइम-टेबल की याद बंद"); draw(); });
    on("rzEn", () => { hide(); enLesson(); });
    const eo = $r("rzEnOn"); if (eo) eo.onchange = () => W("rz_en_on", eo.checked ? "1" : "0");
    on("rzGlB", () => { const w = val("rzGl"), r = $r("rzGlR"); if (!w || !r) return; const g = glossOf(w);
      if (g) r.innerHTML = "💡 <b>" + esc(w) + "</b> = " + esc(g); else { r.textContent = "AI से पूछ रहा हूँ…"; hide(); try { send(w + " का मतलब बहुत आसान हिंदी में 2-3 लाइन में बताओ, एक छोटे उदाहरण के साथ"); } catch(e) {} } });
    on("rzCh", () => { hide(); showChanges(); });
    all("rzChC", i => { const y = CHN()[+i]; if (y){ try { A.setClip(y.n); } catch(e) {} tst("📋 नाम कॉपी: " + y.n); } });
    all("rzChD", i => { const v = CHN(); if (v[+i]){ v[+i].d = true; saveCHN(v); draw(); tst("✅ बढ़िया! अब 🤖 बॉट मैनेजर में चैनल जोड़ें"); } });
    all("rzChX", i => { const v = CHN(); v.splice(+i, 1); saveCHN(v); draw(); });
    on("rzChA", () => { const n = val("rzChN"); if (!n) return tst("नाम लिखें"); const v = CHN(); v.push({n, s: val("rzChS") || "👤 निजी", d: false}); saveCHN(v); draw(); tst("✅ नाम जुड़ गया"); });
    on("rzBots", () => { hide(); try { DipBots.open(); } catch(e) { tst("🤖 बॉट मैनेजर ऊपर के बटन से खोलें"); } });
    all("rzLc", i => { try { A.setClip(LINKS[+i][1]); } catch(e) {} tst("📋 लिंक कॉपी हो गया"); });
    all("rzLs", i => { try { A.share(LINKS[+i][0].replace(/^\S+\s/, "") + ": " + LINKS[+i][1]); } catch(e) {} });
    all("rzLo", i => { try { A.openUrl(LINKS[+i][1]); } catch(e) {} });
    on("rzWl", () => { try { A.setClip(WORKER_LIST); } catch(e) {} tst("📋 लिस्ट कॉपी हो गई"); });
    all("rzPkX", i => { const v = PKG(); v.splice(+i, 1); PJ("rz_pkg", v); draw(); });
    on("rzPkA", () => { const n = val("rzPkN"); if (!n) return tst("नाम लिखें"); const v = PKG(); v.push({n, p: val("rzPkP"), w: val("rzPkW")}); PJ("rz_pkg", v); draw(); });
    all("rzWkX", i => { const v = WORK(); v.splice(+i, 1); PJ("rz_work", v); draw(); });
    on("rzWkA", () => { const n = val("rzWkN"); if (!n) return tst("काम लिखें"); const v = WORK(); v.push({n, w: val("rzWkW")}); PJ("rz_work", v); draw(); });
    const dk = $r("rzDk"); if (dk) dk.onchange = () => { W("rz_dh_kind", dk.value); if (DH.on) dhStart(dk.value, DH.auto); };
    const dv = $r("rzDv"); if (dv) dv.onchange = () => W("rz_dh_vol", dv.value);
    on("rzDp", () => { if (DH.on){ dhStop(); W("rz_dh_off_d", day()); } else { W("rz_dh_off_d", ""); dhStart(S("rz_dh_kind", "tanpura"), false); } draw(); });
    const da = $r("rzDa"); if (da) da.onchange = () => { W("rz_dh_auto", da.checked ? "1" : "0"); tst(da.checked ? "🎵 AI वाले समय अपने-आप" : "🎵 अपने-आप बंद"); };
    on("rzTgF", async () => { const b = $r("rzTgF"); if (b){ b.disabled = true; b.textContent = "जाँच रहा हूँ…"; }
      const r = await findChat(); if (r.ok){ tst("✅ Telegram जुड़ गया"); const ok = await sendReport(new Date().getHours() < 14 ? "am" : "pm", false); tst(ok ? "📨 पहली रिपोर्ट भेज दी" : "रिपोर्ट नहीं गई — नेट देखें"); }
      else { tst("⚠️ " + r.err); if (r.bot) try { A.openUrl("https://t.me/" + r.bot); } catch(e) {} }
      draw(); });
    const ro = $r("rzRepOn"); if (ro) ro.onchange = () => { W("rz_rep_on", ro.checked ? "1" : "0"); tst(ro.checked ? "📨 रोज़ रिपोर्ट चालू" : "📨 रोज़ रिपोर्ट बंद"); };
    const co = $r("rzCol"); if (co) co.onchange = () => { W("rz_color", co.checked ? "1" : "0"); paint(); draw(); };
    if (tab === "new") drawNew();
  }
  async function drawNew(){
    const el = $r("rzNew"); if (!el) return;
    const p = await newPeople(); if (!$r("rzNew")) return;
    const all = p.cust.map(x => ({fn: "ग्राहक - " + x.n + (x.ref ? " - " + x.ref : ""), p: x.p, s: "🧳 " + x.n + (x.p ? " · " + x.p : "") + (x.ref ? " · वर्कर " + x.ref : "")}))
      .concat(p.work.map(x => ({fn: "वर्कर - " + x.n, p: x.p, s: "👷 " + x.n + (x.p ? " · " + x.p : "") + (x.s ? " · " + x.s : "")})))
      .concat(p.tg.map(x => ({fn: "Telegram - " + x.n, p: "", s: "✈️ " + x.n + (x.u ? " · @" + x.u : "")})));
    let h = (p.err ? '<div style="color:#fbbf24;margin-bottom:6px">⚠️ ' + esc(p.err) + '</div>' : "")
      + '<div style="color:var(--txt)"><b>ग्राहक ' + p.cust.length + ' · वर्कर ' + p.work.length + (p.tg.length ? ' · Telegram ' + p.tg.length : "") + '</b></div>'
      + all.map((x, i) => '<div class="rr" style="color:var(--txt)"><span>' + esc(x.s) + '</span>' + (x.p ? '<button class="ib rzCall" data-i="' + i + '">📞</button><button class="ib rzFu" data-i="' + i + '">⏰</button>' : "") + '</div>').join("");
    if (all.length) h += '<button class="go" id="rzVcf">📒 सबको फ़ोन के कॉन्टैक्ट में सेव करने की फ़ाइल</button><button class="go" id="rzSeen" style="background:var(--card);color:var(--txt);border:1px solid var(--line)">✅ सब देख लिया</button>';
    el.innerHTML = h || "कोई नया नहीं";
    el.querySelectorAll(".rzCall").forEach(b => b.onclick = () => { try { A.openUrl("tel:" + all[+b.dataset.i].p); } catch(e) {} });
    el.querySelectorAll(".rzFu").forEach(b => b.onclick = () => { const x = all[+b.dataset.i]; const due = whenOf("1 घंटे"); add1({k: "follow", who: x.fn + " " + x.p, t: "नए हैं — बात करें", due}); tst("⏰ 1 घंटे बाद याद"); });
    const v = $r("rzVcf"); if (v) v.onclick = () => { const t = vcf(all); if (!t) return tst("किसी का नंबर नहीं मिला");
      let path = ""; try { path = A.saveText("naye-log-" + day() + ".vcf", "text/x-vcard", t); } catch(e) {}
      msg(path ? "📒 फ़ाइल बन गई: " + path + "\n\nअब Files ऐप में Download › 30-Partner खोलकर यह फ़ाइल दबाएँ — Contacts चुनें — सारे नंबर एक साथ सेव हो जाएँगे।" : "⚠️ फ़ाइल नहीं बन पाई"); hide(); };
    const sn = $r("rzSeen"); if (sn) sn.onclick = () => { W("rz_seen", String(Date.now())); tst("✅ अगली बार सिर्फ़ इसके बाद वाले नए लोग"); draw(); };
  }

  // ================= 📸 स्क्रीनशॉट रिपोर्ट के नीचे बटन =================
  if (typeof addAnswer === "function"){ const oa = addAnswer; window.addAnswer = function(text){
    const r = oa.apply(this, arguments);
    try { if (/यह रिपोर्ट प्रोजेक्ट में सेव है/.test(String(text || ""))){
      const d = msg("👇 इस स्क्रीनशॉट से:"); const act = document.createElement("div"); act.className = "act";
      const ph = phoneOf(text);
      const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
      mk("⏰ इस बंदे की याद", () => { show("kaam"); setTimeout(() => { const w = $r("rzFw"), n = $r("rzFn"); if (w && ph) w.value = ph; if (n) n.value = String(text).replace(/\s+/g, " ").slice(0, 70); if (w) w.focus(); }, 200); });
      mk("💳 पेमेंट लिखो", () => { show("pay"); setTimeout(() => { const w = $r("rzPw"); if (w && ph) w.value = ph; if (w) w.focus(); }, 200); });
      if (d) d.appendChild(act); } } catch(e) {}
    return r; }; }

  // ================= 🧠 AI जवाब: आसान शब्द + अंग्रेज़ी शब्द =================
  if (typeof sysText === "function"){ const os = sysText; window.sysText = function(){
    let x = os.apply(this, arguments);
    x += "\nSIMPLE WORDS: the Boss is not highly educated. Whenever you use any technical/coding/app word, add its meaning in very simple Hindi in brackets. When you did or explain any software work, say in 1-2 simple lines what changed for him (\"इससे ये बदला\").";
    if (S("rz_en_on", "1") === "1"){ const lv = enLevel();
      x += lv === 1 ? "\nENGLISH LEARNING (level 1): at the very end add ONE line: '🔤 आज का शब्द: <one simple English word from this topic> (<its pronunciation in Devanagari>) = <Hindi meaning>'."
        : lv === 2 ? "\nENGLISH LEARNING (level 2): naturally use 2-3 very common English words inside your Hindi sentences (write them in English letters with Hindi meaning in brackets once), and end with one line: '🔤 बोलकर देखें: <a short half-Hindi half-English sentence>'."
        : "\nENGLISH LEARNING (level 3): at the very end add one line: '🔤 English: <one short simple English sentence about this topic> — <its Hindi meaning>'."; }
    return x; }; }

  // ================= 🎙️ बोलकर / लिखकर =================
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim(); let m;
    if (/^\[/.test(s)) return o.apply(this, arguments);
    const U = () => { try { add("u", t); } catch(e) {} };
    if (/^(रोज़ाना|रोजाना|रोज़ाना\s*पेज|दिनचर्या)\s*(खोलो|दिखाओ)?\s*[।.]?$/.test(s)){ U(); show("today"); return true; }
    if (/^(आज\s*का\s*काम|आज\s*के\s*काम|आज\s*क्या\s*करना\s*है|2\s*घंटे\s*का\s*काम)\s*(बताओ|दिखाओ|सुनाओ)?\s*[।.?]?$/.test(s)){ U(); todayList(true); return true; }
    if ((m = s.match(/^(?:बाकी\s*काम|काम\s*जोड़ो|याद\s*दिलाते\s*रहो|याद\s*दिलाना\s*है)\s*[:：-]\s*(.{2,})$/))){ U(); add1({k: "kaam", t: m[1].trim()}); msg("🔁 जुड़ गया: " + m[1].trim() + "\nहर " + every() + " घंटे याद आएगी (सुबह 8 – रात 9), जब तक आप न बोलें: 1 हो गया"); return true; }
    if ((m = s.match(/^(\d{1,2})\s*(?:नंबर|नम्बर)?\s*(?:वाला|का)?\s*(?:काम)?\s*(?:हो\s*गया|पूरा\s*हुआ|पूरा|done|डन)\s*[।.!]?$/i))){ const o2 = ordered(), x = o2[+m[1] - 1]; U();
      if (!x){ msg("इस नंबर का कोई बाकी काम नहीं — बोलें: आज का काम"); return true; } doneIt(x.id, true); msg("✅ हो गया: " + label(x) + (o2.length > 1 ? "\nबाकी: " + (o2.length - 1) : "\nसब काम पूरे 👍")); return true; }
    if (/^(ये|यह)\s*(वाला)?\s*काम\s*(हो\s*गया|पूरा\s*हुआ)\s*[।.!]?$/.test(s)){ U(); const o2 = ordered(); if (o2.length === 1){ doneIt(o2[0].id, true); msg("✅ हो गया: " + label(o2[0])); } else { show("today"); } return true; }
    if ((m = s.match(/^(?:कमी|कमियाँ|ऐप\s*की\s*कमी)\s*[:：-]\s*(.{3,})$/))){ U(); add1({k: "kami", t: m[1].trim()}); msg("✍️ कमी लिख ली: " + m[1].trim() + "\nअगले अपडेट में ठीक होगी। सारी देखनी हों: 🗓️ रोज़ाना › 🔁 बाकी काम"); return true; }
    if ((m = s.match(/^(?:फॉलो[\s-]*अप|फ़ॉलो[\s-]*अप|follow[\s-]*up|बात\s*करनी\s*है)\s*[:：-]\s*(.{2,})$/i))){ U(); const due = whenOf(m[1]) || whenOf("2 घंटे"); const who = stripWhen(m[1]) || m[1];
      add1({k: "follow", who, t: "", due}); msg("📞 याद लगी: " + who + " — " + when2(due) + "\nउसके बाद भी, जब तक \"हो गया\" न बोलें, बाकी काम में याद आती रहेगी"); return true; }
    if ((m = s.match(/^(?:पेमेंट|पैसा\s*आना\s*है|payment)\s*[:：-]\s*(.{2,})$/i))){ U(); const a = (m[1].replace(/[,₹]/g, "").match(/\d{2,8}/) || [])[0];
      if (!a){ msg("रकम भी बोलें — जैसे: पेमेंट: राजू 500 कल"); return true; }
      const rest = m[1].replace(a, " ").replace(/रुपये|रुपए|₹|rs/gi, " "); const due = whenOf(rest) || new Date().setHours(Math.max(new Date().getHours() + 1, 18), 0, 0, 0);
      const who = stripWhen(rest) || "?"; add1({k: "pay", who, amt: +a, due}); msg("💳 लिख लिया: " + who + " से " + rs(a) + " — " + when2(due) + "\nआ जाए तो बोलें: पेमेंट आ गया " + who); return true; }
    if ((m = s.match(/^(?:पेमेंट|पैसा)\s*(?:आ\s*गया|मिल\s*गया)\s*[:：-]?\s*(.*)$/))){ U(); const q = m[1].trim(); const v = open().filter(x => x.k === "pay" && (!q || String(x.who).indexOf(q) >= 0 || q.indexOf(String(x.who)) >= 0));
      if (v.length === 1){ doneIt(v[0].id, true); msg("✅ " + v[0].who + " का " + rs(v[0].amt) + " आ गया — 💰 कमाई में जुड़ गया"); } else { show("pay"); } return true; }
    if (/^(पेमेंट|पैसे)\s*(की)?\s*(लिस्ट|हिसाब|बाकी)\s*(दिखाओ|बताओ)?\s*[।.]?$/.test(s)){ U(); show("pay"); return true; }
    if ((m = s.match(/^(?:रोज़|रोज|डेली)?\s*(?:का)?\s*(?:लक्ष्य|टारगेट|target)\s*[:：-]?\s*₹?\s*(\d{2,7})\s*(?:रुपये|रुपए)?\s*$/i))){ U(); W("rz_target", m[1]); msg("🎯 रोज़ का लक्ष्य: " + rs(m[1]) + " — शाम की रिपोर्ट में बताऊँगा कितना पूरा हुआ"); return true; }
    if (/^(नए\s*लोग|नए\s*ग्राहक|नए\s*वर्कर|नया\s*कौन\s*आया|कौन\s*नया\s*आया)\s*(दिखाओ|बताओ)?\s*[।.?]?$/.test(s)){ U(); show("new"); return true; }
    if (/^(रिपोर्ट\s*भेजो|आज\s*की\s*रिपोर्ट\s*भेजो|telegram\s*रिपोर्ट|टेलीग्राम\s*रिपोर्ट)\s*[।.]?$/i.test(s)){ U(); sendReport(new Date().getHours() < 14 ? "am" : "pm", true); return true; }
    if (/^(टाइम[\s-]*टेबल|टाइमटेबल|समय\s*सारणी)\s*(दिखाओ)?\s*[।.]?$/.test(s)){ U(); show("tt"); return true; }
    if ((m = s.match(/^(?:टाइम[\s-]*टेबल|टाइमटेबल)\s*(?:की\s*याद)?\s*(चालू|बंद)\s*(?:करो)?\s*[।.]?$/))){ U(); ttArm(m[1] === "चालू"); msg(m[1] === "चालू" ? "⏰ टाइम-टेबल की याद चालू — हर हिस्सा शुरू होते ही याद आएगी" : "🔕 टाइम-टेबल की याद बंद"); return true; }
    if (/^(अंग्रेज़ी|अंग्रेजी|इंग्लिश|english)\s*(का)?\s*(पाठ|क्लास|सिखाओ)\s*[।.]?$|^आज\s*का\s*(अंग्रेज़ी|अंग्रेजी|इंग्लिश)\s*(पाठ|शब्द)\s*[।.]?$/i.test(s)){ U(); enLesson(); return true; }
    if (/^अगला\s*(अंग्रेज़ी|अंग्रेजी|इंग्लिश)\s*पाठ\s*[।.]?$/.test(s)){ U(); W("rz_en_i", String(enI() + 1)); enLesson(); return true; }
    if ((m = s.match(/^(.{1,30}?)\s*(?:का|के)\s*मतलब\s*(?:क्या\s*है|बताओ)?\s*[?।.]?$/)) && glossOf(m[1])){ U(); msg("💡 " + m[1].trim() + " = " + glossOf(m[1])); say(m[1].trim() + " का मतलब: " + glossOf(m[1])); return true; }
    if (/^(क्या\s*बदला|इस\s*अपडेट\s*में\s*क्या\s*(बदला|नया\s*है)|नया\s*क्या\s*है)\s*[?।.]?$/.test(s)){ U(); showChanges(); return true; }
    if ((m = s.match(/^धुन\s*(चालू|बंद|बदलो)\s*(?:करो)?\s*[।.]?$/))){ U();
      if (m[1] === "बंद"){ dhStop(); W("rz_dh_off_d", day()); msg("🎵 धुन बंद"); }
      else if (m[1] === "बदलो"){ const k = Object.keys(DH_KINDS), i = (k.indexOf(S("rz_dh_kind", "tanpura")) + 1) % k.length; dhStart(k[i], false); msg("🎵 अब: " + DH_KINDS[k[i]]); }
      else { W("rz_dh_off_d", ""); dhStart(S("rz_dh_kind", "tanpura"), false); msg("🎵 धीमी धुन चालू (" + DH_KINDS[S("rz_dh_kind", "tanpura")] + ") — बंद: धुन बंद"); }
      return true; }
    if (/^(मेरे|मेरा)\s*(दो\s*)?(लिंक|लिंक्स)\s*(दिखाओ|दो)?\s*[।.]?$|^(वर्कर|कस्टमर)\s*(पेज\s*)?(का\s*)?लिंक\s*(दो|दिखाओ)?\s*[।.]?$/.test(s)){ U(); show("links"); return true; }
    if ((m = s.match(/^(?:चैनल\s*(?:का)?\s*नाम|टेलीग्राम\s*चैनल)\s*[:：-]\s*(.{2,})$/))){ U(); const v = CHN(); v.push({n: m[1].trim(), s: "👤 निजी", d: false}); saveCHN(v); msg("📣 चैनल का नाम जुड़ा: " + m[1].trim() + "\nबनाने के कदम: 🗓️ रोज़ाना › 📣 चैनल नाम"); return true; }
    if (/^(आगे\s*का\s*प्लान|आगे\s*के\s*पैकेज|पैकेज\s*की\s*लिस्ट)\s*(दिखाओ)?\s*[।.]?$/.test(s)){ U(); show("plan"); return true; }
    return o.apply(this, arguments); }; }

  // ================= ऊपर बटन =================
  const H = document.querySelector("header");
  if (H && !$r("rzHB")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "rzHB"; b.style.cssText = "border-color:var(--acc);color:var(--txt)"; b.innerHTML = "🗓️<br><small>रोज़ाना</small>"; b.onclick = () => show("today");
    const first = H.querySelector(".hb"); H.insertBefore(b, first || $r("setBtn"));
    try { const ord = JSON.parse(S("hb_order", "[]")); const i = ord.indexOf("rzHB"); if (i >= 0){ const nx = ord.slice(i + 1).map(x => $r(x)).find(x => x); if (nx) H.insertBefore(b, nx); } } catch(e) {} }

  window.DipRozana = {show, todayList, enLesson, sendReport, showChanges, add: add1, list: L, dhStart, dhStop};
})();
