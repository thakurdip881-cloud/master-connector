/* 🚗🎥 बॉस 5-12: गाड़ी चलाते समय सब बोलकर — फ़ोन छुए बिना
   • "कैमरा चालू" / "शूटिंग चालू" → रिकॉर्डिंग (आवाज़ पर फ़ोकस), "कैमरा बंद"
   • "गाड़ी मोड चालू" → WhatsApp/Telegram/SMS में आया मैसेज बोलकर सुनाएगा (अंग्रेज़ी हो तो हिंदी में)
   • "जवाब दो: ठीक है आ रहा हूँ" → पढ़कर सुनाएगा → "भेज दो" बोलें तो जाएगा (अंग्रेज़ी में आया था तो अंग्रेज़ी में जाएगा)
   • "राजू को मैसेज: 10 मिनट में आ रहा हूँ" / "9876543210 को मैसेज ..." → पढ़कर सुनाएगा → "भेज दो"
   • "मैसेज फिर से सुनाओ" · "रद्द" (न भेजना) */
(function(){
  if (!window.DipAI || window.DipDrive) return; window.DipDrive = 1;
  let draft = null, lastIn = null;
  const sayA = t => { try { add("a", t); } catch(e) {} try { if (A.speak) A.speak(t); } catch(e) {} };
  const setD = d => { draft = d; try { A.setDraft && A.setDraft(!!d); } catch(e) {} };
  const isEng = t => { const s = String(t || ""); const la = (s.match(/[A-Za-z]/g) || []).length, de = (s.match(/[ऀ-ॿ]/g) || []).length; return la >= 6 && la > de * 2; };
  const flat = t => String(t || "").replace(/़/g, "").replace(/[।.!?]+$/, "").trim();

  // एक बार का छोटा सवाल Gemini से (अनुवाद) — बातचीत की रिकॉर्डिंग में नहीं जुड़ता
  async function gem(prompt){
    let ks = []; try { ks = keys(); } catch(e) {}
    if (!ks.length) return "";
    const mods = (typeof MODELS_FAST !== "undefined" ? MODELS_FAST : ["gemini-flash-lite-latest"]).slice(0, 3);
    for (let ki = 0; ki < ks.length; ki++) for (const m of mods){
      const k = ks[((typeof keyIdx === "number" ? keyIdx : 0) + ki) % ks.length];
      const r = await http("POST", "https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), "",
        {contents: [{role: "user", parts: [{text: prompt}]}], generationConfig: {temperature: 0.2, maxOutputTokens: 800}});
      if (r.c === 200){ try { const b = typeof r.b === "string" ? JSON.parse(r.b) : r.b; return b.candidates[0].content.parts.map(p => p.text || "").join("").trim(); } catch(e) { return ""; } }
      if (r.c === 0) return "";
    }
    return "";
  }
  const toHindi = t => gem("Translate this chat message into simple everyday Hindi (Devanagari script). Reply with only the translation, nothing else:\n\n" + t);
  const toEnglish = t => gem("Translate this into simple, polite, natural English for a chat reply. Reply with only the translation, nothing else:\n\n" + t);

  // 📩 आया मैसेज (Java Suno से)
  window.onMsgIn = async (id, app, who, text, can) => {
    lastIn = {id, app, who, text, can, eng: isEng(text)};
    let hi = text;
    if (lastIn.eng){ const t = await toHindi(text); if (t) hi = t; }
    lastIn.hi = hi;
    sayA("📩 " + app + " पर " + who + " का मैसेज" + (lastIn.eng && hi !== text ? " (अंग्रेज़ी में आया है, हिंदी में): " : ": ") + hi + (can ? "\nजवाब देना हो तो बोलें: जवाब दो, और जो लिखना है।" : ""));
  };

  async function prepReply(txt){
    if (!lastIn) return sayA("❓ अभी कोई आया मैसेज नहीं है। पहले बोलें: गाड़ी मोड चालू");
    if (!lastIn.can) return sayA("⚠️ " + lastIn.who + " के इस मैसेज पर सीधा जवाब नहीं जा सकता।");
    let out = txt, en = false;
    if (lastIn.eng){ const t = await toEnglish(txt); if (t){ out = t; en = true; } }
    setD({kind: "reply", id: lastIn.id, who: lastIn.who, text: out});
    sayA("✍️ " + lastIn.who + " को जवाब" + (en ? " अंग्रेज़ी में जाएगा: " : ": ") + out + (en ? "\n(मतलब: " + txt + ")" : "") + "\nभेजना है तो बोलें: भेज दो। नहीं तो बोलें: रद्द।");
  }
  async function prepNew(to, txt){
    let n = ""; try { n = findNum(to); } catch(e) {}
    if (!n && typeof mcOn === "function" && mcOn()){   // डायरी में नहीं → मास्टर कनेक्टर के वर्कर/ग्राहक में नाम (राजू = Raju)
      try {
        const [u, c] = await Promise.all([mcQuery({from: [{collectionId: "users"}], select: sel("name", "mobile"), limit: 300}), mcQuery({from: [{collectionId: "tCustomers"}], select: sel("name", "mobile", "wa"), limit: 500})]);
        const all = [...(u.rows || []), ...(c.rows || [])].filter(r => r.name);
        const w = all.find(x => String(x.name).toLowerCase() === to.toLowerCase()) || all.find(x => window.nameHit && nameHit(x.name, to));
        if (w) n = String(w.mobile || w.wa || "").replace(/\D/g, "");
      } catch(e) {}
    }
    if (!n) return sayA("❓ " + to + " का नंबर डायरी में नहीं है। पहले बोलें: नंबर सेव, " + to + ", और नंबर।");
    if (n.length === 10) n = "91" + n;
    setD({kind: "new", num: n, who: to, text: txt});
    sayA("✍️ " + to + " को ये मैसेज जाएगा: " + txt + "\nभेजना है तो बोलें: भेज दो। नहीं तो बोलें: रद्द।");
  }
  function sendDraft(){
    const d = draft; setD(null); if (!d) return;
    if (d.kind === "reply"){
      const ok = A.replyNotif ? A.replyNotif(d.id, d.text) : false;
      return sayA(ok ? "✅ " + d.who + " को जवाब भेज दिया" : "⚠️ जवाब नहीं गया — मैसेज पुराना हो गया। उनका नया मैसेज आने पर फिर बोलें: जवाब दो");
    }
    const u = "https://wa.me/" + d.num + "?text=" + encodeURIComponent(d.text);
    const auto = !!(A.handOn && A.handOn() && A.waPkg && A.waPkg());
    try { if (auto) A.armSend(A.waPkg(), true); } catch(e) {}
    if (!(A.openWa && A.openWa(u))) A.openUrl(u);
    sayA(auto ? "✅ " + d.who + " को WhatsApp पर भेज रहा हूँ" : "🟢 WhatsApp में मैसेज भरकर खोल दिया — भेजें अपने-आप दबे, इसके लिए 30% Partner हाथ चालू करें");
  }

  if (typeof localCmd !== "function") return;
  const o = localCmd;
  window.localCmd = function(t){
    const s = String(t || "").trim(), f = flat(s), lf = f.toLowerCase();
    // 🎥 कैमरा
    const cam = /(कैमरा|कैमरे|केमरा|camera|शूटिंग|शुटिंग|shooting|डैशकैम|dashcam|वीडियो रिकॉर्डिंग|वीडियो रिकार्डिंग|video recording)/i.test(f) && f.length <= 50;
    if (cam && /(बंद|रोको|रोक दो|स्टॉप|stop|ऑफ|off|खत्म)/i.test(f)){ add("u", s); if (A.camStop) A.camStop(); return true; }
    if (cam && /(चालू|शुरू|ऑन|\bon\b|स्टार्ट|start|चलाओ|करो|कर दो)/i.test(f)){ add("u", s);
      const ok = A.camStart ? A.camStart() : false;
      add("a", ok ? "🎥 कैमरा चालू कर रहा हूँ…" : "🎥 कैमरा और माइक की इजाज़त दें — मिलते ही रिकॉर्डिंग शुरू होगी"); return true; }
    // 🚗 गाड़ी मोड
    if (/(गाड़ी|गाडी|ड्राइविंग|ड्राइव|driving)\s*(मोड)?\s*(चालू|ऑन|\bon\b|शुरू)/i.test(f)){ add("u", s);
      const ok = A.driveOn ? A.driveOn(true) : false;
      sayA(ok ? "🚗 गाड़ी मोड चालू। WhatsApp, Telegram और SMS में आया मैसेज बोलकर सुनाऊँगा।" : "🚗 आए मैसेज सुनाने के लिए एक बार इजाज़त चाहिए। सेटिंग खोल दी है — वहाँ 30% Partner गाड़ी मोड चालू करें, फिर बोलें: गाड़ी मोड चालू"); return true; }
    if (/(गाड़ी|गाडी|ड्राइविंग|ड्राइव|driving)\s*(मोड)?\s*(बंद|ऑफ|\boff\b)/i.test(f)){ add("u", s); if (A.driveOn) A.driveOn(false); setD(null); sayA("🚗 गाड़ी मोड बंद"); return true; }
    // ✅ पुष्टि
    if (draft){
      if (/^(भेज दो|भेजो|भेज|भेज दीजिए|हाँ भेजो|हां भेजो|हाँ भेज दो|हां भेज दो|हाँ|हां|ओके|ok|okay|सेंड|send|सेंड करो)$/i.test(lf)){ add("u", s); sendDraft(); return true; }
      if (/^(रद्द|रद|कैंसल|cancel|मत भेजो|नहीं|ना|रहने दो|छोड़ो|छोडो|छोड़ दो)/i.test(lf)){ add("u", s); setD(null); sayA("❌ ठीक है, नहीं भेजा"); return true; }
    }
    // 🔁 फिर से सुनाओ
    if (/^(आखिरी |आख़िरी |वो )?(मैसेज|मेसेज)\s*(फिर से|दोबारा)?\s*(सुनाओ|पढ़ो|पढो|बताओ)$/.test(f)){ add("u", s);
      if (!lastIn) return sayA("❓ अभी कोई आया मैसेज नहीं है"), true;
      sayA("📩 " + lastIn.who + " का मैसेज: " + (lastIn.hi || lastIn.text)); return true; }
    // ↩️ जवाब दो: ...
    let m = f.match(/^(?:जवाब|जबाब|रिप्लाई|reply)\s*(?:दो|दे दो|भेजो|करो|लिखो|में लिखो|में|भेज दो)?\s*[:：,\-]?\s*(.+)$/i);
    if (m && m[1].trim().length > 0 && !/^(दो|दे दो|भेजो)$/.test(m[1].trim())){ add("u", s); prepReply(m[1].trim()); return true; }
    if (/^(?:जवाब|जबाब|रिप्लाई|reply)\s*(दो|दे दो|भेजो|करो)?$/i.test(f)){ add("u", s); sayA("❓ क्या जवाब लिखना है? ऐसे बोलें: जवाब दो, ठीक है मैं आ रहा हूँ"); return true; }
    // ✉️ किसी को मैसेज
    m = f.match(/^(.+?)\s+को\s+(?:मैसेज|मेसेज|संदेश|message)\s*(?:भेजो|करो|लिखो|भेज दो|कर दो)?\s*[:：,\-]?\s*(.+)$/i);
    if (m){ add("u", s); prepNew(m[1].trim(), m[2].trim()); return true; }
    return o(t);
  };
})();
