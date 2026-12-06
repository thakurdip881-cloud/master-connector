/* 📚 बॉस 6-12: जनरल नॉलेज — Gemini की ज़रूरत नहीं. फ़्री विकिपीडिया (पहले हिंदी, फिर अंग्रेज़ी) से सीधा जवाब + 🌐 Chrome में आगे
   • बोलें/लिखें: "जीके: ताजमहल" / "सामान्य ज्ञान: भारत की राजधानी" — या सीधे सवाल: "ताजमहल किसने बनवाया", "महात्मा गांधी कौन थे"
   • जवाब न मिले → अपने-आप Gemini (सीधे सवाल में) या 🌐 Chrome में Google
   • कोई चाबी/खाता नहीं, कुछ सेव नहीं */
(function(){
  if (window.DipGK || typeof http !== "function") return;
  const TRIG = /^\s*(?:जीके|जी\s*के|gk|जनरल\s*नॉलेज|जनरल\s*नालेज|सामान्य\s*ज्ञान|विकिपीडिया|wikipedia|विकी)\s*[:：,\-–]?\s*(.+)$/i;
  // सीधे सवाल (छोटे) — अपना/ऐप वाला काम नहीं
  const ASK = /(कौन\s*(?:है|था|थी|थे|हैं|सा|सी)|क्या\s*(?:है|होता|होती|था|थी|हैं)|कहाँ\s*(?:है|पर|स्थित)|कहां\s*(?:है|पर)|किसे\s*कहते|किसने\s*(?:बनवाया|बनाया|लिखा|खोजा|की)|की\s*राजधानी|कब\s*(?:हुआ|हुई|हुए|बना|बनी|पैदा|शुरू|मिली)|कितन[ाीे]\s*(?:है|लंबी|ऊँची|बड़ा|बड़ी|पुराना)|का\s*अर्थ|मतलब\s*क्या|who\s+(?:is|was)|what\s+is|capital\s+of|when\s+was)/i;
  const MINE = /(मेरा|मेरे|मेरी|मुझे|हमारा|हमारे|आज|कल|अभी|वर्कर|ग्राहक|कस्टमर|ऐप|फ़ोन|फोन|बैटरी|चाबी|पासवर्ड|रिपोर्ट|हिसाब|कमाई|ड्यूटी|आदेश|याद|टाइम|समय\s*क्या|मौसम|भाव|रेट|कीमत|स्कोर|न्यूज़|खबर|ख़बर|लिंक|30%|पार्टनर|चैनल|बॉट|टेलीग्राम|व्हाट्स)/i;
  let skip = "";
  const clean = q => String(q || "").replace(/[?？।!]+/g, " ")
    .replace(/(कौन\s*(?:है|था|थी|थे|हैं)|क्या\s*(?:है|होता\s*है|होती\s*है|था|थी|हैं)|कहाँ\s*(?:है|पर\s*है|स्थित\s*है)|कहां\s*है|किसे\s*कहते\s*हैं|के\s*बारे\s*में\s*(?:बताओ|बताइए|बताएं)|बताओ|बताइए|बताएं|who\s+(?:is|was)|what\s+is|tell\s+me\s+about)/gi, " ")
    .replace(/\s{2,}/g, " ").trim();
  const strip = t => String(t || "").replace(/\s*\([^)]{0,80}\)/g, "").replace(/\s{2,}/g, " ").trim();
  const sentences = (t, n) => { const p = strip(t).split(/(?<=[।.!?])\s+/).filter(Boolean); return p.slice(0, n).join(" ").slice(0, 700); };

  async function wiki(lang, q){
    const base = "https://" + lang + ".wikipedia.org/w/api.php?format=json&utf8=1&origin=*";
    const s = await http("GET", base + "&action=query&list=search&srlimit=1&srsearch=" + encodeURIComponent(q), "");
    const hit = s.b && s.b.query && s.b.query.search && s.b.query.search[0];
    if (!hit) return s.c ? null : {net: true};
    const e = await http("GET", base + "&action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=" + encodeURIComponent(hit.title), "");
    const pg = e.b && e.b.query && e.b.query.pages ? Object.values(e.b.query.pages)[0] : null;
    const txt = pg && pg.extract ? sentences(pg.extract, 3) : "";
    if (!txt || txt.length < 25) return null;
    return {title: hit.title, text: txt, url: "https://" + lang + ".wikipedia.org/wiki/" + encodeURIComponent(hit.title.replace(/ /g, "_")), lang};
  }
  const google = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const open = u => { try { (A && A.openUrl) ? A.openUrl(u) : window.open(u); } catch(e) {} };

  async function ask(full, q, auto){
    const w = add("a", "📚 विकिपीडिया में देख रहा हूँ"); w.classList.add("dots");
    try { setWork && setWork("chrome", "📚 जनरल नॉलेज: " + q.slice(0, 40), true); } catch(e) {}
    let r = null;
    try { r = await wiki("hi", q); if (!r || r.net) { const r2 = await wiki("en", q); if (r2 && !r2.net) r = r2; } } catch(e) { r = null; }
    w.remove();
    try { setWork && setWork("chrome", r && !r.net ? "📚 जवाब मिला ✅" : "📚 नहीं मिला"); } catch(e) {}
    if (r && !r.net){
      addAnswer("📚 " + r.title + "\n" + r.text + "\n\n(स्रोत: " + (r.lang === "hi" ? "हिंदी" : "अंग्रेज़ी") + " विकिपीडिया)");
      const d = [...document.querySelectorAll("#chat .m")].pop(), box = d ? (d.querySelector(".act") || d) : null;
      const bt = (t, f) => { const b = document.createElement("button"); b.textContent = t; b.onclick = f; box && box.appendChild(b); };
      bt("🌐 Chrome में और", () => open(google(full)));
      bt("📖 पूरा लेख", () => open(r.url));
      bt("✨ Gemini से पूछें", () => { skip = full; send(full); });
      return;
    }
    if (auto && typeof key === "function" && key()){ skip = full; send(full); return; }   // सीधे सवाल का जवाब नहीं मिला → Gemini
    const e = add("e", r && r.net ? "📶 नेट नहीं है — नेट आने पर फिर पूछें" : "📚 विकिपीडिया में \"" + q + "\" नहीं मिला");
    const b = document.createElement("button"); b.className = "ib"; b.textContent = "🌐 Chrome में Google पर देखें"; b.onclick = () => open(google(full)); e && e.appendChild(b);
  }

  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (skip && s === skip){ skip = ""; return o.apply(this, arguments); }
    let m = s.match(TRIG);
    if (m && m[1].trim().length >= 2){ add("u", s); ask(s, clean(m[1]) || m[1].trim(), false); return true; }
    if (s.length <= 70 && ASK.test(s) && !MINE.test(s)){ const q = clean(s); if (q.length >= 2){ add("u", s); ask(s, q, true); return true; } }
    return o.apply(this, arguments); }; }
  window.DipGK = {ask: q => ask(q, clean(q) || q, false)};
})();
