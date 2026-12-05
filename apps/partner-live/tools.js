/* 🧰 बॉस 6-12: वीडियो के औज़ार — (1) 🖼️ थंबनेल बनाने वाला (बिना नेट, ऐप के अंदर) (2) मुफ़्त औज़ारों के बटन + डालने वाली लाइन कॉपी
   (3) 📝 सबटाइटल फ़ाइल (.srt) — आख़िरी स्क्रिप्ट की बोली से. सब फ़्री, हल्का */
(function(){
  const A = window.DipAI || null; if (!A || window.DipTools) return; window.DipTools = 1;
  const $t = id => document.getElementById(id);
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } }, W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const ans = () => String(window.__lastAns || "");
  // आख़िरी चैनल-वीडियो जवाब से हिस्सा निकालना (1 नाम, 5 AI prompts, 6 बोली, 9 फ़ोटो की लाइन)
  function part(n){ const a = ans(); const m = a.match(new RegExp("(?:^|\\n)\\s*" + n + "[.)\\s:-]+([\\s\\S]*?)(?=\\n\\s*" + (n + 1) + "[.)\\s:-]|$)")); return m ? m[1].trim() : ""; }

  // ===== 🖼️ थंबनेल =====
  let box = null, img = null;
  const ST = {size: "yt", text: "", color: "#ffeb3b", pos: "bottom", bg: "#ff5722"};
  function draw(){
    const cv = $t("tnCv"); if (!cv) return;
    const W2 = ST.size === "yt" ? 1280 : 1080, H2 = ST.size === "yt" ? 720 : 1920;
    cv.width = W2; cv.height = H2; const g = cv.getContext("2d"); if (!g) return;
    if (img){ const r = Math.max(W2 / img.width, H2 / img.height), w = img.width * r, h = img.height * r; g.drawImage(img, (W2 - w) / 2, (H2 - h) / 2, w, h); }
    else { const gr = g.createLinearGradient(0, 0, W2, H2); gr.addColorStop(0, ST.bg); gr.addColorStop(1, "#1a237e"); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); }
    const t = (ST.text || "").trim(); if (!t) return;
    const words = t.split(/\s+/), lines = []; let cur = "";
    let fs = Math.round(W2 / (ST.size === "yt" ? 9 : 7));
    g.font = "900 " + fs + "px 'Noto Sans Devanagari', sans-serif";
    words.forEach(w => { const x = cur ? cur + " " + w : w; if (g.measureText(x).width > W2 * 0.9 && cur){ lines.push(cur); cur = w; } else cur = x; }); if (cur) lines.push(cur);
    while (lines.length * fs * 1.15 > H2 * 0.5 && fs > 40){ fs -= 6; g.font = "900 " + fs + "px 'Noto Sans Devanagari', sans-serif"; }
    const lh = fs * 1.18, total = lines.length * lh;
    let y = ST.pos === "top" ? H2 * 0.06 + fs : ST.pos === "middle" ? (H2 - total) / 2 + fs : H2 - total - H2 * 0.06 + fs;
    g.textAlign = "center"; g.lineJoin = "round";
    lines.forEach(l => { g.lineWidth = Math.max(8, fs / 7); g.strokeStyle = "#000"; g.strokeText(l, W2 / 2, y); g.fillStyle = ST.color; g.fillText(l, W2 / 2, y); y += lh; });
  }
  function show(){
    if (!box){ box = document.createElement("div"); box.id = "tnBox"; box.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom));font-size:17px"; document.body.appendChild(box); }
    if (!ST.text) ST.text = part(9) || part(1).replace(/^नाम[:：\s-]*/, "") || "";
    const opt = (id, arr, v) => '<select id="' + id + '" style="flex:1;padding:9px;border-radius:10px;background:#0b1220;color:var(--txt);border:1px solid var(--line);font:inherit">' + arr.map(a => '<option value="' + a[0] + '"' + (a[0] === v ? " selected" : "") + '>' + a[1] + '</option>').join("") + '</select>';
    box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="flex:1;font-size:20px">🖼️ थंबनेल बनाओ</b><button class="ib" id="tnClose">↩ वापस</button></div>'
      + '<canvas id="tnCv" style="width:100%;border-radius:12px;border:1px solid var(--line);background:#000"></canvas>'
      + '<button class="ib" id="tnPick" style="width:100%;margin-top:8px">🖼️ फ़ोटो चुनें (गैलरी से)</button>'
      + '<textarea id="tnTxt" rows="2" placeholder="फ़ोटो पर बड़े अक्षर (3-4 शब्द)" style="width:100%;margin-top:8px">' + (ST.text || "").replace(/</g, "&lt;") + '</textarea>'
      + '<div style="display:flex;gap:6px;margin-top:8px">' + opt("tnSize", [["yt", "YouTube (आड़ा)"], ["sh", "Shorts/Reels (खड़ा)"]], ST.size) + opt("tnPos", [["top", "ऊपर"], ["middle", "बीच में"], ["bottom", "नीचे"]], ST.pos) + '</div>'
      + '<div style="display:flex;gap:6px;margin-top:8px">' + opt("tnCol", [["#ffeb3b", "पीला"], ["#ffffff", "सफ़ेद"], ["#ff1744", "लाल"], ["#00e676", "हरा"], ["#40c4ff", "नीला"]], ST.color) + '</div>'
      + '<button class="big" id="tnSave" style="width:100%;margin-top:10px">💾 गैलरी में सेव करें</button>';
    box.style.display = "block"; box.scrollTop = 0;
    $t("tnClose").onclick = () => box.style.display = "none";
    $t("tnPick").onclick = () => { if (A.pickPhotoFull) A.pickPhotoFull(); else toast("नया संस्करण चाहिए"); };
    $t("tnTxt").oninput = e => { ST.text = e.target.value; draw(); };
    $t("tnSize").onchange = e => { ST.size = e.target.value; draw(); };
    $t("tnPos").onchange = e => { ST.pos = e.target.value; draw(); };
    $t("tnCol").onchange = e => { ST.color = e.target.value; draw(); };
    $t("tnSave").onclick = () => { draw(); let d = ""; try { d = $t("tnCv").toDataURL("image/png"); } catch(e) {}
      const p = d && A.saveImage ? A.saveImage(d, "थंबनेल") : ""; if (p) { toast("✅ सेव हो गया"); add("a", "✅ थंबनेल सेव: " + p + " — YouTube में वीडियो डालते समय 'थंबनेल' में यही चुनें।"); } else toast("⚠️ सेव नहीं हुआ"); };
    try { document.fonts && document.fonts.ready.then(draw); } catch(e) {}
    draw();
  }
  window.onThumbPhoto = d => { if (!d) return toast("फ़ोटो नहीं आई"); const i = new Image(); i.onload = () => { img = i; draw(); }; i.src = d; };

  // ===== 📝 सबटाइटल (.srt) =====
  function srt(src){
    let txt = src || part(6) || ans(); if (!txt.trim()) { add("e", "📝 पहले किसी चैनल का 🎬 आज का वीडियो बनवाएँ, या बोलें: सबटाइटल बनाओ: <बोली>"); return; }
    const lines = txt.split(/\n+/).map(l => l.replace(/^\s*[-•\d.)]+\s*/, "").trim()).filter(l => l && !/^\d+\s*$/.test(l));
    let t = 0.3; const f = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m].map(v => String(v).padStart(2, "0")).join(":") + ":" + x.toFixed(3).padStart(6, "0").replace(".", ","); };
    const out = lines.map((l, i) => { const words = l.split(/\s+/).length, d = Math.max(1.5, Math.min(7, words / 2.6)); const s = f(t) + " --> " + f(t + d); t += d + 0.15; return (i + 1) + "\n" + s + "\n" + l + "\n"; }).join("\n");
    const p = A.saveText ? A.saveText("सबटाइटल-" + Date.now().toString(36) + ".srt", "application/x-subrip", out) : "";
    add(p ? "a" : "e", p ? "✅ सबटाइटल फ़ाइल बनी (" + lines.length + " लाइन, करीब " + Math.round(t) + " सेकंड): " + p + "\nवीडियो वाले ऐप में 'Caption/Subtitle' में यही फ़ाइल डालें, या YouTube Studio › सबटाइटल › फ़ाइल अपलोड।" : "⚠️ फ़ाइल सेव नहीं हुई");
  }

  // ===== 🧰 मुफ़्त औज़ार =====
  const PS = q => "https://play.google.com/store/search?q=" + encodeURIComponent(q) + "&c=apps";
  const TOOLS = [
    {n: "🎞️ Adobe Premiere (वीडियो जोड़ना-काटना)", d: "मुफ़्त, बिना निशान, साफ़ 4K वीडियो", url: PS("Adobe Premiere video editor"), copy: () => part(6), cl: "बोली कॉपी"},
    {n: "🎞️ VN (वीडियो जोड़ना-काटना)", d: "मुफ़्त, बिना निशान, हल्का", url: PS("VN Video Editor"), copy: () => part(6), cl: "बोली कॉपी"},
    {n: "🤖 Kling (AI वीडियो)", d: "रोज़ मुफ़्त अंक — फ़ोटो/लाइन से वीडियो", url: "https://klingai.com", copy: () => part(5), cl: "AI लाइन कॉपी"},
    {n: "🤖 PixVerse (AI वीडियो)", d: "रोज़ मुफ़्त अंक", url: "https://pixverse.ai", copy: () => part(5), cl: "AI लाइन कॉपी"},
    {n: "🎨 Leonardo (AI तस्वीर/वीडियो)", d: "रोज़ मुफ़्त टोकन — किरदारों की तस्वीर", url: "https://leonardo.ai", copy: () => part(5), cl: "AI लाइन कॉपी"},
    {n: "✍️ PixelLab (फ़ोटो पर लिखना)", d: "मुफ़्त, बिना नेट भी", pkg: "com.imaginstudio.imagetools.pixellab", url: PS("PixelLab"), copy: () => part(9), cl: "फ़ोटो की लाइन कॉपी"}
  ];
  let tb = null;
  function tools(){
    if (!tb){ tb = document.createElement("div"); tb.id = "toolBox"; tb.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom));font-size:17px"; document.body.appendChild(tb); }
    tb.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="flex:1;font-size:20px">🧰 वीडियो के औज़ार</b><button class="ib" id="tlClose">↩ वापस</button></div>'
      + '<div style="display:flex;gap:8px;margin-bottom:10px"><button class="big" id="tlThumb" style="flex:1">🖼️ थंबनेल</button><button class="big" id="tlSrt" style="flex:1;background:var(--card);border:1px solid var(--line)">📝 सबटाइटल</button></div>'
      + '<div style="color:var(--mut);font-size:14px;margin-bottom:8px">पहले 📺 चैनल में "🎬 आज का वीडियो" बनवाएँ — फिर यहाँ हर औज़ार में डालने वाली लाइन एक दबाव में कॉपी।</div>'
      + TOOLS.map((x, i) => '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:8px"><b>' + x.n + '</b><br><span style="font-size:14px;color:var(--mut)">' + x.d + '</span>'
        + '<div class="act" style="display:flex;gap:6px;margin-top:8px"><button class="ib tlOpen" data-i="' + i + '">↗️ खोलो</button><button class="ib tlCopy" data-i="' + i + '">📋 ' + x.cl + '</button></div></div>').join("");
    tb.style.display = "block"; tb.scrollTop = 0;
    $t("tlClose").onclick = () => tb.style.display = "none";
    $t("tlThumb").onclick = () => { tb.style.display = "none"; show(); };
    $t("tlSrt").onclick = () => { tb.style.display = "none"; srt(); };
    tb.querySelectorAll(".tlOpen").forEach(b => b.onclick = () => { const x = TOOLS[+b.dataset.i]; if (!(x.pkg && A.openApp && A.openApp(x.pkg))) A.openUrl(x.url); });
    tb.querySelectorAll(".tlCopy").forEach(b => b.onclick = () => { const v = TOOLS[+b.dataset.i].copy(); if (!v) return toast("पहले 📺 में 🎬 आज का वीडियो बनवाएँ"); A.setClip(v); toast("📋 कॉपी — औज़ार में पेस्ट करें"); });
  }
  window.DipToolsUI = {tools, thumb: show, srt};
  const H = document.querySelector("header");
  if (H && !$t("toolHB")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "toolHB"; b.style.cssText = "border-color:#a3e635;color:#bef264"; b.innerHTML = "🧰<br><small>औज़ार</small>"; b.onclick = tools;
    const ed = $t("hbEdit"); H.insertBefore(b, ed || $t("setBtn"));
    try { const o = JSON.parse(S("hb_order", "[]")); const i = o.indexOf("toolHB"); if (i >= 0){ const nx = o.slice(i + 1).map(x => $t(x)).find(x => x); if (nx) H.insertBefore(b, nx); } } catch(e) {} }

  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim(); let m;
    if (/^\[/.test(s)) return o.apply(this, arguments);
    if (/^(थंबनेल|thumbnail)\s*(बनाओ|बना\s*दो|खोलो)?\s*[।.]?$/i.test(s)){ add("u", t); show(); return true; }
    if ((m = s.match(/^(?:सबटाइटल|सब\s*टाइटल|subtitle|कैप्शन\s*फ़ाइल)\s*(?:फ़ाइल|फाइल)?\s*(?:बनाओ|बना\s*दो)\s*[:：-]?\s*([\s\S]*)$/i))){ add("u", t.slice(0, 80)); srt(m[1]); return true; }
    if (/^(औज़ार|औजार|टूल|tools?)\s*(दिखाओ|खोलो)?\s*[।.]?$/i.test(s)){ add("u", t); tools(); return true; }
    return o.apply(this, arguments); }; }
})();
