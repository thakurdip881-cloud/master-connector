/* 🌐 भाषा चुनना (26-12 दोपहर मालिक: "सारथी और लाभ मित्र को ऑप्शन दो कि वो भाषा चुन सकें — हिंदी, English, मराठी")
   • ऊपर की रंगीन पट्टी में दाएँ 🌐 बटन (पेज के साथ ऊपर जाता है, किसी डिब्बे को नहीं ढकता) → हिंदी / English / मराठी. चुनी भाषा उस फ़ोन में याद रहती है.
   • पहली बार: फ़ोन जिस भाषा में है, पेज अपने-आप उसी में (मराठी फ़ोन → मराठी, English फ़ोन → English, कोई और भाषा → वही, AI से). बटन से बदलें तो वही याद.
   • लॉगिन पर उस आदमी की भाषा, फ़ोन की भाषा और समय-क्षेत्र (देश का अंदाज़ा) रिकॉर्ड `bhasha/<uid>` में; भारत से बाहर या दूसरी भाषा हो तो बॉट मालिक को Telegram पर बताता है.
   • English/मराठी चुनने पर: स्क्रीन पर दिख रहे हिंदी शब्द (बटन, शीर्षक, लिखावट, खाली डिब्बों के इशारे) एक साथ AI से बदलवाए जाते हैं
     (अपना मुफ़्त सर्वर dip-tg-bot, Gemini हल्का) और उसी फ़ोन में सँभाल लिए जाते हैं — दोबारा वही शब्द आए तो AI नहीं लगता, डेटा नहीं.
   • नया हिस्सा खुले तो वह भी अपने-आप बदलता है. "हिंदी" दबाते ही सब पहले जैसा.
   • 🤖 AI से पूछो (samjhao.js) भी चुनी भाषा में जवाब देता है.
   • लोगों के नाम/नंबर नहीं बदलते (सिर्फ़ लिखावट अंग्रेज़ी/मराठी अक्षरों में). भरे हुए डिब्बे (input की लिखी चीज़) कभी नहीं छूता.
   फ़ाइल: master-connector/bhasha.js · index.html (सारथी) और tour/index.html (लाभ मित्र) में लगी. टूटे तो: localStorage bh_lang / bh_en / bh_mr देखें. */
