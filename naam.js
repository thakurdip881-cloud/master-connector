/* 🪔 22-12 मालिक: शुभ नाम — टीम = "सारथी", सदस्य/ग्राहक = "लाभ मित्र", उनका लिंक = "शुभ-लाभ लिंक"
   सिर्फ़ दिखने और बोलने वाले शब्द बदलते हैं (कोड/डेटा वही) — हल्का: सिर्फ़ नए/बदले हिस्से देखता है */
(function(){
  if (window.__naam) return; window.__naam = 1;
  const R = [[/(?:ग्राहक|कस्टमर|सदस्य|रेफ़र|रेफर)\s*(?:link|लिंक)/g, "शुभ-लाभ लिंक"],
    [/टीम\s*साथियों/g, "सारथियों"], [/टीम\s*साथी/g, "सारथी"], [/वर्करों/g, "सारथियों"], [/वर्कर/g, "सारथी"], [/Workers?\b/g, "Sarathi"],
    [/ग्राहकों/g, "AI इनकम साथियों"], [/ग्राहक/g, "AI इनकम"], [/कस्टमरों/g, "AI इनकम साथियों"], [/कस्टमर/g, "AI इनकम"], [/लाभ\s*मित्रों/g, "AI इनकम साथियों"], [/लाभ\s*मित्र/g, "AI इनकम"], [/सदस्यों/g, "लाभ मित्रों"], [/सदस्य/g, "लाभ मित्र"], [/लाभ\s*मित्रों/g, "AI इनकम साथियों"], [/लाभ\s*मित्र/g, "AI इनकम"]];
  const T = /ग्राहक|कस्टमर|सदस्य|वर्कर|टीम\s*साथ|Worker|रेफ़?र\s*(?:link|लिंक)|लाभ\s*मित्र/;
  const fix = t => R.reduce((x, [a, b]) => x.replace(a, b), String(t));
  window.__naamFix = fix;
  const doNode = n => { try {
      if (n.nodeType === 3){ if (T.test(n.nodeValue) && !(n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))) n.nodeValue = fix(n.nodeValue); return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName)) return;
      const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) if (T.test(x.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(x.parentNode.nodeName)) x.nodeValue = fix(x.nodeValue);
      if (n.querySelectorAll) [n, ...n.querySelectorAll("[placeholder],[title]")].forEach(e => { if (e.placeholder && T.test(e.placeholder)) e.placeholder = fix(e.placeholder); if (e.title && T.test(e.title)) e.title = fix(e.title); });
    } catch(e) {} };
  const go = () => { doNode(document.body); new MutationObserver(ms => ms.forEach(m => { if (m.type === "characterData") doNode(m.target); else m.addedNodes.forEach(doNode); })).observe(document.body, {childList: true, subtree: true, characterData: true}); };
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  // 🔊 बोलने में भी वही शुभ नाम
  try { const U = window.SpeechSynthesisUtterance; if (U){ const N = function(t){ return new U(fix(t || "")); }; N.prototype = U.prototype; window.SpeechSynthesisUtterance = N; } } catch(e) {}
  // 🔊 29-12 मालिक: चुटकी/पतली आवाज़ नहीं — सबसे अच्छी हिंदी आवाज़ (पुरुष पहले, बिना डेटा वाली), भारी सुर, आराम की रफ़्तार
  try { const S = window.speechSynthesis; if (S && !S.__awaz){ S.__awaz = 1; const sp = S.speak.bind(S);
    const best = () => { const A = S.getVoices().filter(x => /^hi/i.test(x.lang)); const nam = x => (x.name || "").toLowerCase();
      return A.find(x => /-hid|-hie|\bmale\b|madhur|hemant|prabhat/.test(nam(x)) && !/female/.test(nam(x)) && x.localService) || A.find(x => /-hid|-hie|\bmale\b|madhur|hemant|prabhat/.test(nam(x)) && !/female/.test(nam(x))) || A.find(x => x.localService && /google/i.test(x.name)) || A.find(x => x.localService) || A[0]; };
    S.speak = u => { try { if (!u.lang || /^hi/i.test(u.lang)){ const v = best(); if (v) u.voice = v; u.pitch = 0.88; if (!(u.rate < 0.93)) u.rate = 0.93; } } catch(e) {} return sp(u); };
    try { S.getVoices(); } catch(e) {} } } catch(e) {}
  try { const tt = document.title; if (T.test(tt)) document.title = fix(tt); } catch(e) {}
})();
