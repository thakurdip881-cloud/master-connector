/* 📚 बॉस 6-12: रोज़ 15 मिनट की क्लास — 30% Partner रोज़ एक चीज़ सिखाता है: कौन सा बटन/पेज, कैसे इस्तेमाल, कौन सा मुफ़्त औज़ार कैसे चलाना.
   ऐप वाली क्लास फ़ोन में रखी जानकारी से (AI सीमा नहीं लगती, बिना नेट), बाहर के औज़ार वाली क्लास AI + Google खोज से ताज़ा.
   रोज़ तय समय पर याद (सूचना). "आज की क्लास" / "अगली क्लास" / "क्लास का समय 9".
   + 🧠 "मेरा कंटेंट समझो: …" — बॉस अपना काम/कंटेंट एक बार समझा दें, पार्टनर हर काम में उसी हिसाब से ढूँढे और बनाए. */
(function(){
  const A = window.DipAI || null; if (!A || window.DipClass) return; window.DipClass = 1;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } }, W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  // id = ऐप में उँगली से दिखाने वाला बटन; ai = बाहर का औज़ार (AI ताज़ा क्लास बनाएगा)
  const L = [
    {t: "🙏 राम राम — फ़ोन छुए बिना बात", id: "hfBtn", s: ["नीचे 🙏 राम राम बटन दबाएँ — एक बार", "बोलें: राम राम — पार्टनर भी राम राम बोलेगा", "फिर अपना काम बोलें, जैसे: फ़ोन का हाल", "अगला काम फिर राम राम से", "बंद करना: बोलें सुनना बंद"], p: "अभ्यास: राम राम बोलकर पूछें — आज का हिसाब"},
    {t: "📖 गाइड — हर बटन कहाँ है", id: "gdHB", s: ["ऊपर 📖 गाइड दबाएँ", "हर लाइन में 👉 दबाएँ — असली बटन उँगली से दिखेगा", "🔊 सुनाओ दबाएँ — पढ़ना नहीं पड़ेगा", "बोलकर भी: माइक कहाँ है"], p: "अभ्यास: बोलें — लिंक बटन कहाँ है"},
    {t: "✋ हाथ + ये पेज समझाओ", id: "", s: ["बोलें: सेटअप पूरा करो — हाथ चालू करवाएगा", "किसी भी पेज पर (जैसे YouTube) बोलें: राम राम, ये पेज समझाओ", "पार्टनर बताएगा क्या भरना है", "भरना: लिखो <नाम> · दबाना: 2 दबाओ · फिर: हो गया"], p: "अभ्यास: Chrome खोलकर बोलें — ये पेज समझाओ"},
    {t: "📱 बोलकर फ़ोन चलाना", id: "fonHB", s: ["टॉर्च चालू / टॉर्च बंद", "आवाज़ बढ़ाओ / कम करो", "वाई-फ़ाई चालू / बंद", "स्क्रीनशॉट लो · फ़ोन लॉक करो", "बैटरी सेटिंग खोलो — कोई भी सेटिंग"], p: "अभ्यास: बोलें — टॉर्च चालू, फिर टॉर्च बंद"},
    {t: "🔋 फ़ोन का हाल और सफ़ाई", id: "fonHB", s: ["ऊपर 📱 फ़ोन दबाएँ या बोलें: फ़ोन का हाल", "50 GB से कम जगह हो तो: जगह खाली करो", "हफ़्ते में एक बार फ़ोन बंद-चालू", "गर्म हो तो कैमरा थोड़ी देर बंद"], p: "अभ्यास: बोलें — फ़ोन का हाल"},
    {t: "📺 अपने चैनल जोड़ना", id: "chHB", s: ["ऊपर 📺 चैनल दबाएँ", "नीचे नाम लिखें, किस्म चुनें (कॉमेडी/फैमिली…), 💾 जोड़ें", "10-12 चैनल ऐसे ही जोड़ें", "गलत हो तो 🗑️ दो बार दबाकर हटाएँ"], p: "अभ्यास: अपना पहला चैनल जोड़ें"},
    {t: "🎬 आज का वीडियो (पूरा तैयार माल)", id: "chHB", s: ["📺 चैनल में किसी चैनल पर 🎬 आज का वीडियो", "मिलेगा: नाम, पहली लाइन, किरदार, सीन, AI लाइन, बोली, टैग, थंबनेल लाइन", "💡 अपना आइडिया — अपनी बात पर वीडियो", "बोलकर: <चैनल> का वीडियो बनाओ"], p: "अभ्यास: एक चैनल का आज का वीडियो बनवाएँ"},
    {t: "🎙️ आवाज़-फ़ाइल (मुफ़्त आवाज़)", id: "", s: ["आज का वीडियो बनने के बाद 🎙️ आवाज़-फ़ाइल बनाओ दबाएँ", "फ़ाइल Music › 30-Partner में बनती है", "वीडियो वाले ऐप में यही आवाज़ लगाएँ", "बोलकर: आवाज़ बनाओ"], p: "अभ्यास: एक आवाज़-फ़ाइल बनाकर सुनें"},
    {t: "🖼️ थंबनेल बनाना", id: "toolHB", s: ["ऊपर 🧰 औज़ार › 🖼️ थंबनेल", "🖼️ फ़ोटो चुनें, अक्षर लिखें (3-4 शब्द)", "YouTube (आड़ा) या Shorts (खड़ा) चुनें", "💾 सेव — गैलरी में Pictures › 30-Partner"], p: "अभ्यास: एक थंबनेल बनाकर सेव करें"},
    {t: "📝 सबटाइटल फ़ाइल", id: "toolHB", s: ["🧰 औज़ार › 📝 सबटाइटल", "आख़िरी वीडियो की बोली से .srt फ़ाइल बनती है", "Download › 30-Partner में मिलेगी", "YouTube Studio › सबटाइटल › फ़ाइल डालें"], p: "अभ्यास: एक सबटाइटल फ़ाइल बनाएँ"},
    {t: "🎞️ मुफ़्त वीडियो जोड़ने वाला ऐप (Adobe Premiere / VN)", ai: "Adobe Premiere mobile Android app (free) — import clips, cut, add voice file, add captions, export 1080x1920 for Shorts", id: "toolHB"},
    {t: "🤖 AI वीडियो बनाना (Kling / PixVerse)", ai: "making a short AI video for free on Kling AI or PixVerse from a text prompt or image, daily free credits, download without paying", id: "toolHB"},
    {t: "📤 YouTube पर वीडियो डालना (Studio)", ai: "uploading a YouTube Short from Android YouTube app / YouTube Studio: title, description, thumbnail, audience 'not made for kids', altered content question, schedule", id: ""},
    {t: "🚗 गाड़ी वाले वीडियो", id: "shootHB", s: ["बोलें: गाड़ी शुरू — कैमरा चालू", "अच्छा नज़ारा: ये अच्छा है", "बात लिखवानी: नोट <बात>", "गाड़ी बंद → अच्छे हिस्से काटो → वीडियो का सामान बनाओ"], p: "अभ्यास: 2 मिनट की छोटी शूटिंग करके देखें"},
    {t: "📰 रोज़ का कंटेंट + खोज", id: "khHB", s: ["ऊपर 📰 कंटेंट › अपने विषय जोड़ें", "समय चुनें — रोज़ सूचना आएगी", "कभी भी: खोजो <कुछ भी>", "कोई बात जाँचनी: जाँचो <बात>"], p: "अभ्यास: बोलें — खोजो आज YouTube पर क्या चल रहा है"},
    {t: "🤖 खुद करो — पार्टनर खुद काम करे", id: "", s: ["बोलें: खुद करो: <काम> (जैसे: खुद करो: YouTube खोलकर कॉमेडी सर्च करो)", "पार्टनर स्क्रीन पढ़कर खुद दबाएगा-लिखेगा", "कुछ पूछे तो बस जवाब बोलें", "रोकना: रुको"], p: "अभ्यास: खुद करो: Chrome खोलो"},
    {t: "🧠 पार्टनर को अपना काम समझाना", id: "", s: ["बोलें: मेरा कंटेंट समझो: <अपने काम की बात>", "जैसे: मेरे चैनल फैमिली कॉमेडी के हैं, गाँव की बोली, 30 सेकंड के", "फिर हर वीडियो, खोज और काम इसी हिसाब से", "देखना: मेरा कंटेंट दिखाओ"], p: "अभ्यास: अपने कंटेंट की 3-4 लाइन समझाएँ"},
    {t: "💾 बैकअप और ⬇️ अपडेट", id: "updHB", s: ["ऊपर 💾 बैकअप — सारा डेटा फ़ोन में सेव", "⬇️ अपडेट — नया संस्करण", "छोटे सुधार अब अपने-आप आते हैं (ऐप दोबारा खोलने पर)"], p: "अभ्यास: एक बार 💾 बैकअप दबाएँ"},
    {t: "📊 फ़ेसबुक पेज बनाना", ai: "creating a Facebook Page for a YouTube creator from an Android phone in India: steps, name, category, profile picture, link YouTube channel", id: ""},
    {t: "💰 चैनल से कमाई के नियम (YouTube Partner)", ai: "YouTube Partner Program requirements for Shorts and long videos in India, how AI videos can be monetized, what to avoid (reused content, copyright)", id: ""}
  ];
  const idx = () => Math.min(L.length - 1, Math.max(0, +S("cls_i", "0") || 0));
  function say(t){ try { A.speak && A.speak(String(t).replace(/[\p{Extended_Pictographic}️‍•"]/gu, " ")); } catch(e) {} }
  function lesson(i){
    const x = L[i]; if (!x) return;
    W("cls_day", new Date().toDateString());
    if (x.ai){
      // बाहर का औज़ार: AI ताज़ा क्लास (Google खोज से)
      window.__clsNext = i;
      try { lastVoice = true; } catch(e) {}
      send("[क्लास] आज की 15 मिनट क्लास (" + (i + 1) + "/" + L.length + "): " + x.t + ". Teach the Boss step by step in very simple Hindi: 6-8 numbered steps he can follow on his Android phone right now (exact button names as on screen), 2 common mistakes to avoid, and one 5-minute practice task at the end. Search Google for the latest way it works. Topic details: " + x.ai);
      return;
    }
    const d = add("a", "📚 आज की क्लास (" + (i + 1) + "/" + L.length + "): " + x.t + "\n\n" + x.s.map((s, k) => (k + 1) + ". " + s).join("\n") + "\n\n✍️ " + x.p);
    say("आज की क्लास: " + x.t + "। " + x.s.join("। ") + "। " + x.p);
    acts(d, i);
  }
  function acts(d, i){
    const x = L[i]; const act = document.createElement("div"); act.className = "act";
    const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
    if (x.id && document.getElementById(x.id)) mk("👉 दिखाओ", () => { try { const it = {id: x.id, n: x.t, t: x.s ? x.s[0] : ""}; window.guidePoint ? guidePoint(it) : document.getElementById(x.id).scrollIntoView(); } catch(e) {} });
    mk("🔁 फिर सुनाओ", () => say(x.t + "। " + (x.s ? x.s.join("। ") : "")));
    mk("✅ समझ गया", () => { act.remove(); W("cls_i", String(Math.min(L.length - 1, i + 1))); add("a", "👍 बढ़िया बॉस! अगली क्लास कल — या अभी बोलें: अगली क्लास"); });
    d.appendChild(act); try { scrollEnd(); } catch(e) {}
  }
  // AI क्लास का जवाब आया → बटन
  if (typeof addAnswer === "function"){ const oa = addAnswer; window.addAnswer = function(text){ const r = oa.apply(this, arguments);
    try { if (window.__clsNext != null){ const i = window.__clsNext; window.__clsNext = null; const d = add("a", "👇"); acts(d, i); } } catch(e) {} return r; }; }
  // चैट में लंबा prompt न दिखे
  if (typeof add === "function"){ const o0 = add; window.add = function(c, t){ if (c === "u" && typeof t === "string" && /^\[क्लास\]/.test(t)) return o0.call(this, c, "📚 " + (t.match(/क्लास \(\d+\/\d+\): ([^.]+)/) || [, "आज की क्लास"])[1]); return o0.apply(this, arguments); }; }

  // रोज़ की याद (सूचना) — फ़ोन की अपनी याद से, बिना नेट
  function remind(h){
    W("cls_time", String(h));
    if (!A.yaadAdd) return;
    try { const old = +S("cls_yaad", "0"); if (old && A.yaadDel) A.yaadDel(old); } catch(e) {}
    const k = new Date(); k.setHours(h, 0, 0, 0); if (k.getTime() < Date.now() + 60000) k.setDate(k.getDate() + 1);
    try { A.yaadAdd("📚 आज की 15 मिनट क्लास — 30% Partner खोलकर बोलें: आज की क्लास", String(k.getTime()), true);
      const all = JSON.parse(A.yaadAll() || "[]"); const me = all.filter(y => /15 मिनट क्लास/.test(y.text || "")).pop(); if (me) W("cls_yaad", String(me.id)); } catch(e) {}
  }
  setTimeout(() => { if (S("cls_set", "") !== "1"){ W("cls_set", "1"); remind(+S("cls_time", "20") || 20); } }, 5000);

  // 🧠 कंटेंट समझाना
  const prof = () => S("content_profile", "");
  const syncProf = () => { try { A.kaamProfile && A.kaamProfile(prof()); } catch(e) {} };
  setTimeout(syncProf, 3000);
  setTimeout(() => { try { const t = typeof ghTok === "function" ? ghTok() : ""; if (t && A.liveToken) A.liveToken(t); } catch(e) {} }, 3500);   // 🔄 नए सुधार बिना नया APK

  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim(); let m;
    if (/^\[/.test(s)) return o.apply(this, arguments);
    if (/^(आज\s*की|आज\s*का)\s*(क्लास|पाठ|सीख)\s*(शुरू\s*करो|दो|बताओ|सुनाओ)?\s*[।.]?$/.test(s)){ add("u", t); lesson(idx()); return true; }
    if (/^(अगली|अगला)\s*(क्लास|पाठ)\s*[।.]?$/.test(s)){ add("u", t); const i = Math.min(L.length - 1, idx() + (S("cls_day", "") === new Date().toDateString() ? 1 : 0)); W("cls_i", String(i)); lesson(i); return true; }
    if (/^(सारी|सभी|सब)\s*(क्लास|पाठ)\s*(दिखाओ|की\s*लिस्ट)?\s*[।.]?$/.test(s)){ add("u", t); add("a", "📚 सारी क्लास:\n" + L.map((x, i) => (i === idx() ? "👉 " : "") + (i + 1) + ". " + x.t).join("\n") + "\n\nकोई भी: क्लास 5"); return true; }
    if ((m = s.match(/^(?:क्लास|पाठ)\s*(\d{1,2})\s*$/))){ add("u", t); const i = Math.min(L.length, Math.max(1, +m[1])) - 1; W("cls_i", String(i)); lesson(i); return true; }
    if ((m = s.match(/^(?:क्लास|पाठ)\s*(?:का)?\s*(?:समय|टाइम)\s*[:：-]?\s*(\d{1,2})\s*(?:बजे)?\s*$/))){ add("u", t); const h = Math.min(23, +m[1]); remind(h); add("a", "⏰ रोज़ " + h + " बजे क्लास की याद आएगी"); return true; }
    if ((m = s.match(/^(?:मेरा|मेरे)\s*(?:कंटेंट|काम|चैनल)\s*(?:समझो|समझ\s*लो|याद\s*रखो)\s*[:：-]\s*([\s\S]{5,})$/))){ add("u", t);
      const v = (prof() ? prof() + "\n" : "") + m[1].trim(); W("content_profile", v.slice(-1500)); syncProf(); add("a", "🧠 समझ गया बॉस — अब हर वीडियो, खोज और काम इसी हिसाब से करूँगा। देखना हो तो: मेरा कंटेंट दिखाओ"); return true; }
    if (/^(मेरा|मेरे)\s*(कंटेंट|काम)\s*(दिखाओ|बताओ)\s*[।.]?$/.test(s)){ add("u", t); add("a", prof() ? "🧠 आपका कंटेंट:\n" + prof() + "\n\nमिटाना: मेरा कंटेंट मिटाओ" : "🧠 अभी कुछ नहीं समझाया — बोलें: मेरा कंटेंट समझो: …"); return true; }
    if (/^(मेरा|मेरे)\s*(कंटेंट|काम)\s*(मिटाओ|हटाओ|साफ़\s*करो)\s*[।.]?$/.test(s)){ add("u", t); W("content_profile", ""); syncProf(); add("a", "🗑️ मिटा दिया"); return true; }
    return o.apply(this, arguments); }; }
  if (typeof sysText === "function"){ const os = sysText; window.sysText = function(){
    let x = os.apply(this, arguments); if (prof()) x += "\nBOSS'S OWN CONTENT / WORK (he explained this himself — follow it for every idea, search and video): " + prof();
    return x; }; }
  window.DipClassL = L;
})();
