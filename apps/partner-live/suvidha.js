/* 🗂️ सब एक जगह (बॉस 2-12) — इसी 30% Partner में (नया ऐप नहीं)
   🔍 खोज: फ़ोन की सारी फ़ाइलें (गैलरी, वीडियो, PDF, APK…) + Google Drive खोज
   💾 स्टोरेज: आपकी तय सीमा (जैसे 85%), पार हो तो एक बार सूचना + डबल फ़ाइल जाँच (हटाना सिर्फ़ आपकी हाँ से — पुराना तरीका)
   📱 ऐप रिकॉर्ड: हर ऐप की इंस्टॉल/अपडेट तारीख, रोज़ का बदलाव (नया/अपडेट/हटाया)
   💬 सोशल खाते: कौन से ऐप फ़ोन में हैं + कौन सा हुक्म चलता है
   🔐 सुरक्षा: अनुमतियाँ, बैकअप (पुराना वाला), Allow नियम
   सब सिर्फ़ पढ़ता/खोलता है — कुछ भी हटाता, बदलता या बाहर भेजता नहीं. कम डेटा: नेट नहीं लगता (Drive खोज छोड़कर).
   बोलें: "सब एक जगह" / "फ़ाइल खोजो <नाम>" / "स्टोरेज" / "ऐप रिकॉर्ड" / "सुरक्षा जाँच" / "सोशल खाते" / "ऐप समय" */
