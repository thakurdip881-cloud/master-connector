/* 🧹 बॉस 6-12: सफ़ाई — एक बटन में: 💾 डेटा बचाओ · ⚡ फ़ोन तेज़ · 🛠️ फ़ालतू साफ़ · 🧹 डबल फ़ाइल · 🖼️ गैलरी जगह
   + जगह भरने पर अपने-आप सूचना (Java: SafaiAlarm, हर 6 घंटे) → दबाते ही यही खुलता है
   बोलें: "सफ़ाई" · "सफ़ाई याद जाँचो" (सूचना अभी दिखाकर देखना) */
(function(){
  if (window.DipSafai) return;
  const sp = () => { try { return JSON.parse((A && A.space && A.space()) || "{}"); } catch(e) { return {}; } };
  function open(fromNote){
    const s = sp(), h = (() => { try { return JSON.parse(A.phoneHealth() || "{}"); } catch(e) { return {}; } })();
    const pct = s.t ? Math.round((1 - s.f / s.t) * 100) : 0;
    const d = add("a", (fromNote ? "📦 जगह भर रही थी — " : "") + "🧹 सफ़ाई\n"
      + (s.t ? "💾 जगह: " + s.f + " GB खाली / " + s.t + " GB (" + pct + "% भरी)" + (s.low ? " ⚠️ कम" : " ✅") + "\n" : "")
      + (h.ramTotalGB ? "🧠 RAM: " + h.ramFreeGB + " / " + h.ramTotalGB + " GB खाली" + (h.ramLow ? " ⚠️" : "") + "\n" : "")
      + "\nनीचे से चुनें 👇 (कोई भी चीज़ हटाने से पहले दिखाया जाएगा)");
    if (!d) return;
    const act = document.createElement("div"); act.className = "act";
    const bt = (t, f) => { const b = document.createElement("button"); b.textContent = t; b.style.cssText = "font-size:16px;padding:10px 12px"; b.onclick = f; act.appendChild(b); };
    const run = c => { try { if (!localCmd(c)) send(c); } catch(e) {} };
    bt("💾 डेटा बचाओ (बैकअप)", () => { run("बैकअप करो"); setTimeout(() => run("ऑनलाइन बैकअप करो"), 1500); });
    bt("⚡ फ़ोन तेज़ करो", () => { const m = A.theekFast ? A.theekFast() : ""; add("a", m || "⚡ पीछे चल रहे ऐप बंद किए"); });
    bt("🛠️ फ़ालतू साफ़ करो", () => { if (window.fixPhone) fixPhone(); else run("फ़ोन ठीक करो"); });
    bt("🧹 डबल फ़ाइल", () => { const b = document.getElementById("dupBtn"); if (b) b.click(); });
    bt("🖼️ गैलरी की जगह (Google Photos)", () => run("जगह खाली करो"));
    d.appendChild(act); try { scrollEnd(); } catch(e) {}
    if (fromNote && s.low && window.fixPhone) setTimeout(fixPhone, 800);   // सूचना से आए — सीधे फ़ालतू की सूची
  }
  window.safaiOpen = open;
  try { const H = document.querySelector("header"); if (H && !document.getElementById("safaiBtn")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "safaiBtn"; b.style.cssText = "border-color:#34d399;color:#6ee7b7"; b.innerHTML = "🧹<br><small>सफ़ाई</small>"; b.onclick = () => open(false); const dup = document.getElementById("dupBtn"); H.insertBefore(b, dup || null); } } catch(e) {}
  // ऐप खुलते समय जगह बहुत कम हो → दिन में एक बार याद (सूचना के अलावा)
  setTimeout(() => { try { const s = sp(), day = new Date().toDateString(); if (s.low && store.get("safai_day", "") !== day){ store.set("safai_day", day); toast("📦 फ़ोन की जगह भर रही है (" + s.f + " GB खाली) — 🧹 सफ़ाई दबाएँ"); } } catch(e) {} }, 20000);
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (/^सफ़ाई\s*सूचना$/.test(s)){ add("u", "🧹 सफ़ाई (सूचना से)"); open(true); return true; }
    if (/^(?:सफ़ाई|सफाई|safai|cleaning)(?:\s*(?:करो|खोलो|दिखाओ))?$/i.test(s)){ add("u", s); open(false); return true; }
    if (/^(?:सफ़ाई|सफाई)\s*(?:की\s*)?याद\s*(?:जाँचो|जांचो|टेस्ट|देखो)$/.test(s)){ add("u", s); try { A.safaiTest(); add("a", "🔔 सफ़ाई वाली सूचना अभी भेजी — ऊपर पर्दे में देखें। (असल में यह जगह 4 GB / 10% से कम होने पर दिन में एक बार अपने-आप आती है)"); } catch(e) { add("e", "नए संस्करण में"); } return true; }
    return o.apply(this, arguments); }; }
  window.DipSafai = {open};
})();