(function () {
  'use strict'; if (window.DipBhasha) return;
  const RELAY = 'https://dip-tg-bot.dilipthakurdilip877.workers.dev';
  const L = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, W = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const NAME = { hi: 'हिंदी', en: 'English', mr: 'मराठी' }, FULL = { en: 'simple English', mr: 'simple Marathi (मराठी, Devanagari script)' };
  /* 📱 26-12 मालिक: "जिस भाषा में फ़ोन खुला है, पेज उसी भाषा में खुले" — फ़ोन की भाषा पढ़कर अपने-आप; कोई और भाषा (तमिल, बांग्ला, अरबी…) भी AI से */
  const ph = (navigator.languages && navigator.languages[0]) || navigator.language || 'hi-IN', phc = String(ph).split('-')[0].toLowerCase();
  const dn = (c, inL) => { try { return new Intl.DisplayNames([inL || c], { type: 'language' }).of(c); } catch (e) { return c; } };
  if (!NAME[phc] && /^[a-z]{2,3}$/.test(phc)) { NAME[phc] = dn(phc); FULL[phc] = 'simple ' + dn(phc, 'en') + ' (in its own script)'; }
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const HI = /[\u0900-\u097F]/, SKIP = 'script,style,textarea,input,select,code,pre,svg,#bhBox,[data-bh-no]';
  let lang = L('bh_lang', '') || (NAME[phc] ? phc : 'hi'), cache = {}, orig = new WeakMap(), origAttr = new WeakMap(), busy = false, again = false, obs = null, tm = null;
  const loadC = () => { try { cache = JSON.parse(L('bh_' + lang, '{}')) || {}; } catch (e) { cache = {}; } };
  const saveC = () => { const k = Object.keys(cache); if (k.length > 3000) k.slice(0, k.length - 3000).forEach(x => delete cache[x]); W('bh_' + lang, JSON.stringify(cache)); };
  const dev = () => { let d = L('dsj_dev', ''); if (!d) { d = 'w' + Math.random().toString(36).slice(2, 10); W('dsj_dev', d); } return d; };

  // 🔘 बटन
  function ui() {
    if (document.getElementById('bhBox')) return; const b = document.createElement('div'); b.id = 'bhBox';
    b.innerHTML = '<style>#ownBar #bhBox{position:relative;right:auto;top:auto;flex:none}#ownBar #bhBox>button{padding:9px 10px;white-space:nowrap}#ownBar #bhM{position:absolute;right:0;top:100%}#ownBar #bhS{position:absolute;right:0;top:100%;white-space:nowrap}#bhBox{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 19px);z-index:9000;font:600 13px system-ui,sans-serif;display:flex;flex-direction:column;align-items:flex-end}#bhBox>button{border:2px solid #facc15;background:#0f3d6e;color:#fff;border-radius:14px;padding:6px 7px;box-shadow:0 2px 8px rgba(0,0,0,.4)}#bhM{display:none;margin-top:6px;background:#0f1b33;border:1px solid #3b5583;border-radius:12px;padding:6px}#bhM button{display:block;width:100%;margin:3px 0;padding:9px 14px;border-radius:10px;border:1px solid #3b5583;background:#1c2c4b;color:#fff;font:inherit;text-align:left}#bhM button.on{background:#16a34a;border-color:#16a34a}#bhS{display:none;margin-top:4px;background:#0f1b33;color:#fde68a;border-radius:10px;padding:4px 8px;font-size:12px}</style>'
      + '<button id="bhB" aria-label="भाषा / Language">🌐 ' + NAME[lang] + '</button><div id="bhM">' + Object.keys(NAME).map(k => '<button data-l="' + k + '">' + NAME[k] + '</button>').join('') + '</div><div id="bhS"></div>';
    (document.getElementById('ownBar') || document.body).appendChild(b);
    b.querySelector('#bhB').onclick = () => { const m = b.querySelector('#bhM'); m.style.display = m.style.display === 'block' ? 'none' : 'block'; mark(); };
    b.querySelector('#bhM').onclick = e => { const x = e.target.closest('[data-l]'); if (x) { set(x.dataset.l); b.querySelector('#bhM').style.display = 'none'; } };
  }
  const mark = () => document.querySelectorAll('#bhM button').forEach(x => x.classList.toggle('on', x.dataset.l === lang));
  const st = t => { const s = document.getElementById('bhS'); if (!s) return; s.textContent = t || ''; s.style.display = t ? 'block' : 'none'; };

  // 🔎 स्क्रीन पर हिंदी कहाँ है
  function nodes() {
    const T = [], A = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && !n.parentElement.closest(SKIP) && HI.test(n.nodeValue) && n.nodeValue.trim().length < 400) ? 1 : 2 });
    let n; while ((n = w.nextNode())) T.push(n);
    document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e => { if (e.closest('#bhBox')) return; ['placeholder', 'title', 'aria-label'].forEach(a => { const v = e.getAttribute(a); if (v && HI.test(v) && v.length < 300) A.push([e, a]); }); });
    return { T, A };
  }
  const key = s => s.replace(/\s+/g, ' ').trim();

  // 🌐 बदलो
  async function run() {
    if (lang === 'hi') return; if (busy) { again = true; return; } busy = true;
    try {
      const { T, A } = nodes(), need = new Set();
      T.forEach(n => { const o = orig.has(n) ? orig.get(n) : n.nodeValue, k = key(o); if (!orig.has(n)) orig.set(n, o); if (!(k in cache)) need.add(k); });
      A.forEach(([e, a]) => { let m = origAttr.get(e); if (!m) { m = {}; origAttr.set(e, m); } if (!(a in m)) m[a] = e.getAttribute(a); const k = key(m[a]); if (!(k in cache)) need.add(k); });
      const list = [...need].filter(Boolean);
      for (let i = 0; i < list.length && lang !== 'hi'; i += 60) { st('🌐 ' + NAME[lang] + '… ' + Math.min(100, Math.round(i / list.length * 100)) + '%'); const part = list.slice(i, i + 60), got = await tr(part); if (!got) { st('⚠️ अभी अनुवाद नहीं हुआ (नेट/AI) — थोड़ी देर में अपने-आप फिर'); setTimeout(run, 60000); break; } part.forEach((s, j) => { if (got[j]) cache[s] = got[j]; }); saveC(); }
      apply(); if (!list.length || Object.keys(cache).length) st('');
    } finally { busy = false; if (again) { again = false; setTimeout(run, 300); } }
  }
  function apply() {
    if (obs) obs.disconnect();
    const { T, A } = nodes();
    if (lang === 'hi') { /* वापस */ } else {
      T.forEach(n => { const o = orig.get(n) || n.nodeValue, c = cache[key(o)]; if (!orig.has(n)) orig.set(n, o); if (c) { const lead = o.match(/^\s*/)[0], tail = o.match(/\s*$/)[0]; n.nodeValue = lead + c + tail; } });
      A.forEach(([e, a]) => { const m = origAttr.get(e) || {}; const c = m[a] && cache[key(m[a])]; if (c) e.setAttribute(a, c); });
    }
    watch();
  }
  function back() { if (obs) obs.disconnect(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); } document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e => { const m = origAttr.get(e); if (m) { for (const a in m) e.setAttribute(a, m[a]); origAttr.delete(e); } }); }
  async function tr(arr) {
    const p = 'Translate each item of this JSON array of Hindi app-screen texts into ' + FULL[lang] + '. Rules: keep emojis, numbers, symbols, links and spacing as they are; people\'s names and place names: only write them in the target script, do not translate their meaning; keep it short like app button text; return ONLY a JSON array of strings, same length and same order.\n' + JSON.stringify(arr);
    const body = { contents: [{ role: 'user', parts: [{ text: p }] }], generationConfig: { temperature: 0.1, maxOutputTokens: 8000, responseMimeType: 'application/json' } };
    for (const m of ['gemini-flash-lite-latest', 'gemini-flash-latest']) {
      try { const c = new AbortController(), t = setTimeout(() => c.abort(), 40000); const r = await fetch(RELAY + '/ai?m=' + m + '&d=' + dev() + '&n=bhasha', { method: 'POST', headers: { 'content-type': 'application/json', 'x-dip-app': '30p-v1' }, body: JSON.stringify(body), signal: c.signal }); clearTimeout(t); if (!r.ok) continue;
        let j = await r.json(); if (j && j.body) j = j.code === 200 ? JSON.parse(j.body) : null; const tx = j && j.candidates && j.candidates[0].content.parts.map(x => x.text || '').join(''); const a = JSON.parse(String(tx || '').replace(/^```(?:json)?|```$/g, '').trim()); if (Array.isArray(a) && a.length === arr.length) return a.map(x => String(x || '')); } catch (e) { }
    }
    return null;
  }
  function watch() { if (lang === 'hi') return; if (!obs) obs = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(run, 700); }); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  function set(l) { if (!NAME[l]) return; W('bh_pick', '1'); const was = lang; if (was !== 'hi') back(); lang = l; W('bh_lang', l); document.documentElement.lang = l; const b = document.getElementById('bhB'); if (b) b.textContent = '🌐 ' + NAME[l]; mark(); loadC(); if (l !== 'hi') run(); else st(''); }

  function start() { ui(); if (lang !== 'hi') { document.documentElement.lang = lang; loadC(); setTimeout(run, 800); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.DipBhasha = { set, lang: () => lang, NAME, info: () => ({ lang, ph: String(ph).slice(0, 20), tz: tz.slice(0, 40), cc: (String(ph).split('-')[1] || '').toUpperCase().slice(0, 3) }) };
})();