(function(){
  if (window.DipSab) return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const dt = t => t ? new Date(t).toLocaleDateString("hi-IN", {day: "2-digit", month: "2-digit", year: "numeric"}) : "—";
  const MB = b => b >= 1073741824 ? (b / 1073741824).toFixed(1) + " GB" : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + " MB";
  const today = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };   // फ़ोन की अपनी (भारत की) तारीख
  const sw = (k, st, live) => { try { setWork(k, st, live); } catch(e) {} };

  // ===== जवाब का इंतज़ार (Java → JS) =====
  const wait = {}; let n = 0;
  const call = (fnName, ...a) => new Promise(done => { const id = "k" + (++n); wait[id] = done;
    try { A[fnName](...a, id); } catch(e) { delete wait[id]; done(null); }
    setTimeout(() => { if (wait[id]) { delete wait[id]; done(null); } }, 30000); });
  window.onKhoj = (id, r) => { const f = wait[id]; delete wait[id]; let x = null; try { x = JSON.parse(r); } catch(e) {} f && f(x); };
  window.onApps = window.onKhoj;

  // ===== 💾 स्टोरेज =====
  function stor(){ try { const x = JSON.parse(A.storageInfo()); if (!x.total) return null; x.used = x.total - x.free; x.pc = Math.round(x.used * 100 / x.total); return x; } catch(e) { return null; } }
  const limit = () => +S("stor_limit", "85") || 85;
  function storCheck(quiet){
    const x = stor(); if (!x) return null;
    const over = x.pc >= limit(), last = S("stor_warn_day", "");
    if (over && last !== today()){ put("stor_warn_day", today());   // दिन में सिर्फ़ 1 बार
      if (quiet) toast("💾 फ़ोन " + x.pc + "% भरा — आपकी सीमा " + limit() + "%। बोलें: स्टोरेज"); }
    return x;
  }

  // ===== 📱 ऐप रिकॉर्ड (तारीखवार) =====
  async function appsSnap(){
    const L = await call("appsList"); if (!Array.isArray(L)) return null;
    const old = J("app_snap", null), log = J("app_log", []), now = {}, d = today();
    L.forEach(a => now[a.p] = {n: a.n, v: a.v, u: a.u, i: a.i});
    if (old){
      L.forEach(a => { const o = old[a.p];
        if (!o) log.unshift({d, p: a.p, n: a.n, k: "नया", to: a.v});
        else if (o.v !== a.v || o.u !== a.u) log.unshift({d, p: a.p, n: a.n, k: "अपडेट", from: o.v, to: a.v}); });
      Object.keys(old).forEach(p => { if (!now[p]) log.unshift({d, p, n: old[p].n, k: "हटाया", from: old[p].v}); });
    }
    put("app_snap", JSON.stringify(now)); put("app_log", JSON.stringify(log.slice(0, 200))); put("app_snap_day", d);
    return {L, log};
  }

  // ===== 🔐 अनुमतियाँ =====
  const PERM = {mic: "🎤 माइक (बोलकर हुक्म)", notify: "🔔 सूचना", files: "🗂️ सारी फ़ाइलें (खोज, डबल फ़ाइल)", install: "⬇️ अपडेट इंस्टॉल", alarm: "⏰ ठीक समय पर याद", usage: "⏱️ ऐप का समय (Usage Access)"};
  const perms = () => { try { return JSON.parse(A.permsInfo()); } catch(e) { return {}; } };

  // ===== 💬 सोशल खाते =====
  const SOC = [["🟢", "WhatsApp", ["com.whatsapp", "com.whatsapp.w4b"], "बोलें: व्हाट्सऐप पर भेजो …"], ["✈️", "Telegram", ["org.telegram.messenger"], "बोलें: टेलीग्राम पर भेजो …"],
    ["📘", "Facebook", ["com.facebook.katana", "com.facebook.lite"], "बोलें: फ़ेसबुक पर पोस्ट …"], ["📸", "Instagram", ["com.instagram.android"], "बोलें: इंस्टाग्राम खोलो"],
    ["▶️", "YouTube", ["com.google.android.youtube"], "बोलें: यूट्यूब खोलो"], ["✉️", "Gmail", ["com.google.android.gm"], "बोलें: जीमेल खोलो"]];
  const pv = p => { try { return (A.pkgVer && A.pkgVer(p)) || ""; } catch(e) { return ""; } };

  // ===== पेज =====
  let open_ = false, tab = "find", found = [], appsL = null, busyF = false;
  const css = document.createElement("style");
  css.textContent = "#sbBox{position:fixed;inset:0;z-index:61;background:#0b1220;display:none;flex-direction:column}#sbBox .r{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:8px}#sbBox .m{color:var(--mut);font-size:13px}#sbBox h4{margin:12px 0 6px;color:#93c5fd}#sbTabs{display:flex;gap:5px;padding:6px 8px;overflow-x:auto}#sbTabs button{flex:1;padding:10px 6px;font-size:13.5px;border-radius:12px;white-space:nowrap}#sbTabs button.on{background:#1d4ed8;color:#fff}#sbBox input,#sbBox select{padding:11px;font-size:16px;border-radius:12px;background:var(--card);color:var(--txt);border:1px solid var(--line)}#sbBox .bar{height:14px;border-radius:7px;background:#1e293b;overflow:hidden}#sbBox .bar i{display:block;height:100%}";
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "sbBox";
  box.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13203a"><b style="flex:1;color:#93c5fd">🗂️ सब एक जगह</b><button class="ib" id="sbX">✖</button></div>' +
    '<div id="sbTabs"><button data-t="find">🔍 खोज</button><button data-t="stor">💾 स्टोरेज</button><button data-t="apps">📱 ऐप</button><button data-t="soc">💬 सोशल</button><button data-t="sec">🔐 सुरक्षा</button></div>' +
    '<div id="sbBody" style="flex:1;overflow-y:auto;padding:6px 12px"></div>';
  document.body.appendChild(box);
  const $s = id => document.getElementById(id);
  const KIND = {all: "सब", image: "🖼️ फ़ोटो", video: "🎬 वीडियो", doc: "📄 PDF/डॉक", audio: "🎵 ऑडियो", apk: "📦 APK"};

  function draw(){
    if (!open_) return; const H = [];
    box.querySelectorAll("#sbTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
    if (tab === "find"){
      H.push('<div style="display:flex;gap:6px;margin:4px 0 8px"><input id="sbQ" placeholder="फ़ाइल का नाम (खाली = सबसे नई)" style="flex:1;min-width:0" value="' + esc(S("sb_q", "")) + '"><button id="sbGo" style="padding:0 14px;border-radius:12px">🔍</button></div>');
      H.push('<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + Object.entries(KIND).map(([k, v]) => '<button data-k="' + k + '" style="padding:7px 10px;border-radius:10px' + (S("sb_k", "all") === k ? ';background:#1d4ed8;color:#fff' : '') + '">' + v + '</button>').join("") + '</div>');
      H.push('<button id="sbDrive" style="width:100%;padding:11px;border-radius:12px;margin-bottom:8px">📁 यही नाम Google Drive में खोजें</button>');
      if (busyF) H.push('<div class="m">⏳ खोज रहा हूँ…</div>');
      else if (!found.length) H.push('<div class="m">' + (S("sb_done", "") ? "कुछ नहीं मिला — दूसरा नाम लिखें" : "नाम लिखकर 🔍 दबाएँ, या बोलें: फ़ाइल खोजो <नाम>") + '</div>');
      else {
        // तारीख के हिसाब से व्यवस्थित
        let lastD = ""; H.push('<div class="m" style="margin-bottom:6px">' + found.length + ' फ़ाइल मिलीं · कुल ' + MB(found.reduce((a, f) => a + f.s, 0)) + '</div>');
        found.forEach((f, i) => { const d = dt(f.d); if (d !== lastD){ H.push('<h4>📅 ' + d + '</h4>'); lastD = d; }
          const ic = /^image/.test(f.m) ? "🖼️" : /^video/.test(f.m) ? "🎬" : /^audio/.test(f.m) ? "🎵" : /pdf/.test(f.m) ? "📄" : /\.apk$/i.test(f.n) ? "📦" : "📎";
          H.push('<div class="r" data-i="' + i + '"><span style="font-size:18px">' + ic + '</span><div style="flex:1;min-width:0"><b style="word-break:break-all">' + esc(f.n) + '</b><div class="m">' + MB(f.s) + ' · ' + esc(f.f || "/") + '</div></div><button data-o="' + i + '">खोलें</button></div>'); });
      }
    } else if (tab === "stor"){
      const x = stor();
      if (!x) H.push('<div class="m">⚠️ स्टोरेज नहीं पढ़ पाया (नया संस्करण चाहिए)</div>');
      else { const col = x.pc >= limit() ? "#ef4444" : x.pc >= limit() - 10 ? "#f59e0b" : "#22c55e";
        H.push('<div class="r"><div style="flex:1"><b>📱 फ़ोन स्टोरेज: ' + x.pc + '% भरा</b><div class="bar" style="margin:8px 0"><i style="width:' + x.pc + '%;background:' + col + '"></i></div><div class="m">भरा ' + MB(x.used) + ' · खाली ' + MB(x.free) + ' · कुल ' + MB(x.total) + '</div>' +
          (x.pc >= limit() ? '<div style="color:#fca5a5;margin-top:4px">⚠️ आपकी सीमा (' + limit() + '%) पार — नीचे डबल फ़ाइल जाँचें</div>' : '<div class="m" style="margin-top:4px">✅ सीमा (' + limit() + '%) के अंदर</div>') + '</div></div>'); }
      H.push('<h4>🎯 स्टोरेज की सीमा</h4><div style="display:flex;gap:6px">' + [70, 80, 85, 90].map(v => '<button data-lim="' + v + '" style="flex:1;padding:10px;border-radius:10px' + (limit() === v ? ';background:#1d4ed8;color:#fff' : '') + '">' + v + '%</button>').join("") + '</div>');
      H.push('<div class="m" style="margin-top:4px">सीमा पार होते ही दिन में एक बार सूचना आएगी। कुछ भी अपने-आप नहीं हटेगा।</div>');
      H.push('<h4>🧹 जगह बनाना</h4><button id="sbDup" style="width:100%;padding:12px;border-radius:12px;margin-bottom:6px">👯 डबल फ़ाइल ढूँढो (हटाने से पहले आपकी हाँ)</button>');
      H.push('<button id="sbBig" style="width:100%;padding:12px;border-radius:12px">🐘 सबसे बड़ी वीडियो दिखाओ</button>');
    } else if (tab === "apps"){
      if (!appsL) { H.push('<div class="m">⏳ ऐप की सूची ला रहा हूँ…</div>'); appsSnap().then(r => { appsL = r ? r.L : []; draw(); }); }
      else {
        const log = J("app_log", []);
        H.push('<h4>🕒 हाल के बदलाव</h4>' + (log.length ? log.slice(0, 15).map(l => '<div class="m">' + esc(l.d) + ' · ' + ({नया: "🆕", अपडेट: "⬆️", हटाया: "🗑️"}[l.k] || "") + ' ' + esc(l.n) + ' — ' + esc(l.k) + (l.from ? ' ' + esc(l.from) : '') + (l.to ? ' → ' + esc(l.to) : '') + '</div>').join("") : '<div class="m">आज से रिकॉर्ड शुरू — कल से हर बदलाव यहाँ दिखेगा</div>'));
        const U = appsL.filter(a => !a.sys).sort((a, b) => b.u - a.u);
        H.push('<h4>📱 आपके ऐप (' + U.length + ') — आख़िरी अपडेट के हिसाब से</h4>');
        U.forEach(a => H.push('<div class="r"><div style="flex:1;min-width:0"><b>' + esc(a.n) + '</b> <span class="m">v' + esc(a.v) + '</span><div class="m">अपडेट: ' + dt(a.u) + ' · इंस्टॉल: ' + dt(a.i) + '</div></div><button data-ai="' + esc(a.p) + '">ℹ️</button></div>'));
      }
    } else if (tab === "soc"){
      H.push('<div class="m" style="margin-bottom:6px">आपके हुक्म पर 30% Partner मैसेज/पोस्ट तैयार करके ऐप खोलता है — भेजें/पोस्ट आप खुद दबाते हैं (बिना आपकी हाँ कुछ बाहर नहीं जाता)।</div>');
      SOC.forEach(s => { const v = s[2].map(pv).find(Boolean);
        H.push('<div class="r"><span style="font-size:18px">' + s[0] + '</span><div style="flex:1"><b>' + s[1] + '</b> ' + (v ? "✅ फ़ोन में है" : "➖ फ़ोन में नहीं") + '<div class="m">' + esc(s[3]) + '</div></div></div>'); });
      H.push('<div class="m">खाते में लॉगिन आप खुद ऐप में करते हैं — 30% Partner आपका पासवर्ड नहीं रखता।</div>');
    } else {
      const P = perms(); H.push('<h4>🔐 अनुमतियाँ</h4>');
      Object.entries(PERM).forEach(([k, v]) => H.push('<div class="r"><div style="flex:1"><b>' + v + '</b> ' + (P[k] === true ? "✅ मिली" : P[k] === false ? "❌ नहीं मिली" : "—") + '</div>' + (P[k] === false ? '<button data-perm="' + k + '">खोलें</button>' : '') + '</div>'));
      H.push('<h4>🗄️ बैकअप</h4><div class="m">' + esc(($s("bkStat") || {}).textContent || "") + '</div><div style="display:flex;gap:6px;margin-top:6px"><button id="sbBk" style="flex:1;padding:11px;border-radius:12px">💾 फ़ोन में बैकअप</button><button id="sbBkc" style="flex:1;padding:11px;border-radius:12px">☁️ ऑनलाइन बैकअप</button></div>');
      H.push('<h4>🛡️ नियम</h4><div class="m">• फ़ाइल हटाना, बाहर मैसेज, पैसा, किसी खाते में लॉगिन, नया APK/लाइव साइट — सिर्फ़ आपकी ✅ Allow से<br>• चाबी/Token 🔒 लॉक — कोई AI न देखे, न बदले<br>• पुराना कनेक्टर बिना आपकी हाँ नहीं बदलता</div>');
    }
    const b = $s("sbBody"), y = b.scrollTop; b.innerHTML = H.join(""); b.scrollTop = y; bind(b);
  }
  async function find(q, kind){
    if (!A || !A.khojFind) return toast("नया संस्करण चाहिए");
    const P = perms(); if (P.files === false) toast("🗂️ सारी फ़ाइलों की अनुमति नहीं — कुछ फ़ाइलें छूट सकती हैं (🔐 सुरक्षा में देखें)");
    put("sb_q", q || ""); put("sb_k", kind || "all"); busyF = true; found = []; draw(); sw("files", "🔍 फ़ाइल खोज रहा हूँ: " + (q || "सबसे नई"), true);
    const r = await call("khojFind", q || "", kind || "all", 150); busyF = false; put("sb_done", "1");
    if (!Array.isArray(r)){ sw("files", "रुका: खोज नहीं हो पाई"); found = []; }
    else { found = r; sw("files", found.length + " फ़ाइल मिलीं ✅"); }
    draw(); return found;
  }
  function bind(b){
    const q = $s("sbQ"); if (q){ $s("sbGo").onclick = () => find(q.value.trim(), S("sb_k", "all")); q.onkeydown = e => { if (e.key === "Enter") find(q.value.trim(), S("sb_k", "all")); }; }
    b.querySelectorAll("button[data-k]").forEach(el => el.onclick = () => find(($s("sbQ") || {}).value || "", el.dataset.k));
    const dv = $s("sbDrive"); if (dv) dv.onclick = () => { const t = (($s("sbQ") || {}).value || "").trim(); A.openUrl(t ? "https://drive.google.com/drive/search?q=" + encodeURIComponent(t) : "https://drive.google.com/drive/my-drive"); sw("drive", "📁 Drive खोज खोली"); };
    b.querySelectorAll("button[data-o]").forEach(el => el.onclick = () => { const f = found[+el.dataset.o]; if (f && !A.openFile(f.u, f.m)) toast("नहीं खुली"); });
    b.querySelectorAll("button[data-lim]").forEach(el => el.onclick = () => { put("stor_limit", el.dataset.lim); put("stor_warn_day", ""); draw(); });
    const du = $s("sbDup"); if (du) du.onclick = () => { close(); if (typeof dupRun === "function") dupRun(); };
    const bg = $s("sbBig"); if (bg) bg.onclick = async () => { tab = "find"; put("sb_q", ""); await find("", "video"); found.sort((a, c) => c.s - a.s); draw(); };
    b.querySelectorAll("button[data-ai]").forEach(el => el.onclick = () => A.appInfo && A.appInfo(el.dataset.ai));
    b.querySelectorAll("button[data-perm]").forEach(el => el.onclick = () => (el.dataset.perm === "usage" && A.usageOpen) ? A.usageOpen() : (A.appInfo && A.appInfo("")));
    const bk = $s("sbBk"); if (bk) bk.onclick = () => { try { bkSave(false); } catch(e) { toast("नहीं हो पाया"); } };
    const bc = $s("sbBkc"); if (bc) bc.onclick = () => { toast("☁️ ऑनलाइन बैकअप ले रहा हूँ…"); try { bkCloud().then(m => toast(m)).catch(() => toast("⚠️ नहीं हो पाया")); } catch(e) {} };
  }
  function open(t){ open_ = true; if (t) tab = t; box.style.display = "flex"; draw(); }
  function close(){ open_ = false; box.style.display = "none"; }
  box.querySelectorAll("#sbTabs button").forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  $s("sbX").onclick = close;
  // मुख्य पेज के सॉफ़्टवेयर पेज में 🗂️ बटन
  try { const re = $s("swRe"); if (re){ const b = document.createElement("button"); b.className = "ib"; b.textContent = "🗂️"; b.title = "सब एक जगह"; b.onclick = () => open("find"); re.parentNode.insertBefore(b, re); } } catch(e) {}


  // ===== 📅 "मेरा आज का पूरा काम दिखाओ" (हुक्म 2-12): फ़ाइलें, ऐप अपडेट, स्टोरेज, डबल फ़ाइल, सोशल, कमाई, अधूरे काम — सब फ़ोन से, नेट नहीं =====
  try { const oD = window.onDup; window.onDup = function(kind, raw){ try { if (kind === "scan"){ const r = JSON.parse(raw); if (!r.err) put("dup_last", JSON.stringify({at: Date.now(), cnt: r.cnt || 0, bytes: r.bytes || 0, n: r.n || 0})); } } catch(e) {} return oD && oD.apply(this, arguments); }; } catch(e) {}
  async function todayAll(){
    sw("partner", "📅 आज का पूरा काम जोड़ रहा हूँ…", true);
    const t0 = new Date(); t0.setHours(0, 0, 0, 0); const d = today(), L = ["📅 आज का पूरा काम — " + new Date().toLocaleDateString("hi-IN")];
    // 1. आज आई फ़ाइलें
    let F = []; try { if (A && A.khojFind){ const r = await call("khojFind", "", "all", 300); F = Array.isArray(r) ? r.filter(f => f.d >= t0.getTime()) : []; } } catch(e) {}
    const kind = f => /^image/.test(f.m) ? "फ़ोटो" : /^video/.test(f.m) ? "वीडियो" : /pdf|document|sheet|text/.test(f.m) ? "डॉक" : /\.apk$/i.test(f.n) ? "APK" : "दूसरी";
    const kc = {}; F.forEach(f => kc[kind(f)] = (kc[kind(f)] || 0) + 1);
    L.push("", "📁 आज आई फ़ाइलें: " + (F.length ? F.length + " (" + Object.entries(kc).map(([k, n]) => k + " " + n).join(", ") + ") · " + MB(F.reduce((a, f) => a + f.s, 0)) : (A && A.khojFind ? "कोई नहीं" : "नए संस्करण में")));
    F.slice(0, 5).forEach(f => L.push("   • " + f.n));
    // 2. आज अपडेट हुए ऐप
    let lg = []; try { await appsSnap(); lg = J("app_log", []).filter(x => x.d === d); } catch(e) {}
    L.push("", "📱 आज ऐप में बदलाव: " + (lg.length ? lg.length : "कोई नहीं")); lg.slice(0, 8).forEach(x => L.push("   • " + x.n + " — " + x.k + (x.to ? " " + x.to : "")));
    // 3. स्टोरेज
    const st = stor(); L.push("", "💾 फ़ोन स्टोरेज: " + (st ? "खाली " + MB(st.free) + " · " + st.pc + "% भरा (सीमा " + limit() + "%)" + (st.pc >= limit() ? " ⚠️" : " ✅") : "पता नहीं चला"));
    // 4. डबल फ़ाइल
    const dl = J("dup_last", null); L.push("", "👯 डबल फ़ाइल: " + (dl ? (dl.cnt ? dl.cnt + " मिलीं (" + MB(dl.bytes) + ")" : "कोई नहीं") + " · आख़िरी जाँच " + new Date(dl.at).toLocaleString("hi-IN") : "अभी जाँच नहीं हुई — बोलें: डबल फ़ाइल"));
    // 5. सोशल मीडिया
    const ps = J("inc_posts", []).filter(x => x.at >= t0.getTime()); const NM = {yt: "YouTube", fb: "Facebook", tg: "Telegram"};
    L.push("", "📣 सोशल मीडिया (30% Partner से): " + (ps.length ? ps.length + " पोस्ट (" + Object.entries(ps.reduce((a, x) => (a[x.to] = (a[x.to] || 0) + 1, a), {})).map(([k, n]) => (NM[k] || k) + " " + n).join(", ") + ")" : "आज कोई पोस्ट नहीं"));
    // 6. कमाई
    try { const w = window.DipIncome; if (w){ const s = w.sum(d, d); L.push("", "💰 आज की कमाई: ₹" + Math.round(s.total).toLocaleString("en-IN") + (Object.keys(s.by).length ? " (" + Object.entries(s.by).map(([k, v]) => ({yt: "YouTube", fb: "Facebook", tg: "Telegram", ref: "रेफ़रल", aff: "एफ़िलिएट", prod: "सामान", free: "फ़्रीलांस", oth: "दूसरा"}[k] || k) + " ₹" + Math.round(v)).join(", ") + ")" : "")); } } catch(e) {}
    // 7. अधूरे काम
    const pend = [];
    try { (window.DipHub ? DipHub.tasks() : []).filter(x => x.at >= t0.getTime() && x.st === "failed").slice(0, 5).forEach(x => pend.push("❌ " + x.text.slice(0, 50) + (x.err ? " — " + x.err.slice(0, 50) : ""))); } catch(e) {}
    try { (typeof lvCmds !== "undefined" ? lvCmds : []).filter(c => c.status !== "done").slice(0, 5).forEach(c => pend.push((c.status === "sawal" ? "❓ " : "🕒 ") + "Claude: " + String(c.text || "").replace(/^\[30% Partner\]\s*/, "").slice(0, 60))); } catch(e) {}
    try { (window.DipLimit ? DipLimit.queue() : []).forEach(q => pend.push("🗂️ कतार: " + (q.type === "review" ? "दूसरे AI से जाँच" : String(q.text || "").slice(0, 60)))); } catch(e) {}
    L.push("", "⏳ अधूरे काम: " + (pend.length ? pend.length : "कोई नहीं")); pend.forEach(x => L.push("   " + x));
    try { if (window.DipLimit) L.push("", DipLimit.summary()); } catch(e) {}
    sw("partner", "📅 आज का काम तैयार ✅");
    return L.join("\n");
  }
  // ===== ⏱️ ऐप का समय (Usage Access) =====
  function usageText(){
    if (!A || !A.usageOk) return "⏱️ यह सुविधा नए संस्करण में है — 30% Partner अपडेट करें";
    if (!A.usageOk()){ try { A.usageOpen(); } catch(e) {} return "⏱️ अनुमति नहीं मिली है।\nसेटिंग खुल गई है → सूची में \"30% Partner\" दबाएँ → चालू करें → वापस आकर फिर बोलें: ऐप समय"; }
    let L = []; try { L = JSON.parse(A.usageToday(10)); } catch(e) {}
    if (!L.length) return "⏱️ आज अभी किसी ऐप में 1 मिनट से ज़्यादा समय नहीं लगा";
    const hm = m => m >= 60 ? Math.floor(m / 60) + " घंटा " + (m % 60) + " मिनट" : m + " मिनट";
    return "⏱️ आज किस ऐप में कितना समय\n\n" + L.map((x, i) => (i + 1) + ". " + x.n + " — " + hm(x.m)).join("\n");
  }
  // ===== 🎤 हुक्म (लिखकर/बोलकर) =====
  const CMD = [
    [/^\s*(रात\s*की|दिन\s*की\s*पूरी)\s*रिपोर्ट\s*(दिखाओ|दो)?\s*$/i, () => nightReport(true)],
    [/^\s*(मेरा\s*)?आज\s*का\s*(पूरा\s*)?(काम|हिसाब|सार|रिपोर्ट)\s*(दिखाओ|बताओ|दो)?\s*[।.!?]?\s*$/i, () => todayAll().then(t => addAnswer(t))],
    [/^\s*(सब\s*एक\s*जगह|फ़ाइल\s*मैनेजर|फाइल\s*मैनेजर)\s*$/i, () => open("find")],
    [/^\s*(?:फ़ाइल|फाइल|फोटो|फ़ोटो|वीडियो|पीडीएफ|pdf)\s*(?:खोजो|ढूँढो|ढूंढो|खोज|search)\s*[:：-]?\s*(.*)$/i, (m, t) => { const k = /फोटो|फ़ोटो/.test(t) ? "image" : /वीडियो/.test(t) ? "video" : /पीडीएफ|pdf/i.test(t) ? "doc" : "all"; open("find"); find((m[1] || "").trim(), k); }],
    [/^\s*(स्टोरेज|storage|जगह\s*कितनी|फ़ोन\s*कितना\s*भरा)\s*(जाँचो|देखो|दिखाओ)?\s*$/i, () => open("stor")],
    [/^\s*(ऐप\s*(का\s*)?(रिकॉर्ड|हिसाब|लिस्ट|सूची)|app\s*record)\s*$/i, () => open("apps")],
    [/^\s*(सोशल\s*(खाते|अकाउंट|मीडिया))\s*$/i, () => open("soc")],
    // ⏱️ बॉस 5-12: "ऐप समय" — आज किस ऐप में कितना समय (Usage Access, सिर्फ़ फ़ोन में)
    [/^\s*(ऐप\s*(का\s*)?समय|आज\s*(कौन\s*सा\s*)?ऐप\s*कितना\s*(चला|चले)|app\s*time)\s*[।.!?]?\s*$/i, () => addAnswer(usageText())],
    [/^\s*(सुरक्षा|अनुमति|permission)\s*(जाँचो|जाँच|देखो|दिखाओ)?\s*$/i, () => open("sec")]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    for (const [rx, f] of CMD){ const m = String(t || "").match(rx); if (m){ add("u", t); f(m, t); return true; } }
    return o.apply(this, arguments); }; }

  // 🌙 रात 9 बजे की पूरी रिपोर्ट (बॉस 2-12): 9 बजे फ़ोन पर याद-सूचना (हर रोज़, एक बार लगती है) → ऐप खुलते ही पूरी रिपोर्ट (दिन में 1 बार)
  async function nightReport(force){
    const d = new Date(); if (!force && (d.getHours() < 21 || S("night_rep_day", "") === today())) return;
    put("night_rep_day", today());
    let t = ""; try { t = await todayAll(); } catch(e) { t = "📅 आज का हिसाब नहीं बन पाया"; }
    let h = ""; try { if (window.DipHub){ const T = DipHub.tasks().filter(x => x.at >= new Date().setHours(0, 0, 0, 0)); h = "\n\n📋 आज के हुक्म: " + T.length + " · पूरे " + T.filter(x => x.st === "done").length + " · रुके " + T.filter(x => x.st === "failed").length; } } catch(e) {}
    let w = ""; try { const HH = JSON.parse(localStorage.getItem("hub_hist") || "[]").filter(x => x.at >= new Date().setHours(0, 0, 0, 0)); if (HH.length) w = "\n⏰ आज की 30-मिनट जाँचें: " + HH.length + " · जिनमें कुछ खराब मिला: " + HH.filter(x => x.bad.length).length; } catch(e) {}
    addAnswer("🌙 रात 9 बजे की पूरी रिपोर्ट\n\n" + t.replace(/^📅[^\n]*\n/, "") + h + w);
  }
  setTimeout(() => nightReport(false), 40000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(() => nightReport(false), 4000); });
  setTimeout(() => { try { if (S("night_yaad", "") !== "1" && A && A.yaadAdd){ const n = new Date(); n.setHours(21, 0, 0, 0); if (n.getTime() < Date.now()) n.setDate(n.getDate() + 1);
    if (A.yaadAdd("🌙 30% Partner: दिन की पूरी रिपोर्ट तैयार — ऐप खोलें", String(n.getTime()), true)) put("night_yaad", "1"); } } catch(e) {} }, 45000);
  // ⏰ सुबह 11 बजे बाकी कामों की याद (बॉस 2-12: "पेंडिंग काम सुबह 11 बजे अपडेट करेंगे") — रोज़, एक बार लगती है
  setTimeout(() => { try { if (S("pend_yaad", "") !== "1" && A && A.yaadAdd){ const n = new Date(); n.setHours(11, 0, 0, 0); if (n.getTime() < Date.now()) n.setDate(n.getDate() + 1);
    if (A.yaadAdd("⏳ 30% Partner: बाकी काम अपडेट करने का समय — ऐप खोलकर बोलें: मेरा आज का पूरा काम दिखाओ", String(n.getTime()), true)) put("pend_yaad", "1"); } } catch(e) {} }, 50000);

  // रोज़ एक बार चुपचाप: ऐप रिकॉर्ड + स्टोरेज सीमा (नेट नहीं लगता)
  setTimeout(() => { if (S("app_snap_day", "") !== today() && A && A.appsList) appsSnap(); storCheck(true); }, 25000);

  window.DipSab = {open, find, stor, appsSnap, perms, todayAll, nightReport, usageText};
  // कनेक्टर हब की जाँच में भी दिखे
  try { if (window.DipHub) DipHub.emit("connector:add", {k: "files"}); } catch(e) {}
})();
