/* 😂 बॉस 5-12: कॉमेडी स्क्रिप्ट + टेक्स्ट एनिमेशन (फ़ोन में ही)
   • "कॉमेडी स्क्रिप्ट: शादी में खाना" / "कॉमेडी वीडियो बनाओ" → 6-8 छोटी लाइनों की स्क्रिप्ट
   • ▶️ एनिमेशन चलाओ → पूरी स्क्रीन पर एक-एक लाइन बड़े अक्षरों में, हिलते-उछलते (बिना नेट)
   • वीडियो चाहिए तो फ़ोन का "स्क्रीन रिकॉर्ड" चालू करके ▶️ दबाएँ
   • नेट/Gemini न हो तो फ़ोन में रखे मज़ेदार ढाँचे से स्क्रिप्ट बनती है */
(function(){
  if (!window.DipAI || window.DipComedy) return; window.DipComedy = 1;
  if (typeof localCmd !== "function") return;
  const flat = t => String(t || "").replace(/़/g, "").replace(/[।.!?]+$/, "").trim();
  let last = null, n = 0;

  async function gem(prompt){
    let ks = []; try { ks = keys(); } catch(e) {}
    if (!ks.length) return "";
    const mods = (typeof MODELS_FAST !== "undefined" ? MODELS_FAST : ["gemini-flash-lite-latest"]).slice(0, 3);
    for (let ki = 0; ki < ks.length; ki++) for (const m of mods){
      const k = ks[((typeof keyIdx === "number" ? keyIdx : 0) + ki) % ks.length];
      let r; try { r = await http("POST", "https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), "",
        {contents: [{role: "user", parts: [{text: prompt}]}], generationConfig: {temperature: 0.9, maxOutputTokens: 700}}); } catch(e) { return ""; }
      if (r.c === 200){ try { const b = typeof r.b === "string" ? JSON.parse(r.b) : r.b; return b.candidates[0].content.parts.map(p => p.text || "").join("").trim(); } catch(e) { return ""; } }
      if (r.c === 0) return "";
    }
    return "";
  }

  // बिना नेट: फ़ोन में रखे ढाँचे
  function offline(topic){
    const T = topic || "मोबाइल";
    const sets = [
      ["😎 आज बात करेंगे " + T + " की", "🤔 सबको लगता है " + T + " आसान है", "😅 पर पहली बार में ही…", "🙈 सब उल्टा हो गया!", "📞 मम्मी बोली: बेटा, ये क्या किया?", "😂 मैं बोला: एक्सपेरिमेंट!", "👍 लाइक करो, वरना अगला एक्सपेरिमेंट आप पर!"],
      ["📢 ब्रेकिंग न्यूज़: " + T, "🧐 वैज्ञानिक भी हैरान", "🐐 गाँव की बकरी ने पहले ही बता दिया था", "🤣 पर किसी ने सुना नहीं", "🎤 अब बकरी इंटरव्यू दे रही है", "😆 और हम लाइन में खड़े हैं", "🔔 ऐसी ख़बरों के लिए जुड़े रहें!"],
      ["😴 सुबह 6 बजे: आज " + T + " पक्का करूँगा", "☕ 7 बजे: पहले चाय", "📱 8 बजे: बस 5 मिनट रील", "😳 1 बजे: अरे! दोपहर हो गई", "🍛 2 बजे: खाने के बाद करूँगा", "🌙 रात 11 बजे: कल पक्का!", "😂 आप भी ऐसे ही हो? कमेंट करो!"]
    ];
    return sets[(n++) % sets.length];
  }

  function parse(t){
    let a = [];
    try { const m = t.match(/\[[\s\S]*\]/); if (m) a = JSON.parse(m[0]); } catch(e) {}
    if (!Array.isArray(a) || !a.length) a = t.split(/\n+/).map(s => s.replace(/^\s*[\d\-•*.)]+\s*/, "").trim());
    return a.map(s => String(s).trim()).filter(s => s && s.length < 140).slice(0, 8);
  }

  async function make(topic){
    const w = add("a", "😂 कॉमेडी स्क्रिप्ट बना रहा हूँ…"); w.classList.add("dots");
    try { setWork("partner", "😂 कॉमेडी स्क्रिप्ट", true); } catch(e) {}
    const t = await gem("Write a very short, clean, family-friendly Hindi comedy script for a 30-second phone video" + (topic ? " on the topic: " + topic : "") +
      ". Exactly 7 short lines in simple Hindi (Devanagari), each line max 12 words, start each line with one fitting emoji, last line is a funny call to like/share. No vulgarity, no insults to any group, no real people. Reply ONLY as a JSON array of 7 strings.");
    w.remove();
    let lines = t ? parse(t) : [], src = "✨ Gemini";
    if (lines.length < 3){ lines = offline(topic); src = "📴 फ़ोन में रखा ढाँचा (बिना नेट)"; }
    last = {topic: topic || "", lines};
    show(last, src);
  }

  function show(s, src){
    const d = add("a", "😂 कॉमेडी स्क्रिप्ट" + (s.topic ? " — " + s.topic : "") + " (" + src + ")\n\n" + s.lines.map((l, i) => (i + 1) + ". " + l).join("\n") +
      "\n\n👉 वीडियो चाहिए तो फ़ोन का स्क्रीन रिकॉर्ड चालू करें, फिर ▶️ दबाएँ");
    const act = document.createElement("div"); act.className = "act";
    const b = (txt, fn) => { const x = document.createElement("button"); x.textContent = txt; x.onclick = fn; act.appendChild(x); };
    b("▶️ एनिमेशन चलाओ", () => play(s.lines));
    b("🔁 नई स्क्रिप्ट", () => make(s.topic));
    b("📋 कॉपी", () => { const txt = s.lines.join("\n"); try { navigator.clipboard.writeText(txt); add("a", "📋 कॉपी हो गया"); } catch(e) { add("a", txt); } });
    d.appendChild(act);
    try { setWork("partner", "😂 स्क्रिप्ट तैयार ✅"); } catch(e) {}
  }

  // पूरी स्क्रीन पर टेक्स्ट एनिमेशन — सिर्फ़ CSS, बिना नेट
  function play(lines){
    if (!document.getElementById("cmdyCss")){
      const st = document.createElement("style"); st.id = "cmdyCss";
      st.textContent = "#cmdy{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;transition:background .6s}" +
        "#cmdy .ln{font-size:clamp(26px,8vw,54px);font-weight:800;color:#fff;line-height:1.25;text-shadow:0 4px 14px rgba(0,0,0,.45)}" +
        "#cmdy .x{position:absolute;top:12px;right:16px;font-size:14px;color:#fff;opacity:.7}" +
        "#cmdy .pg{position:absolute;bottom:18px;left:0;right:0;font-size:13px;color:#fff;opacity:.7}" +
        "@keyframes cPop{0%{transform:scale(.2) rotate(-8deg);opacity:0}60%{transform:scale(1.12) rotate(2deg);opacity:1}100%{transform:scale(1)}}" +
        "@keyframes cSlide{0%{transform:translateX(-110%);opacity:0}100%{transform:none;opacity:1}}" +
        "@keyframes cDrop{0%{transform:translateY(-120%);opacity:0}70%{transform:translateY(8%)}100%{transform:none;opacity:1}}" +
        "@keyframes cShake{0%,100%{transform:none}20%,60%{transform:translateX(-10px) rotate(-2deg)}40%,80%{transform:translateX(10px) rotate(2deg)}}";
      document.head.appendChild(st);
    }
    const old = document.getElementById("cmdy"); if (old) old.remove();
    const bg = ["#7c3aed", "#db2777", "#ea580c", "#0891b2", "#16a34a", "#2563eb", "#9333ea", "#dc2626"];
    const an = ["cPop .7s ease-out", "cSlide .6s ease-out", "cDrop .7s ease-out", "cPop .7s ease-out, cShake .6s .7s"];
    const o = document.createElement("div"); o.id = "cmdy";
    o.innerHTML = '<div class="x">✖ छूकर बंद करें</div><div class="ln"></div><div class="pg"></div>';
    document.body.appendChild(o);
    let i = 0, tm = 0, done = false;
    const stop = () => { if (done) return; done = true; clearTimeout(tm); o.remove(); };
    o.onclick = stop;
    const step = () => {
      if (done) return;
      if (i >= lines.length){ tm = setTimeout(stop, 1200); return; }
      const ln = o.querySelector(".ln");
      o.style.background = bg[i % bg.length];
      ln.textContent = lines[i]; ln.style.animation = "none"; void ln.offsetWidth; ln.style.animation = an[i % an.length];
      o.querySelector(".pg").textContent = (i + 1) + " / " + lines.length;
      const ms = Math.min(4500, 1600 + lines[i].length * 55);
      i++; tm = setTimeout(step, ms);
    };
    step();
  }
  window.comedyPlay = play;

  const o = localCmd;
  window.localCmd = function(t){
    const s = String(t || "").trim(), f = flat(s);
    if (f.length <= 80 && /(कॉमेडी|कोमेडी|कामेडी|comedy|फनी|funny|चुटकुला|जोक)/i.test(f) && /(स्क्रिप्ट|script|वीडियो|video|एनिमेशन|animation|बनाओ|बना दो|लिखो|दो)/i.test(f)){
      add("u", s);
      let topic = (f.split(/[:：]/)[1] || "").trim();
      if (!topic){ const m = f.match(/(?:पर|के बारे में|on|about)\s+(.+)$/i) || f.match(/^(.+?)\s+(?:पर|की|का)\s+(?:कॉमेडी|कोमेडी|comedy)/i); if (m) topic = m[1].trim(); }
      topic = topic.replace(/(कॉमेडी|कोमेडी|कामेडी|comedy|स्क्रिप्ट|script|वीडियो|video|एनिमेशन|animation|बनाओ|बना दो|लिखो|एक|वाला|वाली)/gi, "").trim();
      make(topic);
      return true;
    }
    if (last && /^(एनिमेशन|animation)\s*(चलाओ|दिखाओ|शुरू|चालू)?$/i.test(f)){ add("u", s); play(last.lines); return true; }
    return o(t);
  };
})();
