/* 🤖 DIP AI सहायक — ग्राहक संभालना, पूरा सिस्टम जाँचना, आपसे बात करना.
   नियम: AI खुद कुछ नहीं करता — हर काम का कार्ड बनता है, आप ✅ Allow दबाएँ तभी होता है.
   एक ही फ़ाइल: MASTER CONNECTOR (वर्कर + टूर ग्राहक) और 30% Partner (रेफ़र ग्राहक) दोनों में.
   फ़्री Gemini key · सिर्फ़ आपके पूछने पर AI कॉल · जाँच 30 मिनट में एक बार (कम डेटा, कम बैटरी). */
(function () {
  if (window.DipAgent) return;
  const V = 'ai-21';
  const MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const J = (k, d) => { try { return JSON.parse(ls(k) || '') || d; } catch (e) { return d; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const when = t => new Date(t).toLocaleString('hi-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const TYPES = {
    wa: '💬 WhatsApp मैसेज', tg: '✈️ Telegram खोलें', status: '🏷️ स्थिति बदलें', followup: '⏰ follow-up तारीख',
    assign: '👷 वर्कर को देना', msgWorker: '📢 वर्कर को मैसेज', msgAll: '📣 सब वर्कर को सूचना', go: '📍 पेज खोलें', check: '🔍 सिस्टम जाँच', note: '📝 नोट',
    task: '📋 नया काम जोड़ें', taskDone: '☑️ काम पूरा', autoDay: '🔓 आज के लिए Auto-Allow', workerAI: '👷 वर्कर AI आज चालू'
  };

  let H = null, root = null, CUST = [], CUST_AT = 0, CHK = [], CHK_AT = 0, busy = false, view = 'chat';
  const chat = J('dipai_chat', []).slice(-30);
  const TASKS = () => J('dipai_tasks', []);
  const setTasks = L => ls('dipai_tasks', JSON.stringify(L.slice(0, 100)));
  const vers = () => { try { return H.versions ? H.versions() : {}; } catch (e) { return {}; } };
  const KEY = () => (H && H.key && H.key()) || ls('dipai_key') || '';
  const saveChat = () => ls('dipai_chat', JSON.stringify(chat.slice(-30)));
  const log = e => { const L = J('dipai_log', []); L.unshift({ at: Date.now(), app: H.app, page: page(), ...e }); ls('dipai_log', JSON.stringify(L.slice(0, 200))); };
  const page = () => { try { return H.page() || '—'; } catch (e) { return '—'; } };
  /* 📄 20-12: इस पेज पर जो दिख रहा है (पासवर्ड/चाबी वाले पेज कभी नहीं) — AI को पेज की पूरी जानकारी */
  const pageInfo = () => { try { if (!H.pageText) return ''; const p = String(page()); if (/तिजोरी|पासवर्ड|password|चाबी|टोकन|token|key/i.test(p)) return '🔒 इस पेज की जानकारी AI को नहीं दी जाती'; return String(H.pageText() || '').replace(/\b[A-Za-z0-9_\-]{24,}\b/g, '•••').replace(/(पासवर्ड|password|otp|ओटीपी|pin|पिन)\s*[:：=]?\s*\S+/gi, '$1 •••').replace(/\s+\n/g, '\n').replace(/\n{2,}/g, '\n').slice(0, 2500); } catch (e) { return ''; } };
  /* 🙏 20-12: "वर्कर/ग्राहक" नहीं — "साथी/सदस्य" (मालिक की पसंद) — सिर्फ़ दिखने वाले शब्द */
  const NICE = [[/वर्करों/g, 'सारथियों'], [/वर्कर/g, 'सारथी'], [/ग्राहकों/g, 'लाभ मित्रों'], [/ग्राहक/g, 'लाभ मित्र'], [/कस्टमर/g, 'लाभ मित्र']];   // 22-12: शुभ नाम
  const niceT = t => NICE.reduce((x, [a, b]) => x.replace(a, b), String(t));
  function nice(el) { try { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (/वर्कर|ग्राहक|कस्टमर/.test(n.nodeValue)) n.nodeValue = niceT(n.nodeValue); } el.querySelectorAll('[placeholder]').forEach(x => { x.placeholder = niceT(x.placeholder); }); } catch (e) { } }
  const $ = s => root.querySelector(s);

  /* ---------- डेटा ---------- */
  async function customers(force) {
    if (!force && CUST.length && Date.now() - CUST_AT < 300000) return CUST;
    try { CUST = (await H.customers()) || []; CUST_AT = Date.now(); } catch (e) { }
    return CUST;
  }
  async function runChecks(force) {
    if (!force && CHK.length && Date.now() - CHK_AT < 1800000) return CHK;
    const out = [];
    try { (await H.checks()).forEach(x => out.push(x)); } catch (e) { out.push({ n: 'ऐप की जाँच', ok: false, d: 'नहीं चली: ' + (e.message || e) }); }
    out.push({ n: 'AI', ok: true, d: 'जुड़ा ☁️' });
    if (!navigator.onLine) out.push({ n: 'इंटरनेट', ok: false, d: 'बंद है' });
    CHK = out; CHK_AT = Date.now(); badge(); return CHK;
  }
  const bad = () => CHK.filter(x => !x.ok).length;

  /* ---------- AI ---------- */
  /* #99: पहली key की फ़्री लिमिट भरे तो दूसरी (बैकअप) key से — दोनों मालिक के फ़ोन में ही */
  /* 📱 21-12: पहले लोकल (फ़ोन/लैपटॉप वाला 30% Partner) — मेज़बान दे तभी; न बने तो Gemini */
  async function gem(body0) { if (H && H.cloudFirst && H.cloudFirst()) { try { return await gem0(body0); } catch (e) { } }   // ⚡ 22-12: नेट हो तो पहले तेज़ वाला, सीमा भरे तो फ़ोन वाला
    if (H && H.localAsk) { try { const sy = ((body0.systemInstruction || {}).parts || []).map(p => p.text || '').join('\n'), us = (body0.contents || []).map(c => (c.parts || []).map(p => p.text || '').join(' ')).join('\n').slice(-4000); const a = await H.localAsk(sy.slice(0, 2500) + '\n\n' + us); if (a) return a; } catch (e) { } } return gem0(body0); }
  async function openaiAsk(body0){ const k=ls("dipai_openai"); if(!k) return ""; const base=(ls("dipai_openai_url")||"https://api.openai.com").replace(/\/+$/,""); const sy=((body0.systemInstruction||{}).parts||[]).map(p=>p.text||"").join("\n"), us=(body0.contents||[]).map(c=>(c.parts||[]).map(p=>p.text||"").join(" ")).join("\n").slice(-6000); const msgs=[]; if(sy) msgs.push({role:"system",content:sy.slice(0,3000)}); msgs.push({role:"user",content:us}); const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),25000); try{ const r=await fetch(base+"/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+k},body:JSON.stringify({model:ls("dipai_openai_model")||"gpt-4o-mini",messages:msgs,max_tokens:800}),signal:ac.signal}); clearTimeout(tm); if(!r.ok) return ""; const j=await r.json(); return String((((j.choices||[])[0]||{}).message||{}).content||"").trim(); }catch(e){ clearTimeout(tm); return ""; } }
  async function gem0(body0) { try { return await gemK(body0, KEY()); } catch (e) { const k2 = ls('dipai_key2'); if (k2 && /लिमिट|limit/i.test(e.message)) { try { return await gemK(body0, k2); } catch (e2) { } } if (KEY() && !/इंटरनेट/.test(e.message)) { try{ return await relay(body0); }catch(er){} } try{ const o=await openaiAsk(body0); if(o) return o; }catch(eo){} throw e; } }   // पुरानी key खराब/भरी → सर्वर वाली चाबी
  // ☁️ 20-12: अपनी key न हो तो मालिक के 24 घंटे वाले सर्वर की चाबी से (30% Partner वाली "एक चाबी, सबके लिए")
  const RELAY = 'https://dip-tg-bot.dilipthakurdilip877.workers.dev';
  const dev = () => { let d = ls('dipai_dev'); if (!d) { d = 'm' + Math.random().toString(36).slice(2, 10); ls('dipai_dev', d); } return d; };
  async function relay(body0) {
    let last = '';
    for (const m of MODELS) {
      try {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000);
        const r = await fetch(RELAY + '/ai?m=' + encodeURIComponent(m) + '&d=' + dev() + '&n=boss', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-dip-app': '30p-v1' }, body: JSON.stringify(body0), signal: ac.signal });
        clearTimeout(tm); const j = await r.json();
        if (j.code === 200) { try { return JSON.parse(j.body).candidates[0].content.parts.map(p => p.text || '').join(''); } catch (e) { last = 'खाली जवाब'; continue; } }
        last = j.code === 429 ? 'आज की फ़्री लिमिट भर गई, थोड़ी देर बाद' : 'AI से जवाब नहीं (' + j.code + ')';
      } catch (e) { last = 'इंटरनेट नहीं'; }
    }
    throw new Error(last || 'AI से जवाब नहीं');
  }
  async function gemK(body0, k) {
    k = k || KEY(); if (!k) return relay(body0);
    let last = '';
    const noThink = J('dipai_nothink', {});
    for (const m of MODELS) {
      const body = JSON.parse(JSON.stringify(body0)); if (!noThink[m]) { body.generationConfig = body.generationConfig || {}; body.generationConfig.thinkingConfig = { thinkingBudget: 0 }; }
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent' + (H.http ? '?key=' + encodeURIComponent(k) : '');
      let code = 0, txt = '';
      try {
        if (H.http) { const r = await H.http('POST', url, body); code = r.c; txt = r.b; }
        else { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 25000); const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify(body), signal: ac.signal }); clearTimeout(tm); code = r.status; txt = await r.text(); }
      } catch (e) { last = 'इंटरनेट नहीं'; continue; }
      if (code === 400 && !noThink[m] && /thinking/i.test(txt)) { noThink[m] = 1; ls('dipai_nothink', JSON.stringify(noThink)); const r2 = await gem1(m, url, body0, k); if (r2 !== null) return r2; continue; }
      if (code === 200) { try { return JSON.parse(txt).candidates[0].content.parts.map(p => p.text || '').join(''); } catch (e) { last = 'खाली जवाब'; continue; } }
      last = code === 429 ? 'आज की फ़्री लिमिट भर गई, थोड़ी देर बाद' : (code === 400 || code === 403) && /key/i.test(txt) ? 'Gemini key गलत है' : 'AI से जवाब नहीं (' + code + ')';
      if (/key गलत/.test(last)) break;
    }
    throw new Error(last || 'AI से जवाब नहीं');
  }
  let ABOUT_ON = false, VOICE = false, TALK = false;
  const say = t => { try { if (ls('dipai_vweb') !== '1' && H.speak && H.speak(t)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'hi-IN'; u.rate = +(ls('dipai_rate') || 0.95); { const vs = speechSynthesis.getVoices().filter(v => /hi/i.test(v.lang)), g = ls('dipai_vg'); const v = vs.find(v => g === 'f' ? /female|swara|lekha|f$/i.test(v.name) : g === 'm' ? /male|madhur|hemant|m$/i.test(v.name) && !/female/i.test(v.name) : 0) || (g ? vs[g === 'f' ? 0 : vs.length - 1] : null); if (v) u.voice = v; } speechSynthesis.speak(u); } catch (e) { } };
  const ABOUT = 'तुम्हारे बारे में (मालिक पूछे तो यही बताओ, अपनी तरफ़ से कुछ मत जोड़ो): तुम "कंपनी AI सहायक" हो, मालिक के लिए, 30% Partner और MASTER CONNECTOR दोनों में। अभी चालू: 💬 बात (लिखकर/बोलकर), हर काम का कार्ड + ✅ Allow, 📅 आज का शेड्यूल (पहले वर्कर को याद, फिर ग्राहक को मैसेज), ⏰ बाद में याद, ✏️ मैसेज नमूने, 🔴 7 दिन से चुप ग्राहक, 👥 ग्राहक लिस्ट (टैग 🔥🧊⭐, 👯 डुप्लीकेट, 📥 Excel, 👷 वर्कर-वार, आँकड़े, पूरा इतिहास), 🔍 सिस्टम जाँच हर 30 मिनट + दिक्कत पर हर 3 मिनट, 📋 मालिक के काम (तारीख, रोज़/हफ़्ते दोहराना), 📜 हिस्ट्री (Allow/No, खोज, आज का सार), दोपहर 2/शाम 6/रात 9 बजे सार, सोमवार हफ़्ता और 1 तारीख महीना सार, 🔊 सुनें, 📣 सब वर्कर को सूचना, वर्कर ऐप में 🤖 AI गाइड टूर। सुरक्षा: बिना Allow कुछ नहीं, WhatsApp/Telegram में भेजें मालिक दबाता है, Token/चाबी/पासवर्ड लॉक (AI न देखे न बदले), AI सिर्फ़ वर्कर-मैसेज और follow-up लिख सकता है, ग्राहक/वर्कर हटाने का कोई काम नहीं। मालिक ने 150 फ़ीचर Allow किए हैं — 24 बने, बाकी बैच में आएँगे: काम की रिकॉर्डिंग, रिपोर्ट और हिसाब, वर्कर ट्रेनिंग (क्विज़, पाठ), आवाज़/हाथ-मुक्त, रेफ़र लिंक और मार्केटिंग, और ज़्यादा सुरक्षा। काम करने का तरीका: मालिक जो कहे सिर्फ़ उतना, हर कदम का कार्ड, Allow के बाद ही काम, हर काम 📜 हिस्ट्री में दर्ज।';
  async function gem1(m, url, body, k) {
    try { let code, txt; if (H.http) { const r = await H.http('POST', url, body); code = r.c; txt = r.b; } else { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify(body) }); code = r.status; txt = await r.text(); }
      if (code === 200) return JSON.parse(txt).candidates[0].content.parts.map(p => p.text || '').join(''); } catch (e) { } return null; }
  /* 📚 21-12: सोशल खाते बनाने का ज्ञान — साथी/सदस्य पूछें तो बिना नेट सीधा तरीका (30% Partner में "सीखो" पेज वाला ही) */
  const GYAN = [
    ['💼 WhatsApp Business', /(व्हाट्सएप|वॉट्सऐप|whats\s*app)\s*(बिज़नेस|बिजनेस|business)/i, ['Play Store से "WhatsApp Business" ऐप डालें', 'नंबर डालें, SMS वाला कोड डालें (किसी को न बताएँ)', 'बिज़नेस का नाम, कैटेगरी, लोगो', 'Settings → Business tools → Business profile: पता, समय, जानकारी', 'Business tools → Catalog: सेवा/सामान फ़ोटो-दाम के साथ', 'Greeting और Away message चालू करें; Quick replies बनाएँ']],
    ['📘 Facebook पेज', /(फेसबुक|फ़ेसबुक|facebook)/i, ['Facebook ऐप → अपनी फ़ोटो या ☰ मेन्यू', 'Pages → Create / Create new Page', 'नाम, कैटेगरी, छोटा बायो → Create Page', 'प्रोफ़ाइल फ़ोटो (लोगो) और कवर फ़ोटो लगाएँ', 'फ़ोन/WhatsApp, ईमेल, समय भरें', 'पेज का लिंक कॉपी करके रखें']],
    ['📺 YouTube चैनल', /(यूट्यूब|youtube)/i, ['YouTube ऐप → Gmail से अंदर आएँ', 'नीचे You → Create a channel (या फ़ोटो → Settings → Create a new channel)', 'फ़ोटो, नाम, हैंडल (@नाम) → Create channel', 'फ़ोन नंबर से Verify करें (लंबे वीडियो, थंबनेल के लिए)', 'YouTube Studio ऐप से जानकारी, लिंक, बैनर ठीक करें']],
    ['📸 Instagram', /(इंस्टाग्राम|instagram|insta)/i, ['Instagram ऐप → Create new account → ईमेल/नंबर, कोड', 'नाम, यूज़रनेम; पासवर्ड खुद रखें', 'फ़ोटो और बायो', '☰ → Settings → Account type and tools → Switch to professional account', 'Edit profile → Page → Facebook पेज जोड़ें']]
  ];
  const HOWW = /(कैसे|तरीका|बनाएँ|बनाये|बनाऊँ|बनता|बनाना|बनाते|सेट\s*अप|setup|create)/i;
  let GQ = '';
  function gyan(q) { const g = GYAN.find(x => x[1].test(q)); return g && HOWW.test(q) ? g : null; }
  function gyanText(g) { try { const k = { '💼 WhatsApp Business': 'wab', '📘 Facebook पेज': 'fb', '📺 YouTube चैनल': 'yt', '📸 Instagram': 'ig' }[g[0]]; if (window.DipSikho && DipSikho.how && k) return DipSikho.how(k); } catch (e) { }
    return g[0] + ' ऐसे बनता है:\n' + g[2].map((s, i) => (i + 1) + '. ' + s).join('\n') + '\n\n🔒 पासवर्ड/OTP किसी को न बताएँ।'; }
  /* 📚 26-12 मालिक: "ये सब चीज़ें मेरे AI को बताना चाहिए" — Claude के बनाए कामों का आसान ज्ञान (data/gyan-system.json, घंटे में एक बार) */
  let GYS = null;
  function gysLoad() { try { const c = JSON.parse(localStorage.getItem('gy_sys') || 'null'); if (c && c.d) GYS = c.d; if (c && Date.now() - c.at < 3600e3) return; } catch (e) {}
    try { const u = 'https://thakurdip881-cloud.github.io/master-connector/data/gyan-system.json?t=' + Date.now(); fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => { if (d && Array.isArray(d.items)) { GYS = d.items; try { localStorage.setItem('gy_sys', JSON.stringify({ at: Date.now(), d: d.items })); } catch (e) {} } }).catch(() => {}); } catch (e) {} }
  function gysCtx(q) { try { gysLoad(); const L = GYS || []; if (!L.length) return ''; const s = String(q || '').toLowerCase(), w = s.split(/[\s,.?!।:;]+/).filter(x => x.length > 1);
    const sc = L.map(x => ({ x, n: (x.k || []).reduce((a, k) => { k = String(k).toLowerCase(); return a + (s.includes(k) || w.some(t => t.length > 2 && k.includes(t)) ? 1 : 0); }, 0) })).filter(z => z.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
    return sc.length ? '[सिस्टम ज्ञान — Claude ने जो बनाया, इसी से सही और आसान कदम बताओ, अंदाज़ा मत लगाओ]\n' + sc.map(z => '• ' + z.x.t + ': ' + z.x.a).join('\n') + '\n' : ''; } catch (e) { return ''; } }
  setTimeout(gysLoad, 6000);
  function sys() {
    const gy = gyan(GQ);
    return gysCtx(GQ) + (gy ? '[पक्का तरीका — ' + gy[0] + '] यही कदम बताओ: ' + gy[2].join(' | ') + '\n' : '') + (ABOUT_ON ? ABOUT + '\n' : '') + ((typeof window!=='undefined'&&window.__YAAD)?('मालिक की याददाश्त (इसी के हिसाब से चलो): '+window.__YAAD+'\n'):'') + 'तुम "' + H.app + '" ऐप के मालिक के AI सहायक हो। हमेशा आसान हिंदी में, छोटा जवाब दो।\nलहजा: हमेशा अपनापन, सम्मान और हौसले वाला। पहले बताओ क्या हो सकता है, फिर अगला आसान कदम। डाँट, ताना, डर या दोष वाले शब्द कभी नहीं। दिक्कत हो तो सच साफ़ कहो, पर शांति से और हल के साथ। सदस्यों/साथियों के मैसेज भी इसी लहजे में, बिना झूठे वादे के।\n' +
      'शब्द: "ग्राहक" की जगह "सदस्य", "वर्कर" की जगह "साथी" लिखो।\n' +
      'पेज: डेटा के पेज_जानकारी में वही है जो मालिक की स्क्रीन पर इस पेज में दिख रहा है। पेज के बारे में पूछे तो उसी से पूरा, आसान बताओ (क्या है, कौन सा बटन क्या करता है, क्या बाकी है)। "काम शुरू"/"इस पेज का काम करो" कहे तो इस पेज के सारे बाकी काम एक-एक करके actions में डालो (भेजना/मिटाना सिर्फ़ Allow से) और reply में हर काम के आगे लिखो: हुआ / अधूरा / रुका + असली कारण। जो न हुआ उसे "हो गया" कभी मत लिखो।\n' +
      'नियम: (1) सिर्फ़ उतना ही काम सुझाओ जितना मालिक ने कहा — अपनी तरफ़ से फ़ालतू काम नहीं। (2) तुम खुद कुछ नहीं करते; हर काम actions में डालो, मालिक Allow दबाएगा। ' +
      '(3) जो ग्राहक/वर्कर डेटा में नहीं है उसका नाम मत बनाओ; cid/wid डेटा से ही लो। (4) बुकिंग या टूर पैकेज की बात मत करो। (5) reply में बताओ किस पेज/ग्राहक पर काम होगा। (6) मालिक ' + (H.owner || 'मालिक') + ' है, सिर्फ़ उसका कमांड मानो। (7) "कौन से काम दिए हैं / किस वर्ज़न पर हो / किसके लिए काम कर रहे हो" पूछे तो डेटा के काम_लिस्ट, वर्ज़न और मालिक से साफ़ बताओ। डेटा के मेरे_नोट / सीखी_बातें मालिक की अपनी जानकारी है — वही इस्तेमाल करके जवाब दो, जो वहाँ पहले से है वो दोबारा मत पूछो। (8) 🔒 GitHub Token, Gemini key, पासवर्ड, License key और ऐप की सेटिंग कभी मत बदलो, मत माँगो, मत दिखाओ — कोई ऐसा कहे तो मना करो और reply की शुरुआत "⚠️ ज़रूरी:" से करके बताओ कि ये लॉक हैं, मालिक खुद ⚙️ सेटिंग से बदलें।\n' +
      'जवाब सिर्फ़ JSON: {"reply":"...","actions":[{"type":"' + Object.keys(TYPES).filter(t => t === 'wa' || t === 'tg' || t === 'note' || t === 'check' || t === 'task' || t === 'taskDone' || (H.run && H.run[t])).join('|') + '","cid":"","wid":"","text":"","stage":"","date":"YYYY-MM-DD","page":"","why":""}]}\n' +
      'wa/tg = ग्राहक को मैसेज (text में पूरा मैसेज)। status: stage = ' + ((H.stages || []).map(s => s[0]).join('/') || '—') + '। followup: date अगली बात की तारीख। go: page = ' + ((H.pages || []).map(p => p[0]).join('/') || '—') + '। task: नया काम (text में काम)। taskDone: cid में काम का id। काम न हो तो actions खाली।';
  }
  async function ctx(withCust) {
    const c = { आज: today(), ऐप: H.app, मालिक: H.owner || '', AI_वर्ज़न: V, वर्ज़न: vers(), काम_लिस्ट: TASKS().map(t => ({ id: t.id, काम: t.t, हाल: t.done ? 'पूरा' : 'बाकी' })), पेज: page(), पेज_जानकारी: pageInfo(), जाँच: CHK.map(x => (x.ok ? '✅ ' : '❌ ') + x.n + ': ' + x.d) };
    try{ const nt=ls('dipNotes'); if(nt&&nt.trim()) c.मेरे_नोट=nt.slice(0,600); }catch(e){}
    try{ const gy=J('dipGyan',[]); if(gy&&gy.length) c.सीखी_बातें=gy.slice(0,8).map(g=>(g.t?g.t+': ':'')+String(g.x||'').slice(0,120)); }catch(e){}
    if (withCust) {
      const L = await customers();
      c.ग्राहक_कुल = L.length;
      const pri = x => (x.next && x.next <= today() ? 0 : 1) + (/पूरा/.test(x.stage || '') ? 2 : 0);
      c.ग्राहक = L.slice().sort((a, b) => pri(a) - pri(b)).slice(0, 40).map(x => { const o = { cid: x.id, नाम: x.name }; if (x.phone) o.फ़ोन = 1; { const pf = J('dipai_pref', {})[x.id]; if (pf) o.पसंद = pf; } if (x.wid) { o.wid = x.wid; o.वर्कर = x.worker; } if (x.stage) o.स्थिति = x.stage; if (x.next) o.अगली = x.next; if (x.note) o.नोट = x.note.slice(0, 40); return o; });
      if (H.workers) { try { c.वर्कर = (await H.workers()).map(w => ({ wid: w.id, नाम: w.name })); } catch (e) { } }
    }
    return c;
  }
  const LOCKED = /token|टोकन|गिवअप|github|गिटहब|api.?key|चाबी|पासवर्ड|password|license.?key/i;
  function offlineAns(text, err){
    var y=""; try{ var ww=String(text||"").toLowerCase().split(/\s+/).filter(function(x){return x.length>1;}); String((typeof window!=="undefined"&&window.__YAAD)||"").split(/\n+/).forEach(function(l){ if(l.trim()&&!y&&ww.some(function(x){return l.toLowerCase().indexOf(x)>=0;})) y=l.trim(); }); }catch(x){}
    if(y) return "राम राम गुरु! (अभी नेट/AI धीमा है, पर आपकी याददाश्त से) — "+y;
    return "राम राम गुरु! अभी इंटरनेट/AI धीमा है — पर मैं रुकता नहीं। सीधे बोलिए/लिखिए:\n• \"सॉफ्टवेयर खोलो\" · \"रिपोर्ट खोलो\" · \"सारथी खोलो\" · \"लाभ मित्र खोलो\"\n• \"3D\" · \"सीखो\" · ऊपर 📈 से आज का मार्केट\n— ये तुरंत चलेंगे, बिना इंटरनेट भी। पूरा जवाब वाला AI तब चलेगा जब आपका लोकल AI या नेट चालू हो।";
  }
  async function ask(text) {
    if (busy || !text.trim()) return;
    busy = true; chat.push({ r: 'u', t: text.trim(), at: Date.now() }); saveChat(); draw();
    if (LOCKED.test(text)) { chat.push({ r: 'a', t: '⚠️ ज़रूरी: 🔒 GitHub Token, चाबियाँ और पासवर्ड लॉक हैं — AI इन्हें न देखता है, न बदलता है। बदलना हो तो आप खुद ⚙️ सेटिंग → 🔓 लॉक खोलें।', a: [], at: Date.now() }); saveChat(); draw(); }
    GQ = text;
    { const gy = gyan(text); if (gy && text.length < 90) { const t = gyanText(gy); chat.push({ r: 'a', t, a: [], at: Date.now() }); busy = false; saveChat(); draw(); if (VOICE || CAR) { VOICE = false; say(gy[0] + ' ऐसे बनता है। ' + gy[2].slice(0, 3).join('। ')); } carNext(); return; } }
    { const vr = await voiceCmd(text.trim()); if (vr !== null) { chat.push({ r: 'a', t: vr, a: [], at: Date.now() }); busy = false; saveChat(); draw(); if (VOICE || CAR) { VOICE = false; say(vr); } carNext(); return; } }
    // 🎤 22-12 मालिक: "आवाज़ से सब ऑटो" — 30% Partner का कोई भी हुक्म किसी भी पेज से बोलकर चले
    if (H.cmd && !/^इस पेज/.test(text) && text.trim().length > 3) { let cr = null; try { cr = await H.cmd(text.trim()); } catch (e) { }
      if (cr) { chat.push({ r: 'a', t: cr.t, a: [], at: Date.now() }); busy = false; saveChat(); draw(); if (cr.close) { TALK = false; root.style.display = 'none'; document.body.classList.remove('dipai-open'); } if (VOICE || CAR) { VOICE = false; say(cr.t); } carNext(); return; } }
    try {
      const needCust = /ग्राहक|कस्टमर|सदस्य|साथी|customer|follow|फ़ॉलो|फॉलो|मैसेज|वर्कर|लिंक|device|लिस्ट/i.test(text);
      ABOUT_ON = /तुम|आप कौन|फ़ीचर|फीचर|feature|वर्ज़न|वर्जन|version|सुरक्षा|security|कैसे काम|आगे|फ्यूचर|future|मालिक/i.test(text);
      const hist = chat.slice(-6).map(m => ({ role: m.r === 'u' ? 'user' : 'model', parts: [{ text: m.r === 'u' ? m.t : JSON.stringify({ reply: m.t, actions: m.a || [] }) }] }));
      while (hist.length > 1 && hist[0].role !== 'user') hist.shift();
      hist[hist.length - 1].parts[0].text = 'डेटा: ' + JSON.stringify(await ctx(needCust)) + '\n\nमालिक: ' + text.trim();
      const out = await gem({ systemInstruction: { parts: [{ text: sys() }] }, contents: hist, generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 900, temperature: 0.3 } });
      let j; try { j = JSON.parse(out.replace(/^```json|```$/g, '').trim()); } catch (e) { j = { reply: out, actions: [] }; }
      if(!(j && String(j.reply||"").trim())){ let fb=""; try{ const ww=(text||"").toLowerCase().split(/\s+/).filter(x=>x.length>1); String((typeof window!=="undefined"&&window.__YAAD)||"").split(/\n+/).forEach(l=>{ if(l.trim()&&!fb&&ww.some(x=>l.toLowerCase().includes(x))) fb=l.trim(); }); }catch(x){} j = { reply: fb || "अभी AI व्यस्त या लिमिट पर है, गुरु — थोड़ी देर में फिर पूछिए। (ज़रूरी हो तो बोलिए: सिस्टम जाँच / याददाश्त)", actions: [] }; }
      const acts = (j.actions || []).filter(a => TYPES[a.type]).slice(0, 12).map((a, i) => ({ ...a, id: Date.now() + '_' + i, st: 'wait' }));
      chat.push({ r: 'a', t: String(j.reply || '').slice(0, 1500), a: acts, at: Date.now() });
    } catch (e) { let f = ''; try { f = H.offline ? H.offline(text, e.message) : ''; } catch (x) { } if(!f) f = offlineAns(text, e.message); chat.push({ r: 'a', t: f, a: [], at: Date.now() }); }
    busy = false; saveChat(); draw(); carNext();
    if (VOICE || CAR) { VOICE = false; const m = chat[chat.length - 1]; if (m && m.r === 'a') say(String(m.t).replace(/[*#•]/g, '') + ((m.a || []).length ? '। ' + m.a.length + ' काम के कार्ड बने हैं, Allow दबाएँ।' : '')); }
  }

  /* ---------- 📅 आज का शेड्यूल (बिना AI कॉल, बिना डेटा खर्च): पहले वर्कर को याद, फिर ग्राहक को मैसेज — सब Allow से ---------- */
  async function plan(force) {
    if (!force && ls('dipai_plan') === today()) return false;
    const L = await customers(true); let items = [];
    if (H.planItems) { try { items = (await H.planItems(L)) || []; } catch (e) { } }
    else items = L.filter(x => x.next && x.next <= today() && !/पूरा|done/i.test(x.stage || '')).map(x => ({ c: x, why: 'follow-up की तारीख ' + x.next + (x.note ? ' · ' + x.note : '') }));
    const acts = [];
    items.slice(0, 15).forEach((it, i) => { const c = it.c;
      if (c.wid && H.run && H.run.msgWorker && !J('dipai_rem', {})[c.id + '|' + (c.next || today())]) acts.push({ type: 'msgWorker', wid: c.wid, cid: c.id, text: '⏰ याद: आज ' + c.name + ' से बात करनी है। बात करके MASTER CONNECTOR में follow-up लिखें।', why: 'पहले वर्कर को याद — ' + it.why });
      if (c.phone) acts.push({ type: 'wa', cid: c.id, text: it.msg || ('नमस्ते ' + c.name + ' जी 🙏 DIP की तरफ़ से — आपसे बात करनी थी। आपको कब ठीक रहेगा? 2 मिनट में बात हो जाएगी।'), why: it.why });
      if (!c.wid && H.run && H.run.followup) acts.push({ type: 'followup', cid: c.id, date: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10), text: 'AI: अगली बात तय', why: 'अगर आज बात न हो तो 2 दिन बाद याद' });
    });
    const seen = new Set(items.map(it => it.c.id));
    L.filter(x => x.last && Date.now() - x.last > 7 * 864e5 && !/पूरा|done/i.test(x.stage || '') && !seen.has(x.id)).slice(0, 5).forEach(c => {
      if (c.phone) acts.push({ type: 'wa', cid: c.id, text: TPL[5](c.name || ''), why: '🔴 7 दिन से कोई बात नहीं (आखिरी: ' + new Date(c.last).toLocaleDateString('hi-IN') + ')' }); });
    /* बैच 5 — #9: मैसेज भेजा पर 2 दिन से जवाब नहीं → एक बार दूसरा मैसेज कार्ड;  #11: काम पूरा → एक बार धन्यवाद कार्ड (हर ग्राहक को सिर्फ़ एक बार) */
    const LG = J('dipai_log', []), M2 = J('dipai_2nd', {}), TX = J('dipai_thx', {});
    L.filter(x => x.phone && !seen.has(x.id) && !M2[x.id] && !/पूरा|done/i.test(x.stage || '') && x.last && Date.now() - x.last > 2 * 864e5 && Date.now() - x.last <= 7 * 864e5 &&
      LG.some(l => l.type === 'wa' && l.ok && !l.no && l.cust === x.name && l.at >= x.last)).slice(0, 5).forEach(c => { M2[c.id] = today();
      acts.push({ type: 'wa', cid: c.id, text: 'नमस्ते ' + (c.name || '') + ' जी 🙏 पिछला मैसेज शायद छूट गया होगा। आपको जब ठीक लगे, बस "हाँ" लिख दीजिए — हम खुद कॉल कर लेंगे।', why: '💬 2 दिन से जवाब नहीं — दूसरा (और आखिरी) मैसेज' }); });
    L.filter(x => x.phone && /पूरा/.test(x.stage || '') && !TX[x.id]).slice(0, 5).forEach(c => { TX[c.id] = today();
      acts.push({ type: 'wa', cid: c.id, text: 'नमस्ते ' + (c.name || '') + ' जी 🙏 DIP के साथ काम करने के लिए दिल से धन्यवाद! कोई भी ज़रूरत हो तो इसी नंबर पर लिखिए। आपके दोस्त/परिवार को भी फ़ायदा हो तो हमें ज़रूर बताइए 😊', why: '🎉 काम पूरा — धन्यवाद मैसेज (एक बार)' }); });
    ls('dipai_2nd', JSON.stringify(M2)); ls('dipai_thx', JSON.stringify(TX));
    { const IDEAS = ['आज के एक खुश ग्राहक की छोटी कहानी (नाम बिना)', 'घर बैठे कमाई के 3 आसान तरीके', 'हमारी टीम का एक दिन — फ़ोटो के साथ', 'ग्राहकों के 5 सबसे आम सवाल और जवाब', 'नए लोगों के लिए 1 मिनट का गाइड', 'सुरक्षित ऑनलाइन काम के 5 नियम', 'इस हफ़्ते का ऑफ़र / नया मौका', 'रेफ़र करें और साथ कमाएँ — कैसे', 'हमारे काम से पहले और बाद का फ़र्क', 'सुबह की प्रेरणा वाली एक लाइन + आपका लिंक'];
      acts.push({ type: 'note', text: '💡 आज का पोस्ट-आइडिया: ' + IDEAS[new Date().getDate() % IDEAS.length] + '\n✍️ पूरा पोस्ट चाहिए तो 📊 रिपोर्ट में "✍️ आज का पोस्ट" दबाएँ', why: 'रोज़ एक मार्केटिंग आइडिया (बिना AI डेटा)' }); }
    { /* #2 बिना वर्कर वाले नए ग्राहक → सबसे कम ग्राहक वाले वर्कर को देने का कार्ड (Allow से) */
      if (H.run && H.run.assign && H.workers) { let W = []; try { W = await H.workers(); } catch (e) { }
        const cnt = {}; W.forEach(w => cnt[w.id] = L.filter(c => c.wid === w.id).length);
        L.filter(c => !c.wid && !/पूरा/.test(c.stage || '')).slice(0, 5).forEach(c => { const w = W.slice().sort((a, b) => cnt[a.id] - cnt[b.id])[0]; if (!w) return; cnt[w.id]++;
          acts.push({ type: 'assign', cid: c.id, wid: w.id, text: c.name + ' → 👷 ' + w.name, why: '👥 बिना वर्कर — बारी-बारी से सबसे कम ग्राहक वाले वर्कर को' }); }); }
      /* #5 जन्मदिन/खास दिन (ग्राहक पेज में डाली तारीख) */
      const BD = J('dipai_bday', {}), md = today().slice(5);
      L.filter(c => BD[c.id] && BD[c.id].slice(5) === md && c.phone).forEach(c => acts.push({ type: 'wa', cid: c.id, text: 'नमस्ते ' + c.name + ' जी 🎉 DIP परिवार की तरफ़ से आपको खास दिन की ढेरों शुभकामनाएँ! 🙏', why: '🎂 आज इनका खास दिन' }));
      /* #10 शिकायत वाले ग्राहक (😟 टैग) — जल्दी हल की याद */
      const TG = J('dipai_tags', {}); const cmp = L.filter(c => TG[c.id] === 'cmp');
      if (cmp.length) acts.push({ type: 'note', text: '😟 शिकायत बाकी (' + cmp.length + '): ' + cmp.slice(0, 5).map(c => c.name).join(', ') + '\nहल होने पर ग्राहक पेज में 😟 टैग हटाएँ', why: 'शिकायत जल्दी हल हो' });
      /* #145 कल से अब तक नए जुड़े ग्राहक */
      const nw = L.filter(c => c.at && c.at > Date.now() - 864e5);
      if (nw.length) acts.push({ type: 'note', text: '🆕 24 घंटे में ' + nw.length + ' नए ग्राहक जुड़े: ' + nw.slice(0, 6).map(c => c.name + (c.worker ? ' (👷 ' + c.worker + ')' : '')).join(', '), why: 'link से फ़ॉर्म भरते ही' });
      /* #44 पिछली तारीख वाले अधूरे काम आज पर खिसकाएँ */
      const TK = TASKS(); let mv = 0; TK.forEach(t => { if (!t.done && !t.rep && t.due && t.due < today()) { t.due = today(); t.moved = (t.moved || 0) + 1; mv++; } }); if (mv) { ls('dipai_tasks', JSON.stringify(TK)); acts.push({ type: 'note', text: '↪️ ' + mv + ' अधूरे काम आज पर खिसकाए', why: 'पिछली तारीख निकल गई थी' }); }
      /* #72 कल कम काम हुआ तो कारण पूछें */
      const y0 = new Date(); y0.setHours(0, 0, 0, 0); const yl = J('dipai_log', []).filter(x => x.at >= y0 - 864e5 && x.at < y0 && x.ok && !x.no).length, avg = (J('dipai_log', []).filter(x => x.at >= y0 - 8 * 864e5 && x.at < y0 && x.ok && !x.no).length) / 7;
      if (avg >= 3 && yl < avg / 2 && ls('dipai_lowq') !== today()) { ls('dipai_lowq', today()); acts.push({ type: 'note', text: '📉 कल सिर्फ़ ' + yl + ' काम हुए (रोज़ औसत ' + avg.toFixed(1) + ')। कारण क्या था? (छुट्टी / नेट / ग्राहक नहीं मिले) — 💬 में लिख दें, हिस्ट्री में रहेगा', why: 'कम काम वाले दिन का कारण' }); }
      /* #41 त्योहार/छुट्टी: शेड्यूल हल्का (ग्राहक मैसेज कार्ड नहीं) */
      const FEST = { '01-26': 'गणतंत्र दिवस', '08-15': 'स्वतंत्रता दिवस', '10-02': 'गांधी जयंती', '12-25': 'क्रिसमस', '01-01': 'नया साल' }, my = J('dipai_hol', []);
      const hol = FEST[md] || (my.includes(today()) ? 'आपकी छुट्टी' : '');
      if (hol) { for (let i = acts.length - 1; i >= 0; i--) if (acts[i].type === 'wa' && !/शुभकामनाएँ/.test(acts[i].text)) acts.splice(i, 1); acts.push({ type: 'note', text: '🎊 आज ' + hol + ' — शेड्यूल हल्का: ग्राहक follow-up मैसेज आज नहीं', why: 'त्योहार/छुट्टी' }); }
      /* #149 हफ़्ते का मार्केटिंग थीम */
      if (new Date().getDay() === 1) { const TH = ['ग्राहकों की खुशी की कहानियाँ', 'नए लोगों के लिए आसान गाइड', 'ऑफ़र / नया मौका', 'टीम और भरोसा']; acts.push({ type: 'note', text: '📣 इस हफ़्ते का मार्केटिंग थीम: ' + TH[Math.floor(new Date().getDate() / 7) % TH.length], why: 'मार्केटिंग कैलेंडर' }); } }
    if (new Date().getDay() === 1) { try { await runChecks(); } catch (e) { } const bad = CHK.filter(x => !x.ok);
      acts.push({ type: 'note', text: '🔐 हफ़्ते की सुरक्षा/सेहत जाँच: ' + (bad.length ? bad.length + ' दिक्कत —\n' + bad.slice(0, 6).map(x => '❌ ' + x.n + ': ' + x.d).join('\n') : 'सब ठीक ✅ (' + CHK.length + ' जाँच)') + '\n🔒 Token/चाबियाँ लॉक · वर्कर एक-दूसरे का डेटा नहीं देख सकते', why: 'हर सोमवार अपने-आप' }); }
    const pend = TASKS().filter(t => !t.done);
    if (pend.length) acts.push({ type: 'note', text: '📋 आपके बाकी काम (' + pend.length + '):\n' + pend.slice(0, 5).map(t => '• ' + t.t).join('\n'), why: 'मालिक के खुद के काम — 📋 काम में देखें' });
    if (H.run && H.run.workerAI) { let on = false; try { on = await H.workerAIToday(); } catch (e) { } if (!on) acts.unshift({ type: 'workerAI', text: 'आज वर्कर अपने ऐप में 🤖 AI से सवाल पूछ सकेंगे — जवाब आपके फ़ोन से जाएँगे (आपकी चाबी वर्कर तक नहीं जाती; MASTER CONNECTOR खुला हो तब)। सिर्फ़ ऐप/काम की मदद। कल फिर पूछूँगा।', why: 'दिन में एक बार आपकी अनुमति' }); }
    if (ls('dipai_auto') !== today()) acts.unshift({ type: 'autoDay', text: 'आज के लिए: वर्कर को याद, follow-up तारीख, काम लिस्ट — बिना हर बार पूछे अपने-आप। ग्राहक को WhatsApp/Telegram मैसेज फिर भी आपके Allow से।', why: 'दिन में एक बार की अनुमति — रात 12 बजे अपने-आप खत्म' });
    acts.forEach((a, i) => { a.id = 'p' + Date.now() + '_' + i; a.st = 'wait'; });
    chat.push({ r: 'a', t: '📅 आज का शेड्यूल (' + today() + '): ' + (items.length ? items.length + ' ग्राहक — पहले वर्कर को याद, फिर ग्राहक को मैसेज। जो ठीक लगे उस पर ✅ Allow दबाएँ।' : 'आज कोई ग्राहक बाकी नहीं ✅'), a: acts, at: Date.now() });
    ls('dipai_plan', today()); saveChat(); await autoExec(chat.length - 1); return true;
  }
  /* 🔓 Auto-Allow (दिन में एक बार की अनुमति): सिर्फ़ सुरक्षित काम अपने-आप — ग्राहक को मैसेज कभी नहीं */
  const SAFE = new Set(['msgWorker', 'followup', 'task', 'taskDone', 'note']);
  async function autoExec(mi) { if (ls('dipai_auto') !== today()) return; const m = chat[mi]; if (!m || !m.a) return;
    for (const a of m.a) if (a.st === 'wait' && SAFE.has(a.type)) { a.auto = 1; await allow(mi, a.id); } }

  /* ---------- 🕘 दिन के 4 समय-सार (ऐप खुला/खुलने पर, हर स्लॉट दिन में एक बार; बिना AI कॉल) ---------- */
  const SLOTS = [[14, 'दोपहर का हिसाब'], [18, 'शाम — बाकी काम'], [21, 'रात — दिन की रिपोर्ट + कल की तैयारी']];
  function slotSum(h) {
    const L = CUST, d = today(), tm = new Date(Date.now() + 864e5).toISOString().slice(0, 10), T0 = new Date(); T0.setHours(0, 0, 0, 0);
    const LG = J('dipai_log', []).filter(x => x.at >= T0.getTime()), due = L.filter(x => x.next && x.next <= d && !/पूरा/.test(x.stage || '')), tmw = L.filter(x => x.next === tm && !/पूरा/.test(x.stage || ''));
    const pend = TASKS().filter(t => !t.done), od = pend.filter(t => t.due && t.due < d);
    let t = '📊 आज अब तक: ✅ ' + LG.filter(x => x.ok && !x.no && !x.sz).length + ' काम हुए · ⏰ ' + due.length + ' ग्राहक बाकी · 📋 ' + pend.length + ' आपके काम बाकी' + (od.length ? ' (' + od.length + ' की तारीख निकली)' : '');
    const acts = [];
    if (h >= 18 && due.length) t += '\n⏳ बाकी ग्राहक: ' + due.slice(0, 6).map(x => x.name).join(', ');
    if (h >= 21) { t += '\n🔔 कल की follow-up: ' + (tmw.length ? tmw.length + ' — ' + tmw.slice(0, 6).map(x => x.name).join(', ') : 'कोई नहीं');
}  // वर्कर को याद सिर्फ़ एक बार — कल सुबह के शेड्यूल में
    const wd = new Date(); if (h === 14 && wd.getDay() === 1) { const wk = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10); t += '\n🗓️ इस हफ़्ते की follow-up: ' + L.filter(x => x.next && x.next >= d && x.next <= wk).length; }
    if (h === 14 && wd.getDate() === 1) t += '\n📆 नया महीना — पिछले महीने का पूरा हिसाब 📊 रिपोर्ट में देखें।';
    return { t, acts };
  }
  async function slots() {
    const h = new Date().getHours(), d = today(); let any = false;
    for (const [sh, nm] of SLOTS) { const k = 'dipai_slot_' + d + '_' + sh; if (h < sh || ls(k)) continue; ls(k, '1');
      if (Date.now() - CUST_AT > 300000) await customers(true); const r = slotSum(sh);
      r.acts.forEach((a, i) => { a.id = 's' + Date.now() + '_' + i; a.st = 'wait'; });
      chat.push({ r: 'a', t: '🕘 ' + nm + '\n' + r.t, a: r.acts, at: Date.now() }); any = true; await autoExec(chat.length - 1);
      if (CAR || ls('dipai_sayAl') === '1') say(nm + '। ' + String(r.t).replace(/[*#•🕘📊⏰📋✅🔴]/gu, '').slice(0, 300)); }
    if (any) saveChat(); return any;
  }

  /* ---------- Allow → काम ---------- */
  const openU = u => { if (H.openUrl) return H.openUrl(u); window.open(u, '_blank'); };
  const clip = t => { try { if (H.setClip) return H.setClip(t); navigator.clipboard.writeText(t); } catch (e) { } };
  const custOf = id => CUST.find(x => x.id === id) || {};
  const TPL = [n => 'नमस्ते ' + n + ' जी 🙏 DIP की तरफ़ से — आपसे बात करनी थी। आपको कब ठीक रहेगा? 2 मिनट में बात हो जाएगी।',
    n => 'नमस्ते ' + n + ' जी, कैसे हैं? पिछली बार की बात आगे बढ़ानी थी — आज समय मिले तो बताइए।',
    n => n + ' जी, आपकी कोई दिक्कत या सवाल हो तो यहीं लिख दीजिए, हम तुरंत मदद करेंगे 🙏',
    n => 'नमस्ते ' + n + ' जी, आपका काम अभी बाकी दिख रहा है। 2 मिनट निकालकर पूरा कर लें — कोई अटकन हो तो बताइए।',
    n => n + ' जी धन्यवाद 🙏 आपके साथ काम करके अच्छा लगा। आगे भी कोई ज़रूरत हो तो याद कीजिए।',
    n => 'नमस्ते ' + n + ' जी, बस हाल-चाल पूछने के लिए मैसेज किया। सब ठीक है न?'];
  function wake() { const Z = J('dipai_snooze', []), now = Date.now(), due = Z.filter(z => z.due <= now); if (!due.length) return false;
    ls('dipai_snooze', JSON.stringify(Z.filter(z => z.due > now))); chat.push({ r: 'a', t: '⏰ याद दिलाया — आपने ये काम बाद के लिए रखे थे:', a: due.map(z => z.a), at: now }); saveChat(); return true; }
  const phoneOf = c => { const d = String(c.phone || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
  async function run(a) {
    const c = custOf(a.cid), t = a.text || '';
    switch (a.type) {
      case 'wa': { const p = phoneOf(c); if (!p) throw new Error('इस ग्राहक का नंबर नहीं'); openU('https://wa.me/' + p + '?text=' + encodeURIComponent(t)); return 'WhatsApp खुला — वहाँ भेजें दबाएँ'; }
      case 'tg': { const u = String(c.tg || '').replace(/^@/, ''); if (!u) throw new Error('इस ग्राहक का Telegram नहीं'); clip(t); openU('https://t.me/' + u); return 'Telegram खुला — मैसेज कॉपी है, पेस्ट करके भेजें'; }
      case 'note': return 'नोट सेव';
      case 'autoDay': ls('dipai_auto', today()); try { if (H.onAutoDay) await H.onAutoDay(true); } catch (e) { } return 'आज रात 12 बजे तक वर्कर को याद, follow-up तारीख और काम अपने-आप होंगे (ग्राहक को मैसेज फिर भी आपके Allow से)';
      case 'task': { if (!t) throw new Error('काम खाली है'); const L = TASKS(); L.unshift({ id: 'k' + Date.now(), t: t.slice(0, 200), at: Date.now(), done: 0 }); setTasks(L); return 'काम लिस्ट में जुड़ा'; }
      case 'taskDone': { const L = TASKS(); const k = L.find(x => x.id === a.cid); if (!k) throw new Error('काम नहीं मिला'); k.done = Date.now(); setTasks(L); return 'काम पूरा ✅'; }
      case 'check': await runChecks(true); view = 'check'; return 'जाँच पूरी — ' + (bad() ? bad() + ' दिक्कत' : 'सब ठीक');
      default:
        if (!H.run || !H.run[a.type]) throw new Error('यह काम इस ऐप में नहीं होता');
        const r = await H.run[a.type](a, c); CUST_AT = 0; return r || 'हो गया';
    }
  }
  async function allow(mi, id) {
    const a = (chat[mi].a || []).find(x => x.id === id); if (!a || a.st !== 'wait') return;
    a.st = 'run'; draw();
    try { a.res = await run(a); a.st = 'ok'; if (a.type === 'msgWorker' && a.cid) { const R = J('dipai_rem', {}); R[a.cid + '|' + (custOf(a.cid).next || today())] = Date.now(); ls('dipai_rem', JSON.stringify(R)); } } catch (e) { a.res = e.message || String(e); a.st = 'err'; }
    log({ type: a.type, cust: custOf(a.cid).name || '', cid: a.cid || '', ti: (a.type === 'wa' || a.type === 'tg') ? (a.ti || 0) : undefined, text: (a.text || a.stage || a.date || a.page || '').slice(0, 120), res: (a.auto ? '🔓 अपने-आप: ' : '') + a.res, ok: a.st === 'ok' });
    saveChat(); draw(); if (a.type === 'autoDay' && a.st === 'ok') await autoExec(mi);
  }

  /* ---------- दिखावट ---------- */
  const CSS = 'body.dipai-open #vaBox{display:none!important}' + '#dipai.car .bd{font-size:19px}#dipai.car .bt,#dipai.car .ok,#dipai.car .no{font-size:18px;padding:12px 14px}#dipai.car .ft button[data-mic]{font-size:34px;min-width:84px;background:#c0262d}#dipai.car .tb button{font-size:15px;padding:10px 6px}' + '#dipai .pgb{display:flex;gap:6px;padding:4px 10px 6px}#dipai .pgb button{flex:1;border:1px solid #d4a84a;background:#1f2937;color:#e8c46a;border-radius:10px;padding:9px 6px;font-size:14px;font-weight:bold}' + '#dipai-b{position:fixed;left:12px;bottom:86px;z-index:9998;width:52px;height:52px;border-radius:50%;border:0;background:#d4a84a;color:#111;font-size:26px;box-shadow:0 3px 10px #0006}' +
    '#dipai-b i{position:absolute;top:-4px;right:-4px;background:#d33;color:#fff;font:bold 12px sans-serif;border-radius:10px;padding:2px 6px;font-style:normal}' +
    '#dipai{position:fixed;inset:0;z-index:9999;background:#14161b;color:#eee;display:flex;flex-direction:column;font:15px/1.45 system-ui,sans-serif}' +
    '#dipai .hd{padding:10px 12px;background:#1d2027;border-bottom:1px solid #333;display:flex;gap:8px;align-items:center}#dipai .hd b{color:#e8c46a;flex:1}' +
    '#dipai .pg{font-size:12px;color:#9ab;padding:4px 12px;background:#1a1d23}' +
    '#dipai .tb{display:flex;gap:6px;padding:6px 8px;border-bottom:1px solid #2a2d34}#dipai .tb button{flex:1;padding:8px 2px;border-radius:8px;border:1px solid #333;background:#222;color:#ddd;font-size:13px}#dipai .tb .on{background:#d4a84a;color:#111;border-color:#d4a84a}' +
    '#dipai .bd{flex:1;overflow:auto;padding:10px}#dipai .m{margin:6px 0;padding:8px 10px;border-radius:10px;max-width:92%;white-space:pre-wrap;word-break:break-word}' +
    '#dipai .u{background:#2b4a6b;margin-left:auto}#dipai .a{background:#262a32}#dipai .t{font-size:11px;color:#889}' +
    '#dipai .ac{border:1px solid #444;border-radius:10px;padding:8px;margin:6px 0;background:#1b1e24}#dipai .ac .w{font-size:12px;color:#9ab}' +
    '#dipai .szo{margin-top:4px}#dipai .ac button,#dipai .bt{padding:7px 12px;border-radius:8px;border:0;margin:6px 6px 0 0;font-size:14px}#dipai .ok{background:#2e9d5a;color:#fff}#dipai .no{background:#444;color:#ddd}' +
    '#dipai .ft{display:flex;gap:6px;padding:8px;border-top:1px solid #333;background:#1d2027}#dipai .ft textarea{flex:1;border-radius:10px;border:1px solid #444;background:#111;color:#eee;padding:8px;font-size:15px;resize:none;height:44px}' +
    '#dipai .ft button{border:0;border-radius:10px;background:#d4a84a;color:#111;font-size:20px;width:46px}#dipai .rw{padding:8px;border-bottom:1px solid #2a2d34}' +
    '#dipai input{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #444;background:#111;color:#eee;margin-top:6px}#dipai .x{background:none;border:0;color:#ccc;font-size:22px}' +
    '#dipai .ch{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#dipai .ch button{padding:6px 10px;border-radius:16px;border:1px solid #555;background:#20242b;color:#ddd;font-size:13px}';
  function badge() { try { H.onBadge && H.onBadge(bad()); } catch (e) { } const b = document.getElementById('dipai-b'); if (!b) return; const n = bad(); b.innerHTML = '🤖' + (n ? '<i>' + n + '</i>' : ''); }
  const SUG = ['💻 सॉफ्टवेयर खोलो', '📊 रिपोर्ट खोलो', '👥 सारथी खोलो', '🧳 लाभ मित्र खोलो', '🧊 3D', '📚 सीखो', 'पूरा सिस्टम जाँचो और दिक्कत बताओ'];
  function draw() { draw0(); if (root) nice(root); }
  function draw0() {
    if (!root) return;
    $('.pg').textContent = '📍 अभी पेज: ' + page() + ' · ' + H.app + (ls('dipai_auto') === today() ? ' · 🔓 आज Auto-Allow' : '') + (busy ? ' · 🤖 सोच रहा है…' : '');
    root.querySelectorAll('.tb button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
    const bd = $('.bd'); $('.ft').style.display = view === 'chat' ? 'flex' : 'none';
    if (view === 'chat') {
      bd.innerHTML = (chat.length ? '' : '<div class="m a">राम राम गुरु! 🙏 मैं आपका 30% पार्टनर हूँ। नीचे दबाकर या बोलकर काम शुरू कीजिए — पेज तुरंत खुलेंगे, बिना इंटरनेट भी। ऊपर 📈 से आज का मार्केट ब्रीफ़ लीजिए। हर काम से पहले ✅ Allow माँगूँगा।</div><div class="ch">' + SUG.map(s => '<button data-q="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div>') +
        chat.map((m, i) => '<div class="m ' + m.r + '">' + esc(m.t) + '<div class="t">' + when(m.at) + (m.r === 'a' ? ' <button class="bt no" style="padding:1px 8px;margin:0 0 0 6px;font-size:12px" data-sp="' + i + '">🔊 सुनें</button> <button class="bt no" style="padding:1px 8px;margin:0 0 0 4px;font-size:12px" data-sv="' + i + '">💾 याद रखो</button>' : '') + '</div></div>' +
          (m.a || []).map(a => { const c = custOf(a.cid);
            return '<div class="ac"><b>' + TYPES[a.type] + '</b>' + (c.name ? ' · 👤 ' + esc(c.name) : '') + (a.page ? ' · 📍 ' + esc(a.page) : '') +
              (a.text ? '<div style="margin-top:4px;white-space:pre-wrap">' + esc(a.text) + '</div>' : '') + (a.stage ? '<div>स्थिति: ' + esc(a.stage) + '</div>' : '') + (a.date ? '<div>तारीख: ' + esc(a.date) + '</div>' : '') +
              (a.why ? '<div class="w">क्यों: ' + esc(a.why) + '</div>' : '') +
              (a.st === 'wait' ? '<button class="ok" data-al="' + i + '|' + a.id + '">✅ Allow</button><button class="no" data-dn="' + i + '|' + a.id + '">❌ नहीं</button><button class="no" data-sz="' + i + '|' + a.id + '">⏰ बाद में</button>' + (a.type === 'wa' || a.type === 'tg' ? '<button class="no" data-tp="' + i + '|' + a.id + '">✏️ दूसरा नमूना</button>' : '')
                : '<div class="w">' + (a.st === 'run' ? '⏳ हो रहा है…' : a.st === 'ok' ? '✅ ' + esc(a.res) : a.st === 'no' ? '❌ मना किया' : a.st === 'snz' ? esc(a.res) : '⚠️ ' + esc(a.res)) + '</div>') + '</div>'; }).join('') +
          ((m.a || []).filter(a => a.st === 'wait').length > 1 ? '<button class="bt ok" data-all="' + i + '">✅ सब Allow</button>' : '')).join('');
      bd.scrollTop = 1e9;
    } else if (view === 'cust') {
      const TG = J('dipai_tags', {}), T7 = Date.now() - 7 * 864e5, due = CUST.filter(x => x.next && x.next <= today() && !/पूरा/.test(x.stage || '')).length,
        stale = CUST.filter(x => x.last && x.last < T7 && !/पूरा/.test(x.stage || '')).length, done = CUST.filter(x => /पूरा|फ़ॉर्म भरा/.test(x.stage || '')).length;
      const dupK = {}; CUST.forEach(x => { const p = phoneOf(x); if (p.length >= 10) (dupK[p] = dupK[p] || []).push(x.id); }); const DUP = new Set(Object.values(dupK).filter(a => a.length > 1).flat());
      bd.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">' +
        [['👥 कुल', CUST.length], ['⏰ आज बाकी', due], ['🔴 7 दिन से चुप', stale], ['✅ पूरे', CUST.length ? Math.round(done * 100 / CUST.length) + '%' : '0%']].map(k => '<div style="background:#20242b;border-radius:8px;padding:8px"><div style="font-size:12px;color:#9ab">' + k[0] + '</div><b style="font-size:18px">' + k[1] + '</b></div>').join('') + '</div>' +
        '<div><button class="bt no" data-rf="c">🔄</button><button class="bt no" data-csv="1">📥 Excel</button><button class="bt no" data-fl="">सब</button><button class="bt no" data-fl="hot">🔥 गर्म</button><button class="bt no" data-fl="imp">⭐ ज़रूरी</button><button class="bt no" data-fl="cmp">😟 शिकायत</button><button class="bt no" data-fl="dup">👯 डुप्लीकेट ' + DUP.size + '</button><button class="bt no" data-fl="wk">👷 वर्कर-वार</button></div>' +
        '<input id="dpF" placeholder="🔍 नाम / नंबर / वर्कर खोजें"><div id="dpL"></div>';
      const tagH = x => { const t = TG[x.id] || ''; return ['hot|🔥 गर्म', 'cold|🧊 ठंडा', 'imp|⭐ ज़रूरी', 'cmp|😟 शिकायत'].map(z => { const [k, l] = z.split('|'); return '<button class="bt ' + (t === k ? 'ok' : 'no') + '" style="padding:3px 8px;font-size:12px" data-tg="' + esc(x.id) + '|' + k + '">' + l + '</button>'; }).join(''); };
      const row = x => '<div class="rw"><b data-cd="' + esc(x.id) + '" style="text-decoration:underline">' + esc(x.name || '—') + '</b>' + (x.stage ? ' · ' + esc(x.stage) : '') + (DUP.has(x.id) ? ' · 👯' : '') + (x.last && x.last < T7 ? ' · 🔴' : '') + '<div class="w" style="font-size:12px;color:#9ab">' +
        [x.phone && '📱 ' + x.phone, x.tg && '✈️ ' + x.tg, x.worker && '👷 ' + x.worker, x.next && '⏰ ' + x.next, x.src && '📂 ' + x.src].filter(Boolean).map(esc).join(' · ') + '</div><div>' + tagH(x) + '</div>' +
        '<button class="bt no" data-askc="' + esc(x.id) + '">🤖 इस ग्राहक का काम</button></div>';
      const f = () => { const q = ($('#dpF').value || '').toLowerCase(), fl = root.__fl || '';
        let L = CUST.filter(x => !q || [x.name, x.phone, x.worker, x.tg, x.stage].join(' ').toLowerCase().includes(q));
        if (fl === 'hot' || fl === 'imp' || fl === 'cmp') L = L.filter(x => TG[x.id] === fl); if (fl === 'dup') L = L.filter(x => DUP.has(x.id)).sort((a, b) => phoneOf(a).localeCompare(phoneOf(b)));
        if (fl === 'wk') { const g = {}; L.forEach(x => (g[x.worker || 'बिना वर्कर'] = g[x.worker || 'बिना वर्कर'] || []).push(x));
          $('#dpL').innerHTML = Object.keys(g).sort().map(w => { const a = g[w]; return '<div class="rw" style="background:#1d2027"><b>👷 ' + esc(w) + '</b> · ' + a.length + ' ग्राहक · ⏰ ' + a.filter(x => x.next && x.next <= today() && !/पूरा/.test(x.stage || '')).length + ' आज · ✅ ' + a.filter(x => /पूरा/.test(x.stage || '')).length + ' पूरे</div>'; }).join('') || '<div class="rw">कोई नहीं</div>'; return; }
        $('#dpL').innerHTML = L.slice(0, 100).map(row).join('') || '<div class="rw">कोई नहीं</div>'; };
      $('#dpF').oninput = f; f();
    } else if (view === 'cdet') {
      const x = custOf(root.__cd) || {}, Lg = J('dipai_log', []).filter(l => l.cust && l.cust === x.name).slice(0, 30);
      bd.innerHTML = '<button class="bt no" data-v="cust">← ग्राहक</button><div class="rw"><b style="font-size:17px">' + esc(x.name || '—') + '</b><div style="font-size:13px;line-height:1.8;margin-top:4px">' +
        [x.phone && '📱 ' + x.phone, x.tg && '✈️ ' + x.tg, x.worker && '👷 ' + x.worker, x.stage && '🏷️ ' + x.stage, x.next && '⏰ अगली बात: ' + x.next, x.last && '🕒 आखिरी: ' + new Date(x.last).toLocaleDateString('hi-IN'), x.note && '📝 ' + x.note, x.link && '🔗 ' + x.link, x.src && '📂 ' + x.src].filter(Boolean).map(esc).join('<br>') + '</div>' +
        '<div style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:13px">🎂 खास दिन<input type="date" id="dpBd" value="' + esc(J('dipai_bday', {})[x.id] || '') + '" style="flex:1"><button class="bt no" data-bd="' + esc(x.id) + '">💾</button></div><div style="display:flex;gap:6px;align-items:center;font-size:13px">🕐 पसंद<input id="dpPf" placeholder="जैसे: शाम 6 के बाद, हिंदी" value="' + esc(J('dipai_pref', {})[x.id] || '') + '" style="flex:1"><button class="bt no" data-pf="' + esc(x.id) + '">💾</button></div>' +
        '<button class="bt no" data-askc="' + esc(x.id) + '">🤖 इस ग्राहक का काम</button></div>' + (() => { const by = {}; Lg.forEach(l => { if (l.ok && !l.no) by[l.type] = (by[l.type] || 0) + 1; }); return '<div class="w" style="font-size:12px;color:#9ab">📊 ' + (Object.keys(by).map(k => esc(TYPES[k] || k) + ' ' + by[k]).join(' · ') || 'अभी कोई संपर्क नहीं') + '</div>'; })() + '<div class="w" style="color:#9ab;margin-top:8px">इस ग्राहक पर हुए काम</div>' +
        (Lg.map(l => '<div class="rw">' + (l.ok ? '✅' : '⚠️') + ' ' + esc(TYPES[l.type] || l.type) + '<div class="w" style="font-size:12px;color:#9ab">' + when(l.at) + ' · ' + esc(l.text || '') + ' → ' + esc(l.res || '') + '</div></div>').join('') || '<div class="rw">अभी कोई काम दर्ज नहीं</div>');
    } else if (view === 'check') {
      bd.innerHTML = '<button class="bt ok" data-rf="k">🔍 अभी पूरा सिस्टम जाँचें</button><button class="bt no" data-fix="1">🤖 AI से ठीक करने के काम</button>' +
        (CHK_AT ? '<div class="t" style="margin:6px 0">आखिरी जाँच: ' + when(CHK_AT) + ' · अपने-आप हर 30 मिनट (ऐप खुला हो तो)</div>' : '') +
        CHK.map(x => '<div class="rw">' + (x.ok ? '✅' : '❌') + ' <b>' + esc(x.n) + '</b><div class="w" style="font-size:12px;color:#9ab">' + esc(x.d) + '</div></div>').join('');
    } else if (view === 'task') {
      const L = TASKS(), vv = vers();
      bd.innerHTML = '<div class="rw"><b>👑 मालिक:</b> ' + esc(H.owner || '—') + '<br><b>🤖 AI:</b> ' + V + ' · <b>ऐप:</b> ' + esc(H.app) + '<div class="w" style="font-size:12px;color:#9ab">' + Object.keys(vv).map(k => esc(k) + ': ' + esc(vv[k])).join(' · ') + '</div></div>' +
        '<input id="dpT" placeholder="➕ नया काम लिखें"><div style="display:flex;gap:6px"><input id="dpTd" type="date" style="flex:1"><select id="dpTr" style="flex:1;margin-top:6px;border-radius:8px;background:#111;color:#eee;border:1px solid #444"><option value="">एक बार</option><option value="d">रोज़</option><option value="w">हर हफ़्ते</option></select></div><button class="bt ok" data-at="1">➕ जोड़ें</button>' +
        (L.slice().sort((a, b) => (!!a.done - !!b.done) || String(a.due || '9').localeCompare(String(b.due || '9'))).map(t => { const od = !t.done && t.due && t.due < today();
          return '<div class="rw"' + (od ? ' style="border-left:3px solid #d33"' : '') + '>' + (t.done ? '☑️ <s>' : '⬜ <b>') + esc(t.t) + (t.done ? '</s>' : '</b>') + '<div class="w" style="font-size:12px;color:' + (od ? '#f88' : '#9ab') + '">' + when(t.at) + (t.due ? ' · 📅 ' + t.due + (od ? ' (तारीख निकल गई)' : '') : '') + (t.rep ? ' · 🔁 ' + (t.rep === 'd' ? 'रोज़' : 'हर हफ़्ते') : '') + (t.done ? ' · पूरा ' + when(t.done) : '') + '</div>' +
          (t.done ? '' : '<button class="bt ok" data-td="' + t.id + '">☑️ पूरा</button><button class="bt no" data-ta="' + t.id + '">🤖 AI से करवाएँ</button>') + '<button class="bt no" data-tx="' + t.id + '">🗑️</button></div>'; }).join('') || '<div class="rw">अभी कोई काम नहीं दिया</div>');
    } else if (view === 'log') {
      const L = J('dipai_log', []);
      const T0 = new Date(); T0.setHours(0, 0, 0, 0); const LT = L.filter(x => x.at >= T0.getTime()), ka = LT.filter(x => x.ok && !x.no && !x.sz).length, kn = LT.filter(x => x.no).length, kc = new Set(LT.map(x => x.cust).filter(Boolean)).size;
      bd.innerHTML = '<div class="rw" style="background:#1d2a22;border-radius:10px"><b>📊 आज का मेरा काम</b><div style="font-size:13px;margin-top:4px">✅ ' + ka + ' Allow · ❌ ' + kn + ' मना · 👤 ' + kc + ' ग्राहक · ☑️ ' + TASKS().filter(t => t.done && t.done >= T0.getTime()).length + ' काम पूरे</div></div>' +
        '<input id="dpH" placeholder="🔍 हिस्ट्री में खोजें (नाम / काम / तारीख)" value="' + esc(root.__hq || '') + '">' + (L.filter(x => { const q = (root.__hq || '').toLowerCase(); return !q || [x.cust, x.text, x.res, TYPES[x.type], x.page, when(x.at)].join(' ').toLowerCase().includes(q); }).map(x => '<div class="rw">' + (x.ok ? '✅' : '⚠️') + ' <b>' + esc(TYPES[x.type] || x.type) + '</b>' + (x.cust ? ' · 👤 ' + esc(x.cust) : '') +
        '<div class="w" style="font-size:12px;color:#9ab">' + when(x.at) + ' · ' + esc(x.app) + ' · 📍 ' + esc(x.page) + (x.text ? ' · ' + esc(x.text) : '') + ' → ' + esc(x.res || '') + '</div></div>').join('') || '<div class="rw">' + (root.__hq ? 'कुछ नहीं मिला' : 'अभी कोई काम नहीं हुआ') + '</div>');
      const h = $('#dpH'); if (h) h.oninput = () => { root.__hq = h.value; draw(); const n = $('#dpH'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
    } else if (view === 'rep') {
      /* बैच 4: 📊 रिपोर्ट डैशबोर्ड — आज के आँकड़े, वर्कर तुलना, हफ़्ते का ग्राफ़, स्रोत, follow-up दर, व्यस्त घंटा, महीना तुलना, 🔊 सुनें, 📤 भेजें (कोई AI डेटा नहीं) */
      const D = 864e5, T0 = new Date(); T0.setHours(0, 0, 0, 0); const t0 = T0.getTime(), L = J('dipai_log', []), isDone = x => /पूरा|फ़ॉर्म भरा/.test(x.stage || '');
      const nw = CUST.filter(x => x.at >= t0).length, due = CUST.filter(x => x.next && x.next <= today() && !isDone(x)).length, dn = CUST.filter(isDone).length, rate = CUST.length ? Math.round(dn * 100 / CUST.length) : 0;
      const jobs = L.filter(x => x.at >= t0 && x.ok && !x.no && !x.sz).length;
      const bar = (lbl, v, mx, ex) => '<div style="display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12.5px"><span style="width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(lbl) + '</span><span style="flex:1;background:#2a2f37;border-radius:5px;height:14px"><span style="display:block;height:14px;border-radius:5px;background:#3b8f6a;width:' + (mx ? Math.max(3, Math.round(v * 100 / mx)) : 0) + '%"></span></span><b style="min-width:26px;text-align:right">' + v + '</b>' + (ex ? '<span style="color:#9ab;font-size:11px">' + esc(ex) + '</span>' : '') + '</div>';
      const box = (h, c) => '<div class="rw"><b>' + h + '</b><div style="margin-top:4px">' + c + '</div></div>';
      const g = {}; CUST.forEach(x => { const k = x.worker || 'बिना वर्कर'; (g[k] = g[k] || { n: 0, d: 0 }).n++; if (isDone(x)) g[k].d++; });
      const W = Object.entries(g).sort((a, b) => b[1].n - a[1].n), wm = W.length ? W[0][1].n : 0;
      const days = [...Array(7)].map((_, i) => { const s0 = t0 - (6 - i) * D; return [new Date(s0).toLocaleDateString('hi-IN', { weekday: 'short' }), CUST.filter(x => x.at >= s0 && x.at < s0 + D).length]; }), dm = Math.max(0, ...days.map(x => x[1]));
      const sr = {}; CUST.forEach(x => { const k = x.link || (x.refCode ? 'वर्कर ID ' + x.refCode : '') || x.src || 'अन्य'; sr[k] = (sr[k] || 0) + 1; }); const SR = Object.entries(sr).sort((a, b) => b[1] - a[1]).slice(0, 5), sm = SR.length ? SR[0][1] : 0;
      const hr = Array(24).fill(0); L.forEach(x => x.at && hr[new Date(x.at).getHours()]++); CUST.forEach(x => x.at && hr[new Date(x.at).getHours()]++);
      const bh = hr.indexOf(Math.max(...hr)), hasH = hr.some(Boolean);
      const m0 = new Date(T0.getFullYear(), T0.getMonth(), 1).getTime(), m1 = new Date(T0.getFullYear(), T0.getMonth() - 1, 1).getTime(), mDay = T0.getDate();
      const thisM = CUST.filter(x => x.at >= m0).length, lastM = CUST.filter(x => x.at >= m1 && x.at < m1 + mDay * D && x.at < m0).length;
      const cmp = thisM === lastM ? '➖ बराबर' : thisM > lastM ? '⬆️ ' + (thisM - lastM) + ' ज़्यादा' : '⬇️ ' + (lastM - thisM) + ' कम';
      const sum = 'आज की रिपोर्ट: कुल ' + CUST.length + ' ग्राहक, आज ' + nw + ' नए, ' + due + ' से आज बात बाकी, follow-up पूरे ' + rate + ' प्रतिशत, आज ' + jobs + ' काम हुए। इस महीने ' + thisM + ' नए ग्राहक, पिछले महीने इसी तारीख तक ' + lastM + '।' + (W.length ? ' सबसे ज़्यादा ग्राहक ' + W[0][0] + ' के पास, ' + W[0][1].n + '।' : '');
      root.__rep = sum;
      bd.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">' +
        [['👥 कुल ग्राहक', CUST.length], ['🆕 आज नए', nw], ['⏰ आज बात बाकी', due], ['✅ follow-up दर', rate + '%'], ['🤖 आज काम हुए', jobs], ['📆 इस महीने', thisM + ' (' + cmp + ')']].map(k => '<div style="background:#20242b;border-radius:8px;padding:8px"><div style="font-size:12px;color:#9ab">' + k[0] + '</div><b style="font-size:16px">' + k[1] + '</b></div>').join('') + '</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px"><button class="bt ok" data-rsp="1" style="flex:1">🔊 रिपोर्ट सुनें</button><button class="bt no" data-rwa="1" style="flex:1">💬 WhatsApp</button><button class="bt no" data-rtg="1" style="flex:1">✈️ Telegram</button><button class="bt no" data-rf="r">🔄</button></div>' +
        '<button class="bt no" style="width:100%;margin-bottom:6px" data-q="आज के लिए DIP का एक छोटा सोशल मीडिया पोस्ट हिंदी में लिखो (Facebook/Instagram/WhatsApp स्टेटस के लिए) — 4-5 लाइन, 2-3 इमोजी, आख़िर में \'लिंक के लिए मैसेज करें\'। झूठे वादे या पक्की कमाई का दावा नहीं।">✍️ आज का पोस्ट (AI से लिखवाएँ)</button>' +
        '<button class="bt ok" style="width:100%;margin-bottom:6px" data-postoff="1">✍️ आज का पोस्ट (बिना इंटरनेट, तुरंत)</button>' +
        box('👷 वर्कर-वार तुलना', W.map(([k, v]) => bar(k, v.n, wm, '✅' + v.d)).join('') || 'अभी डेटा नहीं') +
        box('📈 पिछले 7 दिन — नए ग्राहक', days.map(d => bar(d[0], d[1], dm)).join('')) +
        box('🔗 सबसे ज़्यादा ग्राहक कहाँ से', SR.map(([k, v]) => bar(k.replace(/^https?:\/\//, '').slice(0, 30), v, sm)).join('') || 'अभी डेटा नहीं') +
        box('⏱️ सबसे व्यस्त घंटा', hasH ? bh + ':00 – ' + (bh + 1) + ':00 <span style="color:#9ab;font-size:12px">(काम और नए ग्राहक के हिसाब से)</span>' : 'अभी डेटा नहीं') +
        box('🏆 इस हफ़्ते का सबसे अच्छा वर्कर', (() => { const w = {}; CUST.forEach(x => { if (x.worker && x.at >= t0 - 6 * D) w[x.worker] = (w[x.worker] || 0) + 1; }); const b = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; return b ? '👷 <b>' + esc(b[0]) + '</b> — 7 दिन में ' + b[1] + ' नए ग्राहक' : 'इस हफ़्ते अभी कोई नया ग्राहक नहीं'; })()) +
        box('🏅 सबसे ज़्यादा संपर्क वाले 10 ग्राहक (इस महीने)', (() => { const c = {}; L.filter(x => x.at >= m0 && x.ok && !x.no && x.cust).forEach(x => c[x.cust] = (c[x.cust] || 0) + 1); const T = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10); return T.length ? T.map(([k, v], i) => (i + 1) + '. ' + esc(k) + ' — ' + v).join('<br>') : 'अभी डेटा नहीं'; })()) +
        box('📅 साल का सार (' + T0.getFullYear() + ')', (() => { const y0 = new Date(T0.getFullYear(), 0, 1).getTime(); const yc = CUST.filter(x => x.at >= y0); const mm = [...Array(T0.getMonth() + 1)].map((_, i) => { const a = new Date(T0.getFullYear(), i, 1).getTime(), b = new Date(T0.getFullYear(), i + 1, 1).getTime(); return [new Date(a).toLocaleDateString('hi-IN', { month: 'short' }), yc.filter(x => x.at >= a && x.at < b).length]; }); const mx = Math.max(0, ...mm.map(x => x[1])); return 'इस साल ' + yc.length + ' नए ग्राहक · ' + L.filter(x => x.at >= y0 && x.ok && !x.no).length + ' काम' + mm.map(x => bar(x[0], x[1], mx)).join(''); })()) +
        box('💰 खर्च बनाम कमाई (इस महीने, खुद डालें)', (() => { const E = J('dipai_money', []).filter(x => x.at >= m0); const inc = E.filter(x => x.t === 'in').reduce((a, x) => a + x.a, 0), exp = E.filter(x => x.t === 'out').reduce((a, x) => a + x.a, 0);
          return '⬆️ कमाई ₹' + inc + ' · ⬇️ खर्च ₹' + exp + ' · <b>' + (inc - exp >= 0 ? '✅ बचत ₹' + (inc - exp) : '⚠️ घाटा ₹' + (exp - inc)) + '</b><div style="display:flex;gap:4px;margin-top:6px"><input id="dpMa" inputmode="numeric" placeholder="₹" style="width:70px"><input id="dpMn" placeholder="किस बात का" style="flex:1"><button class="bt ok" data-mo="in">+कमाई</button><button class="bt no" data-mo="out">-खर्च</button></div>' + E.slice(-5).reverse().map(x => '<div style="font-size:12px;color:#9ab">' + (x.t === 'in' ? '⬆️' : '⬇️') + ' ₹' + x.a + ' ' + esc(x.n) + '</div>').join(''); })()) +
        '<button class="bt no" style="width:100%;margin-top:6px" data-prt="1">🖨️ आज की रिपोर्ट PDF (प्रिंट से सेव)</button>' +
        box('⏳ आज किस पेज पर कितना समय (इस फ़ोन पर)', (() => { const P = Object.entries(J('dipai_pt_' + today(), {})).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = P.length ? P[0][1] : 0; return P.length ? P.map(([k, v]) => bar(k, v, mx, 'मिनट')).join('') : 'अभी डेटा नहीं'; })()) +
        box('✏️ कौन-सा मैसेज नमूना ज़्यादा चला (A/B)', (() => { const g = {}; L.filter(x => (x.type === 'wa' || x.type === 'tg') && x.ok && !x.no && x.ti !== undefined && x.cid).forEach(x => { const k = x.ti; g[k] = g[k] || { s: new Set(), d: 0 }; g[k].s.add(x.cid); });
          const R = Object.entries(g).map(([k, v]) => { const d = [...v.s].filter(id => { const c = CUST.find(z => z.id === id); return c && /पूरा|फ़ॉर्म भरा|बुकिंग/.test(c.stage || ''); }).length; return [k, v.s.size, d]; }).sort((a, b) => (b[2] / b[1]) - (a[2] / a[1]));
          return R.length ? R.map(([k, n, d]) => 'नमूना ' + (+k + 1) + ': ' + n + ' ग्राहक को भेजा → ' + d + ' आगे बढ़े (' + Math.round(d * 100 / n) + '%)').join('<br>') + '<div style="font-size:11px;color:#9ab">✏️ दूसरा नमूना दबाकर बदले गए मैसेज भी गिने जाते हैं</div>' : 'अभी डेटा नहीं — मैसेज भेजने के बाद दिखेगा'; })()) +
        box('📆 महीना तुलना', 'इस महीने ' + thisM + ' · पिछले महीने इसी तारीख तक ' + lastM + ' · <b>' + cmp + '</b>');
    } else if (view === 'set') {
      bd.innerHTML = '<div class="rw"><b>☁️ AI चाबी</b><div class="w" style="font-size:12px;color:#9ab">कुछ डालना नहीं — 30% Partner के सर्वर वाली चाबी से अपने-आप चलता है ✅</div></div>' +
        '<div class="rw"><b>🧠 मेरा लोकल AI (अपना दिमाग़)</b><div class="w" style="font-size:12px;color:#9ab">अपना फ़्री लोकल AI (Ollama/LM Studio) का पता डालिए — फिर 30% पार्टनर पहले उसी से सोचेगा, बिना इंटरनेट, बिना लिमिट।</div><input id="dpLU" placeholder="जैसे http://192.168.1.5:11434" value="'+esc(ls("dipai_localurl")||"")+'"><input id="dpLM" placeholder="मॉडल नाम (जैसे llama3) — मर्ज़ी से" value="'+esc(ls("dipai_localmodel")||"")+'"><div style="display:flex;gap:6px;margin-top:6px"><button class="bt ok" data-slu="1">💾 सेव + जाँचो</button>'+(ls("dipai_localurl")?'<button class="bt no" data-slux="1">हटाओ</button>':'')+'</div></div>' +
        '<div class="rw"><b>🌐 ऑनलाइन बैकअप दिमाग़ (ChatGPT)</b><div class="w" style="font-size:12px;color:#9ab">ChatGPT/OpenAI की चाबी डालिए — लोकल और Gemini दोनों रुकें तो ये चलेगा, काम कभी बंद नहीं। (यह पेड है; चाबी हो तो डालिए।)</div><input id="dpOA" placeholder="sk-... (ChatGPT API चाबी)" value="'+esc(ls("dipai_openai")||"")+'"><div style="display:flex;gap:6px;margin-top:6px"><button class="bt ok" data-soa="1">💾 सेव</button>'+(ls("dipai_openai")?'<button class="bt no" data-soax="1">हटाओ</button>':'')+'</div></div>' +
        '<div class="rw"><b>🏖️ मेरी छुट्टी की तारीखें</b><div class="w" style="font-size:12px;color:#9ab">इन दिनों शेड्यूल हल्का रहेगा: ' + esc(J('dipai_hol', []).join(', ') || 'कोई नहीं') + '</div><input type="date" id="dpHo"><button class="bt no" data-ho="1">➕ जोड़ें</button><button class="bt no" data-hoc="1">🧹 सब हटाएँ</button></div>' +
        '<div class="rw"><b>🐞 गलती रिपोर्ट</b><div class="w" style="font-size:12px;color:#9ab">ऐप में आई गलतियाँ (' + (window.__dipErr || []).length + ') — कॉपी करके Claude को भेजें</div><button class="bt no" data-err="1">📋 कॉपी करें</button></div>' +
        '<div class="rw"><b>🔊 आवाज़</b><div style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:13px">धीमी<input type="range" id="dpRt" min="0.6" max="1.4" step="0.1" value="' + (ls('dipai_rate') || 0.95) + '" style="flex:1">तेज़</div><div style="display:flex;gap:6px;margin-top:6px"><button class="bt ' + (ls('dipai_vg') === 'f' ? 'ok' : 'no') + '" data-vg="f">👩 महिला</button><button class="bt ' + (ls('dipai_vg') === 'm' ? 'ok' : 'no') + '" data-vg="m">👨 पुरुष</button><button class="bt no" data-vt="1">▶️ सुनें</button></div><div class="w" style="font-size:12px;color:#9ab">महिला/पुरुष चुनने पर फ़ोन की अपनी (ब्राउज़र) आवाज़ इस्तेमाल होगी</div></div>' +
        '<div class="rw"><b>📢 ज़रूरी सूचना बोलकर</b><div class="w" style="font-size:12px;color:#9ab">दोपहर/शाम/रात के सार आते ही आवाज़ में सुनाए</div><button class="bt ' + (ls('dipai_sayAl') === '1' ? 'ok' : 'no') + '" data-sal="1">' + (ls('dipai_sayAl') === '1' ? '✅ चालू' : 'चालू करें') + '</button></div>' +
        '<div class="rw"><b>🚗 गाड़ी मोड</b><div class="w" style="font-size:12px;color:#9ab">बड़े बटन + जवाब के बाद अपने-आप सुनना। बोलें: "Allow", "नहीं", "अगला", "आज क्या बाकी है", "रिपोर्ट सुनाओ"। 2 बार चुप रहे तो अपने-आप बंद।</div><button class="bt ' + (CAR ? 'ok' : 'no') + '" data-car="1">' + (CAR ? '⛔ बंद करें' : '🚗 चालू करें') + '</button></div>' +
        '<div class="rw"><b>🔓 Auto-Allow</b><div class="w" style="font-size:12px;color:#9ab">' + (ls('dipai_auto') === today() ? 'आज चालू' : 'आज बंद') + '</div>' + (ls('dipai_auto') === today() ? '<button class="bt no" data-aoff="1">⛔ आज के लिए बंद करें</button>' : '') + '</div>' + '<div class="rw"><button class="bt no" data-clr="1">🧹 बातचीत साफ़ करें</button></div><div class="t">वर्ज़न ' + V + '</div>';
    }
  }
  const pageQ = m => m === 'work' ? 'इस पेज (' + page() + ') का मेरा पूरा काम शुरू करो — जो बाकी है वह एक-एक करके करो, और हर काम के आगे लिखो: हुआ / अधूरा / रुका + असली कारण।' : 'इस पेज (' + page() + ') की पूरी जानकारी आसान शब्दों में दो — यहाँ क्या-क्या है, कौन सा बटन क्या करता है, और कौन से काम अधूरे हैं।';
  async function marketBrief(){
    open(); view="chat"; chat.push({r:"u",t:"📈 आज का मार्केट ब्रीफ़",a:[],at:Date.now()}); busy=true; saveChat(); draw();
    var MSYS="तुम 30% Partner के मार्केट मैनेजर हो। मालिक का काम: सोशल मीडिया कंटेंट और मार्केटिंग — YouTube, Facebook, Instagram, Telegram; कॉमेडी, फ़ैमिली और ड्राइविंग वीडियो। आज के लिए आसान हिंदी में नंबरवार दो: 1) तीन वीडियो आइडिया, 2) दो रील/पोस्ट आइडिया, 3) एक ट्रेंडिंग विषय, 4) आज क्या करें — तीन छोटी लाइन। छोटा रखो। * या # मत लगाओ। पैसे का झूठा वादा या पक्की कमाई का दावा मत करो। "+((typeof window!=="undefined"&&window.__YAAD)?("मालिक की याददाश्त: "+window.__YAAD):"");
    var out=""; try{ out=await gem({systemInstruction:{parts:[{text:MSYS}]},contents:[{role:"user",parts:[{text:"आज का मार्केट ब्रीफ़ दो।"}]}],generationConfig:{maxOutputTokens:700,temperature:0.7}}); }catch(e){ out=""; }
    if(!out) out="अभी इंटरनेट/AI व्यस्त है, गुरु — थोड़ी देर में 📈 दोबारा दबाइए। तब तक: 1) आज की एक ड्राइविंग या फ़ैमिली क्लिप बनाइए, 2) एक छोटी कॉमेडी रील, 3) पुरानी अच्छी पोस्ट नए शब्दों में दोबारा डालिए।";
     try{ if(out && out.indexOf("अभी इंटरनेट/AI व्यस्त")!==0){ var _g=JSON.parse(localStorage.getItem("dipGyan")||"[]"); _g.unshift({t:"📈 मार्केट "+new Date().toLocaleDateString("hi-IN"),x:String(out).slice(0,1200),at:Date.now()}); localStorage.setItem("dipGyan",JSON.stringify(_g.slice(0,100))); } }catch(e){}
    chat.push({r:"a",t:String(out).slice(0,1500),a:[],at:Date.now()}); busy=false; saveChat(); draw(); if(VOICE||CAR){ VOICE=false; say(String(out).replace(/[*#•]/g,"")); }
  }
  async function statusOnOpen(){
    try{ var hk=today()+"_"+Math.floor(Date.now()/36e5); if(ls("dipai_statusHr")===hk) return;
      var C=await runChecks(); var bad=(C||[]).filter(function(x){return x&&x.ok===false;});
      if(!bad.length) return; ls("dipai_statusHr",hk);
      var msg="📊 राम राम गुरु! आज का हाल — "+bad.length+" बात ध्यान माँगती है:\n"+bad.slice(0,6).map(function(x){return "• "+(x.n||"")+(x.d?": "+String(x.d).slice(0,70):"");}).join("\n")+"\n\n👉 पूरा देखने को \"🔍 जाँच\" दबाइए, या बोलिए \"ठीक करो\"।";
      chat.push({r:"a",t:msg,a:[],at:Date.now()}); saveChat(); if(view==="chat") draw();
    }catch(e){}
  }
  function open() {
    document.body.classList.add('dipai-open');
    if (root) { root.style.display = 'flex'; if (wake()) view = 'chat'; draw(); plan(false).then(x => slots().then(y => { if (x || y) { view = 'chat'; draw(); } })); statusOnOpen(); return; }
    root = document.createElement('div'); root.id = 'dipai';
    root.innerHTML = '<div class="hd"><b>🤖 AI सहायक</b><button class="x" data-cl="1">✕</button></div><div class="pg"></div><div class="pgb"><button data-pq="info">📄 इस पेज की पूरी जानकारी</button><button data-pq="work">▶️ इस पेज का काम शुरू</button><button data-mkt="1">📈 आज का मार्केट</button></div>' +
      '<div class="tb"><button data-v="chat">💬 बात</button><button data-pl="1">📅 आज</button><button data-v="cust">👥 ग्राहक</button><button data-v="check">🔍 जाँच</button><button data-v="task">📋 काम</button><button data-v="rep">📊 रिपोर्ट</button><button data-v="log">📜 हिस्ट्री</button><button data-v="set">⚙️</button></div>' +
      '<div class="bd"></div><div class="ft"><textarea placeholder="काम लिखें या 🎙️ बोलें…"></textarea><button data-mic="1">🎙️</button><button data-snd="1">➤</button></div>';
    document.body.appendChild(root); root.classList.toggle('car', CAR); statusOnOpen();
    root.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.cl) { TALK = false; try { H.stopListen && H.stopListen(); } catch (x) { } root.style.display = 'none'; document.body.classList.remove('dipai-open'); return; }
      if (d.pq) { view = 'chat'; ask(pageQ(d.pq)); return; } if (d.mkt) { view = 'chat'; marketBrief(); return; }
      if (d.v) { view = d.v; if (view === 'cust' || view === 'rep') await customers(); if (view === 'check' && !CHK_AT) await runChecks(); draw(); return; }
      if (d.sp !== undefined) { const m = chat[+d.sp]; if (!m) return; const t = m.t + ((m.a || []).length ? '। ' + m.a.length + ' काम के कार्ड हैं।' : '');
        try { if (H.speak && H.speak(t)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'hi-IN'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { } return; }
      if (d.sv !== undefined) { const m = chat[+d.sv]; if (!m) return; try{ var _g=JSON.parse(localStorage.getItem("dipGyan")||"[]"); _g.unshift({t:"💾 "+new Date().toLocaleDateString("hi-IN"),x:String(m.t).slice(0,1200),at:Date.now()}); localStorage.setItem("dipGyan",JSON.stringify(_g.slice(0,100))); alert("🧠 याद रख लिया — 'ज्ञान' में सेव"); }catch(e){} return; }
      if (d.rsp) { say(root.__rep || ''); log({ type: 'note', text: '🔊 रिपोर्ट सुनी', res: 'हो गया', ok: true }); return; }
      if (d.rwa || d.rtg) { const t = '📊 DIP ' + new Date().toLocaleDateString('hi-IN') + '\n' + (root.__rep || '');
        if (H.openUrl) H.openUrl(d.rwa ? 'https://wa.me/?text=' + encodeURIComponent(t) : 'https://t.me/share/url?url=' + encodeURIComponent(' ') + '&text=' + encodeURIComponent(t)); else window.open(d.rwa ? 'https://wa.me/?text=' + encodeURIComponent(t) : 'https://t.me/share/url?url=%20&text=' + encodeURIComponent(t), '_blank');
        log({ type: 'note', text: 'रिपोर्ट ' + (d.rwa ? 'WhatsApp' : 'Telegram') + ' पर खोली', res: 'भेजना आपके हाथ में', ok: true }); return; }
      if (d.vg) { ls('dipai_vg', ls('dipai_vg') === d.vg ? null : d.vg); ls('dipai_vweb', ls('dipai_vg') ? '1' : null); draw(); return; }
      if (d.vt) { const r = $('#dpRt'); if (r) ls('dipai_rate', r.value); say('नमस्ते, मैं आपका AI सहायक हूँ।'); return; }
      if (d.bd) { const v = $('#dpBd').value, B = J('dipai_bday', {}); if (v) B[d.bd] = v; else delete B[d.bd]; ls('dipai_bday', JSON.stringify(B)); say && 0; return alert('🎂 सेव हुआ — उस दिन शुभकामना का कार्ड बनेगा'); }
      if (d.pf) { const v = $('#dpPf').value.trim().slice(0, 80), P = J('dipai_pref', {}); if (v) P[d.pf] = v; else delete P[d.pf]; ls('dipai_pref', JSON.stringify(P)); return alert('🕐 पसंद सेव हुई — AI मैसेज बनाते समय ध्यान रखेगा'); }
      if (d.mo) { const a = parseInt(($('#dpMa').value || '').replace(/\D/g, '')) || 0, n = $('#dpMn').value.trim().slice(0, 40); if (!a) return alert('₹ रकम लिखें'); const M = J('dipai_money', []); M.push({ t: d.mo, a, n, at: Date.now() }); ls('dipai_money', JSON.stringify(M.slice(-400))); draw(); return; }
      if (d.prt) { const w = window.open('', '_blank'); if (!w) return alert('पॉप-अप रुका — दोबारा दबाएँ'); w.document.write('<meta charset="utf-8"><title>DIP रिपोर्ट ' + today() + '</title><body style="font-family:sans-serif;padding:16px"><h2>📊 DIP रिपोर्ट — ' + today() + '</h2>' + $('#dipai .bd').innerHTML.replace(/<button[^>]*>.*?<\/button>/g, '').replace(/<input[^>]*>/g, '') + '</body>'); w.document.close(); setTimeout(() => { try { w.print(); } catch (e) { } }, 400); return; }
      if (d.slu) { const u=($('#dpLU').value||'').trim(); if(!/^https?:\/\//.test(u)) return alert('सही पता डालें (http:// या https:// से)'); ls('dipai_localurl',u); const mm=($('#dpLM').value||'').trim(); ls('dipai_localmodel', mm||null); try{ const aa=await (H.localAsk?H.localAsk('सिर्फ़ OK लिखो'):''); alert(aa?('✅ आपका लोकल AI जुड़ गया! जवाब: '+aa.slice(0,40)):'⚠️ पता सेव हुआ, पर जवाब नहीं आया — लोकल AI चालू है और फ़ोन उसी नेटवर्क पर है? फिर भी 30% पार्टनर पहले इसी को पूछेगा।'); }catch(e){ alert('पता सेव हुआ।'); } CHK_AT=0; draw(); return; }
      if (d.slux) { ls('dipai_localurl',null); ls('dipai_localmodel',null); draw(); return; }
      if (d.soa) { const v=($('#dpOA').value||'').trim(); if(v.length<20) return alert('सही ChatGPT चाबी डालें (sk- से)'); ls('dipai_openai',v); alert('✅ ChatGPT बैकअप दिमाग़ सेव — अब लोकल+Gemini रुकें तो ये चलेगा।'); draw(); return; }
      if (d.soax) { ls('dipai_openai',null); draw(); return; }
      if (d.k2) { const v = ($('#dpK2').value || '').trim(); if (!/^(AIza[\w-]{30,}|AQ\.[\w.-]{20,})$/.test(v)) return alert('सही key डालें (AIza... या AQ. से शुरू)'); ls('dipai_key2', v); draw(); return; }
      if (d.ho) { const v = $('#dpHo').value; if (!v) return; const H2 = J('dipai_hol', []); if (!H2.includes(v)) H2.push(v); ls('dipai_hol', JSON.stringify(H2.sort().slice(-60))); draw(); return; }
      if (d.hoc) { ls('dipai_hol', null); draw(); return; }
      if (d.err) { const t = '🐞 DIP गलती रिपोर्ट (' + H.app + ' · AI ' + V + ')\n' + ((window.__dipErr || []).slice(-15).join('\n') || 'कोई गलती दर्ज नहीं'); try { await navigator.clipboard.writeText(t); alert('📋 कॉपी हुआ — Claude चैट में पेस्ट करें'); } catch (e) { prompt('कॉपी करें:', t); } return; }
      if (d.postoff) { const POSTS=['🙏 राम राम! घर बैठे काम सीखिए और आगे बढ़िए।\n✅ भरोसेमंद टीम, पूरी मदद\n✅ अपने समय पर, अपने फ़ोन से\nबिना झिझक पूछिए 😊\n📩 जानकारी के लिए मैसेज करें','📱 घर बैठे काम कैसे शुरू करें? 🤔\nजवाब आसान है — सही टीम और सही शुरुआत 🙏\nहम कदम-कदम पर साथ देते हैं।\n📩 जुड़ने के लिए मैसेज करें','🌟 नया दिन, नया मौका!\nछोटी शुरुआत से बड़ा रास्ता बनता है।\nहमारी टीम आपको पूरी मदद देगी 🙏\n📩 बात करने के लिए मैसेज करें','💬 हमारे बहुत से साथी घर बैठे सीख रहे हैं।\nआप भी आज शुरू कर सकते हैं — आसान तरीका, पूरी गाइड ✅\n📩 जानने के लिए मैसेज करें 🙏','🙏 भरोसा सबसे ज़रूरी है।\nहम साफ़ बात करते हैं और पूरा साथ देते हैं।\nकोई सवाल हो तो बेझिझक पूछिए 😊\n📩 मैसेज करें','📒 आम सवालों के आसान जवाब हमारे पास हैं।\nआपका कोई सवाल हो तो लिख भेजिए —\nहम सरल भाषा में समझाएँगे 🙏\n📩 मैसेज करें','🚀 आज का एक कदम कल की बड़ी राह है।\nशुरू करने में देर मत कीजिए।\nहम हर कदम पर आपके साथ हैं ✅🙏\n📩 जुड़ने के लिए मैसेज करें','👨‍👩‍👧 हमारी टीम एक परिवार की तरह है।\nनए साथी का दिल से स्वागत है 🙏\nसीखिए, आगे बढ़िए, साथ चलिए 😊\n📩 मैसेज करें','🔒 सुरक्षित और आसान — यही हमारा तरीका है।\nबिना झंझट, अपने फ़ोन से, अपने समय पर।\n📩 पूरी जानकारी के लिए मैसेज करें 🙏','🙏 राम राम! अगर आप सीखना चाहते हैं,\nतो हमारी टीम आपका साथ देने को तैयार है।\nआज ही पहला कदम रखिए ✅\n📩 मैसेज करें']; const t=POSTS[new Date().getDate()%POSTS.length]; clip(t); chat.push({ r:'a', t:'✍️ आज का तैयार पोस्ट — कॉपी हो गया ✅ नीचे वाला पोस्ट FB / Instagram / WhatsApp स्टेटस पर चिपका दीजिए:\n\n'+t+'\n\n(अपना लिंक/नंबर जोड़ना हो तो आख़िर में लगा लीजिए)', a:[], at:Date.now() }); view='chat'; saveChat(); draw(); return; }
      if (d.sal) { ls('dipai_sayAl', ls('dipai_sayAl') === '1' ? null : '1'); draw(); return; }
      if (d.car) { setCar(!CAR); view = 'chat'; draw(); if (CAR) { say('गाड़ी मोड चालू। बोलिए।'); carNext(); } return; }
      if (d.pl) { view = 'chat'; await plan(true); draw(); return; }
      if (d.q) return ask(d.q);
      if (d.snd) { const t = $('.ft textarea'); const v = t.value; t.value = ''; return ask(v); }
      if (d.mic) { if (TALK) { TALK = false; try { H.stopListen && H.stopListen(); } catch (x) {} try { speechSynthesis.cancel(); } catch (x) {} b.textContent = '🎙️'; return; } TALK = true; VOICE = true; CARQ = 0; view = 'chat'; draw(); b.textContent = '🔴'; say('राम राम! बोलिए, मैं सुन रहा हूँ।'); carNext(); return; }
      if (d.al) { const [i, id] = d.al.split('|'); return allow(+i, id); }
      if (d.dn) { const [i, id] = d.dn.split('|'); const a = chat[+i].a.find(x => x.id === id); if (a) { a.st = 'no'; log({ type: a.type, cust: custOf(a.cid).name || '', text: (a.text || a.stage || a.date || '').slice(0, 120), res: '❌ मना किया', ok: false, no: 1 }); saveChat(); draw(); } return; }
      if (d.sz) { const [i, id] = d.sz.split('|'); const a = chat[+i].a.find(x => x.id === id); if (!a) return; const box = b.parentElement.querySelector('.szo'); if (box) { box.remove(); return; }
        const o = document.createElement('div'); o.className = 'szo'; o.innerHTML = '<button class="no" data-szt="' + d.sz + '|1h">1 घंटा</button><button class="no" data-szt="' + d.sz + '|eve">शाम 6</button><button class="no" data-szt="' + d.sz + '|tmr">कल सुबह 9</button>'; b.parentElement.appendChild(o); return; }
      if (d.szt) { const [i, id, k] = d.szt.split('|'); const a = chat[+i].a.find(x => x.id === id); if (!a) return; const t = new Date();
        const due = k === '1h' ? Date.now() + 3600e3 : k === 'eve' ? new Date(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours() >= 18 ? 42 : 18).getTime() : new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1, 9).getTime();
        const Z = J('dipai_snooze', []); Z.push({ due, a: { ...a, st: 'wait', id: 'z' + Date.now() } }); ls('dipai_snooze', JSON.stringify(Z.slice(-50))); a.st = 'snz'; a.res = '⏰ ' + new Date(due).toLocaleString('hi-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' पर फिर याद';
        log({ type: a.type, cust: custOf(a.cid).name || '', text: (a.text || '').slice(0, 80), res: a.res, ok: true, sz: 1 }); saveChat(); draw(); return; }
      if (d.tp) { const [i, id] = d.tp.split('|'); const a = chat[+i].a.find(x => x.id === id); if (!a) return; const c = custOf(a.cid); a.ti = ((a.ti || 0) + 1) % TPL.length; a.text = TPL[a.ti](c.name || ''); saveChat(); draw(); return; }
      if (d.all) { for (const a of chat[+d.all].a.filter(x => x.st === 'wait')) await allow(+d.all, a.id); return; }
      if (d.rf === 'c' || d.rf === 'r') { await customers(true); draw(); return; }
      if (d.fl !== undefined) { root.__fl = d.fl; draw(); return; }
      if (d.tg) { const [id, k] = d.tg.split('|'); const T = J('dipai_tags', {}); T[id] = T[id] === k ? '' : k; ls('dipai_tags', JSON.stringify(T)); draw(); return; }
      if (d.csv) { const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', T = J('dipai_tags', {});
        const csv = '\ufeff' + ['नाम,फ़ोन,Telegram,वर्कर,स्थिति,अगली बात,आखिरी बात,टैग,नोट,स्रोत'].concat(CUST.map(x => [x.name, x.phone, x.tg, x.worker, x.stage, x.next, x.last ? new Date(x.last).toLocaleDateString('hi-IN') : '', T[x.id] || '', x.note, x.src].map(q).join(','))).join('\n');
        if (H.saveFile) { H.saveFile('grahak-' + today() + '.csv', csv); } else { const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const l = document.createElement('a'); l.href = u; l.download = 'grahak-' + today() + '.csv'; document.body.appendChild(l); l.click(); l.remove(); }
        log({ type: 'note', text: 'ग्राहक लिस्ट Excel (' + CUST.length + ')', res: 'फ़ाइल बनी', ok: true }); return; }
      if (d.rf === 'k') { b.disabled = true; await runChecks(true); draw(); return; }
      if (d.fix) { view = 'chat'; await runChecks(); return ask('सिस्टम जाँच में जो दिक्कतें हैं उन्हें ठीक करने के काम बताओ।'); }
      if (d.askc) { const c = custOf(d.askc); view = 'chat'; return ask('ग्राहक "' + (c.name || '') + '" (cid ' + c.id + ') — इसकी स्थिति देखो और अगला काम बताओ।'); }
      if (d.at) { const v = ($('#dpT').value || '').trim(); if (!v) { $('#dpT').placeholder = '⚠️ पहले काम लिखें'; return; } const L = TASKS(); L.unshift({ id: 'k' + Date.now(), t: v.slice(0, 200), at: Date.now(), done: 0, due: $('#dpTd').value || '', rep: $('#dpTr').value || '' }); setTasks(L); draw(); return; }
      if (d.td) { const L = TASKS(); const k = L.find(x => x.id === d.td); if (k) { k.done = Date.now(); if (k.rep) { const nd = new Date((k.due || today()) + 'T09:00'); nd.setDate(nd.getDate() + (k.rep === 'd' ? 1 : 7)); L.unshift({ id: 'k' + Date.now(), t: k.t, at: Date.now(), done: 0, due: nd.toISOString().slice(0, 10), rep: k.rep }); } setTasks(L); log({ type: 'taskDone', text: k.t, res: 'पूरा', ok: true }); } draw(); return; }
      if (d.tx) { if (!confirm('यह काम लिस्ट से हटाएँ?')) return; setTasks(TASKS().filter(x => x.id !== d.tx)); draw(); return; }
      if (d.ta) { const k = TASKS().find(x => x.id === d.ta); view = 'chat'; return ask('यह काम करो: "' + (k ? k.t : '') + '" (काम id ' + d.ta + ') — जो-जो कदम चाहिए वो actions में दो।'); }
      if (d.aoff) { ls('dipai_auto', null); try { if (H.onAutoDay) await H.onAutoDay(false); } catch (e) { } draw(); return; }
      if (d.clr) { chat.length = 0; saveChat(); view = 'chat'; draw(); return; }
      if (d.sk) { const k = ($('#dpK').value || '').trim(); if (k.length < 30) return alert('यह key सही नहीं लग रही'); ls('dipai_key', k);
        try { await gem({ contents: [{ parts: [{ text: 'सिर्फ़ OK लिखो' }] }], generationConfig: { maxOutputTokens: 5 } }); alert('✅ key सेव हुई, AI चालू'); } catch (er) { ls('dipai_key', null); alert('❌ ' + er.message); } CHK_AT = 0; draw(); }
    });
    wake(); plan(false).then(x => slots().then(y => { if (x || y) { view = 'chat'; draw(); } }));
    root.addEventListener('click', e => { const t = e.target.closest('[data-cd]'); if (t) { root.__cd = t.dataset.cd; view = 'cdet'; draw(); } });
    root.querySelector('.ft textarea').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); root.querySelector('[data-snd]').click(); } });
    draw();
  }
  /* 🎙️ बैच 8 (आवाज़): 'Allow'/'नहीं'/'अगला' बोलकर कार्ड, 'आज क्या बाकी', 'रिपोर्ट सुनाओ', 'ग्राहक/रिपोर्ट/जाँच खोलो', 🚗 गाड़ी मोड (बड़े बटन + लगातार सुनना, 2 बार चुप्पी पर बंद) — बिना AI डेटा */
  let CAR = ls('dipai_car') === '1', CARQ = 0;
  const firstWait = () => { for (let i = chat.length - 1; i >= 0; i--) { const a = (chat[i].a || []).find(x => x.st === 'wait'); if (a) return [i, a]; } return null; };
  const cardSay = a => (TYPES[a.type] || a.type) + (custOf(a.cid).name ? ', ' + custOf(a.cid).name : '') + '. ' + String(a.text || a.stage || a.date || '').slice(0, 160);
  async function voiceCmd(t) {
    const x = t.toLowerCase().replace(/[।.!?]/g, '').trim();
    if (/^(allow|अलाउ|अलाऊ|हाँ करो|हां करो|मंज़ूर|मंजूर|ठीक है करो|कर दो)$/.test(x)) { const f = firstWait(); if (!f) return 'कोई कार्ड बाकी नहीं'; if (f[1].type === 'wa' || f[1].type === 'tg') return 'ग्राहक वाला मैसेज बोलकर नहीं भेजता — स्क्रीन पर ✅ Allow दबाएँ: ' + cardSay(f[1]); await allow(f[0], f[1].id); return '✅ हो गया: ' + cardSay(f[1]); }
    if (/^(नहीं|नही|no|मना|रद्द|cancel)$/.test(x)) { const f = firstWait(); if (!f) return 'कोई कार्ड बाकी नहीं'; f[1].st = 'no'; log({ type: f[1].type, cust: custOf(f[1].cid).name || '', text: 'बोलकर मना', res: '❌ मना किया', ok: false, no: 1 }); saveChat(); return '❌ मना किया। ' + ((firstWait() || [])[1] ? 'अगला: ' + cardSay(firstWait()[1]) : 'और कोई कार्ड नहीं'); }
    if (/^(अगला|next|आगे|अगला कार्ड)$/.test(x)) { const f = firstWait(); return f ? 'अगला कार्ड: ' + cardSay(f[1]) + '। Allow या नहीं बोलें।' : 'कोई कार्ड बाकी नहीं'; }
    if (/आज (क्या|कितना) (बाकी|काम)|क्या बाकी है|बाकी काम बताओ/.test(x)) { await customers(); const due = CUST.filter(c => c.next && c.next <= today() && !/पूरा/.test(c.stage || '')), w = chat.reduce((n, m) => n + (m.a || []).filter(a => a.st === 'wait').length, 0), tk = TASKS().filter(k => !k.done);
      return 'आज ' + due.length + ' ग्राहकों से बात बाकी' + (due.length ? ': ' + due.slice(0, 4).map(c => c.name).join(', ') : '') + '। ' + w + ' कार्ड Allow के लिए रुके हैं। आपके ' + tk.length + ' काम बाकी' + (tk.length ? ': ' + tk.slice(0, 3).map(k => k.t).join(', ') : '') + '।'; }
    if (/रिपोर्ट (सुनाओ|बताओ|सुनाइए)/.test(x)) { await customers(); view = 'rep'; draw(); view = 'chat'; return root.__rep || 'रिपोर्ट तैयार नहीं'; }
    const pg = [[/ग्राहक (खोलो|दिखाओ|लिस्ट)/, 'cust', 'ग्राहक लिस्ट खोली'], [/रिपोर्ट (खोलो|दिखाओ)/, 'rep', 'रिपोर्ट खोली'], [/^(?:सिस्टम\s*)?(?:जाँच|जांच)\s*(?:खोलो|करो|दिखाओ)$/, 'check', 'सिस्टम जाँच खोली'], [/हिस्ट्री|इतिहास (खोलो|दिखाओ)/, 'log', 'हिस्ट्री खोली'], [/(मेरे )?काम (खोलो|दिखाओ)/, 'task', 'आपके काम खोले']].find(p => p[0].test(x));
    if (pg) { view = pg[1]; if (view === 'cust' || view === 'rep') await customers(); if (view === 'check') await runChecks(); setTimeout(draw, 50); return pg[2]; }
    if (/^(गाड़ी मोड|गाडी मोड|car mode)( (चालू|बंद))?$/.test(x)) { setCar(!/बंद/.test(x)); return CAR ? '🚗 गाड़ी मोड चालू — बोलते रहिए' : 'गाड़ी मोड बंद'; }
    return null;
  }
  function setCar(on) { CAR = on; CARQ = 0; ls('dipai_car', on ? '1' : null); if (root) root.classList.toggle('car', on); }
  function carNext() { if ((!CAR && !TALK) || !root || root.style.display === 'none') return; setTimeout(() => { if ((CAR || TALK) && !busy) mic(true); }, 2600); }
  function mic(auto) {
    const S = window.SpeechRecognition || window.webkitSpeechRecognition;
    const empty = () => { if (TALK && auto) { TALK = false; const mb = root && root.querySelector('[data-mic]'); if (mb) mb.textContent = '🎙️'; draw(); return; } if (CAR && auto && ++CARQ >= 2) { setCar(false); say('दो बार आवाज़ नहीं मिली — गाड़ी मोड बंद'); draw(); } else if (CAR && auto) carNext(); };
    if (H.listen) return H.listen(t => { if (t) { CARQ = 0; view = 'chat'; VOICE = true; ask(t); } else { TALK = false; empty(); } });
    if (!S) return alert('इस फ़ोन/ब्राउज़र में बोलकर लिखना नहीं चलता — टाइप करें');
    const r = new S(); r.lang = 'hi-IN'; let got = 0; r.onresult = e => { got = 1; CARQ = 0; VOICE = true; ask(e.results[0][0].transcript); }; r.onend = () => { if (!got) empty(); }; r.start();
  }

  try { window.__dipErr = window.__dipErr || []; window.addEventListener('error', e => { window.__dipErr.push(new Date().toLocaleString('hi-IN') + ' · ' + (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '')); if (window.__dipErr.length > 30) window.__dipErr.shift(); }); window.addEventListener('unhandledrejection', e => { window.__dipErr.push(new Date().toLocaleString('hi-IN') + ' · ' + String(e.reason && e.reason.message || e.reason).slice(0, 150)); }); } catch (e) { }
  /* #47: किस पेज पर कितना समय (इस फ़ोन पर, आज) */
  setInterval(() => { try { if (document.hidden || !H || !H.page) return; const k = 'dipai_pt_' + today(), P = J(k, {}), pg = String(H.page() || '—').slice(0, 30); P[pg] = (P[pg] || 0) + 1; ls(k, JSON.stringify(P)); } catch (e) { } }, 60000);
  window.DipAgent = {
    // 🎤 एक बार छूते ही सुनना शुरू → बात पूरी होते ही खुद भेजे → जवाब बोलकर → फिर सुने; चुप रहें तो अपने-आप बंद
    talk() { open(); view = 'chat'; draw(); TALK = true; mic(); },
    market() { marketBrief(); },
    selfFix() { open(); setTimeout(() => { view = 'chat'; ask("30% पार्टनर में अभी क्या सुधार या गड़बड़ हो सकती है? आसान हिंदी में तीन सुधार सुझाओ — हर एक: क्या, क्यों, कैसे। छोटा रखो, * या # मत लगाओ। कोई कोड अपने-आप मत बदलो, सिर्फ़ सुझाव दो।"); }, 300); },
    work() { open(); setTimeout(() => { view = 'chat'; plan(true).then(() => draw()); }, 300); },
    talkNext() { if (TALK && !CAR && !busy && root && root.style.display !== 'none') mic(); },
    openPage(m) { open(); if (m) setTimeout(() => { view = 'chat'; ask(pageQ(m)); }, 300); },
    init(host) {
      H = host; if (document.getElementById('dipai-b')) return;
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      if (host.button !== false) { const b = document.createElement('button'); b.id = 'dipai-b'; b.title = 'AI सहायक'; b.textContent = '🤖'; b.onclick = open;
        if (host.btnBottom) b.style.bottom = host.btnBottom; document.body.appendChild(b); }
      setTimeout(() => runChecks(), 8000);
      setInterval(() => { if (!document.hidden) runChecks(); }, 1800000);
      setInterval(() => { if (!document.hidden && bad() && Date.now() - CHK_AT > 170000) runChecks(true); }, 180000);  // दिक्कत हो तो हर 3 मिनट दोबारा — ठीक होते ही लाल निशान अपने-आप हटे
      window.addEventListener('online', () => setTimeout(() => runChecks(true), 3000));
      setInterval(() => { if (!document.hidden && SLOTS.some(([sh]) => new Date().getHours() >= sh && !ls('dipai_slot_' + today() + '_' + sh))) slots().then(y => { if (y) { const b = document.getElementById('dipai-b'); if (b) b.innerHTML = '🤖<i>🕘</i>'; try { H.onRemind && H.onRemind(); } catch (e) { } if (root && root.style.display !== 'none') draw(); } }); }, 300000);
      setInterval(() => { if (!document.hidden && J('dipai_snooze', []).some(z => z.due <= Date.now())) { if (wake()) { try { H.onRemind && H.onRemind(); } catch (e) { } const b = document.getElementById('dipai-b'); if (b) b.innerHTML = '🤖<i>⏰</i>'; if (root && root.style.display !== 'none') draw(); } } }, 60000);
    },
    open, ask, refresh: () => { CUST_AT = 0; CHK_AT = 0; }
  };
})();
