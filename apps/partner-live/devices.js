/* 📱 बॉस 6-12: मालिक के 15 फ़ोन — "📱 15 फ़ोन" डिब्बा (सिर्फ़ मालिक, इसी 30% Partner में, नया ऐप नहीं)
   🔐 परिवार वाले फ़ोन पर मालिक का Gmail नहीं लगता:
      • हर फ़ोन की अपनी अलग गुप्त पहचान (Firebase की बिना-ईमेल पहचान) — वह सिर्फ़ अपना खाना (live/<उसकी ID>) लिख/पढ़ सकता है
      • मालिक का फ़ोन (⚙️ में मालिक Gmail) "फ़ोन जोड़ो <नाम>" → 6 अंक का कोड (10 मिनट, एक बार; कोड सिर्फ़ मालिक के फ़ोन में, Firebase में नहीं)
      • परिवार वाला फ़ोन "फ़ोन जुड़ो 123456" → कोड+फ़ोन ID का SHA-256 निशान भेजता है → मालिक का फ़ोन मिलान करके ही मंज़ूर करता है
      • सूची (pLive/dev_*) सिर्फ़ मालिक के खाते से — Firebase नियम से (नियम नहीं बदले)
      • ⛔ हटाओ = वह फ़ोन तुरंत सूची से बाहर, उसकी पहचान मिट जाती है
   📤 फ़ोन क्या भेजता है: बैटरी, Android गर्मी-स्थिति, RAM, जगह, नेट और उसकी स्पीड, कब चालू हुआ, ऐप संस्करण. संदेश/पासवर्ड/रिकॉर्डिंग/जगह (location) कभी नहीं.
   बोलें: "15 फ़ोन" / "मेरे फ़ोन" · "फ़ोन जोड़ो <नाम>" · "फ़ोन जुड़ो <कोड>" · "फ़ोन रिकॉर्ड" · "फ़ोन तैयार?" */
(function(){
  if (window.DipDevices || typeof http !== "function" || typeof MC === "undefined") return;
  const MAX = 15, SYNC_MS = 15 * 60e3, ONLINE_MS = 20 * 60e3;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const J = (k, d) => { try { return JSON.parse(S(k, "")) || d; } catch(e) { return d; } };
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const DOCS = () => "https://firestore.googleapis.com/v1/projects/" + MC.proj + "/databases/(default)/documents/";

  // ---- SHA-256 ----
  function sha256(str){
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const b = Array.from(unescape(encodeURIComponent(str)), c => c.charCodeAt(0)); const l = b.length * 8;
    b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i >= 4 ? 0 : (l >>> (i * 8)) & 255);
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64){
      const w = []; for (let i = 0; i < 16; i++) w[i] = (b[o+i*4] << 24) | (b[o+i*4+1] << 16) | (b[o+i*4+2] << 8) | b[o+i*4+3];
      for (let i = 16; i < 64; i++){ const s0 = r(w[i-15],7) ^ r(w[i-15],18) ^ (w[i-15] >>> 3), s1 = r(w[i-2],17) ^ r(w[i-2],19) ^ (w[i-2] >>> 10); w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0; }
      let [a,bb,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++){ const t1 = (h + (r(e,6) ^ r(e,11) ^ r(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a,2) ^ r(a,13) ^ r(a,22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
      H = H.map((x, i) => (x + [a,bb,c,d,e,f,g,h][i]) | 0);
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const rnd = n => { const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a); };
  const pairHash = (code, uid) => sha256("dip-dev:" + code + ":" + uid);

  // ---- Firestore ----
  const enc = v => typeof v === "boolean" ? {booleanValue: v} : typeof v === "number" ? (Number.isInteger(v) ? {integerValue: String(v)} : {doubleValue: v}) : {stringValue: String(v == null ? "" : v)};
  const dec = f => { const o = {}; for (const k in (f || {})) o[k] = fv(f[k]); return o; };
  const why = c => c === 403 ? "अनुमति नहीं (यह सिर्फ़ मालिक के खाते/जुड़े फ़ोन से होता है)" : c ? "Firebase ने मना किया (" + c + ")" : "नेट नहीं है";
  async function ownerTok(){ const t = await mcToken(); if (!t) throw new Error(mcOn() ? mcBad() : "यह मालिक के फ़ोन से होता है — ⚙️ में मालिक वाला मास्टर कनेक्टर Gmail जोड़ें"); return t; }
  async function fsGet(path, t){ const r = await http("GET", DOCS() + path, t); if (r.c === 404) return null; if (r.c !== 200 || !r.b) throw new Error(why(r.c)); return dec(r.b.fields); }
  async function fsSet(path, obj, t){
    const fields = {}; for (const k in obj) fields[k] = enc(obj[k]);
    const q = Object.keys(obj).map(k => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
    const r = await http("PATCH", DOCS() + path + "?" + q, t, {fields}); if (r.c !== 200) throw new Error(why(r.c));
  }
  async function fsDel(path, t){ const r = await http("DELETE", DOCS() + path, t); if (r.c !== 200 && r.c !== 404) throw new Error(why(r.c)); }
  async function fsList(coll, kind, t){
    const r = await http("POST", DOCS().replace(/\/$/, "") + ":runQuery", t,
      {structuredQuery: {from: [{collectionId: coll}], where: {fieldFilter: {field: {fieldPath: "kind"}, op: "EQUAL", value: {stringValue: kind}}}, limit: 60}});
    if (r.c !== 200 || !Array.isArray(r.b)) throw new Error(why(r.c));
    return r.b.filter(x => x.document).map(x => Object.assign({id: x.document.name.split("/").pop()}, dec(x.document.fields)));
  }

  // ---- इस फ़ोन की अपनी गुप्त पहचान (मालिक का Gmail नहीं) ----
  const devUid = () => S("dev_uid", "");
  async function devTok(create){
    if (+S("dev_exp", "0") > Date.now() && S("dev_tk", "")) return S("dev_tk", "");
    const save = (id, rt, uid, exp) => { put("dev_tk", id); put("dev_rt", rt); if (uid) put("dev_uid", uid); put("dev_exp", String(Date.now() + (+exp || 3600) * 1000 - 120000)); return id; };
    if (S("dev_rt", "")){
      const r = await http("POST", "https://securetoken.googleapis.com/v1/token?key=" + MC.key, "", {grant_type: "refresh_token", refresh_token: S("dev_rt", "")});
      if (r.c === 200 && r.b && r.b.id_token) return save(r.b.id_token, r.b.refresh_token, r.b.user_id, r.b.expires_in);
      if (r.c === 400){ forget(); } else throw new Error(why(r.c));
    }
    if (!create) throw new Error("यह फ़ोन जुड़ा नहीं है");
    const r = await http("POST", "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + MC.key, "", {returnSecureToken: true});
    if (r.c !== 200 || !r.b || !r.b.idToken){
      const m = (r.b && r.b.error && r.b.error.message) || "";
      throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED|disabled/i.test(m) ? "Firebase में 'Anonymous' पहचान बंद है — मालिक को एक बार Firebase में चालू करनी होगी (फ़्री)" : why(r.c));
    }
    return save(r.b.idToken, r.b.refreshToken, r.b.localId, r.b.expiresIn);
  }
  function forget(){ ["dev_tk", "dev_rt", "dev_uid", "dev_exp", "dev_on", "dev_name", "dev_cmdAt", "dev_wait"].forEach(k => put(k, "")); }
  async function ownerLog(act, t){
    try { const d = await fsGet("pLive/devaudit", t); let L = []; try { L = JSON.parse((d && d.log) || "[]"); } catch(e) {}
      L.unshift({at: Date.now(), act: String(act).slice(0, 160)}); await fsSet("pLive/devaudit", {kind: "devaudit", log: JSON.stringify(L.slice(0, 200))}, t); } catch(e) {}
  }

  // ---- हाल + तैयारी ----
  const TH = ["सामान्य", "थोड़ा गर्म", "गर्म", "बहुत गर्म", "खतरनाक गर्म", "आपात", "बंद होने वाला"];
  function health(){ try { return JSON.parse((A && A.phoneHealth && A.phoneHealth()) || "{}"); } catch(e) { return {}; } }
  function level(h){
    const th = typeof h.thermal === "number" ? h.thermal : -1, bat = typeof h.battery === "number" ? h.battery : -1, ch = !!h.charging;
    const rf = +(h.ramFreeGB ?? h.ramFree) || 0, rt = +(h.ramTotalGB ?? h.ramGB) || 1, sf = +(h.storeFreeGB ?? h.storeFree);
    if (th >= 3 || (bat >= 0 && bat < 10 && !ch) || (sf >= 0 && sf < 0.5)) return "RED";
    if (th === 2 || (bat >= 0 && bat < 20 && !ch) || h.ramLow || (sf >= 0 && sf < 2)) return "ORANGE";
    if (th === 1 || (bat >= 0 && bat < 35 && !ch) || rf / rt < 0.2 || h.net === "none" || h.powerSave) return "YELLOW";
    return "GREEN";
  }
  const LV = {GREEN: "🟢 हरा", YELLOW: "🟡 पीला", ORANGE: "🟠 नारंगी", RED: "🔴 लाल"};
  const DO = {GREEN: "सामान्य काम ठीक", YELLOW: "काम हल्का रखें — भारी काम (वीडियो/बड़ी फ़ाइल) क्लाउड पर", ORANGE: "वीडियो बनाना, बड़े डाउनलोड और भारी AI अभी रोकें", RED: "भारी काम अभी बिल्कुल नहीं — फ़ोन ठंडा/चार्ज होने दें"};
  const NET = {wifi: "Wi-Fi", mobile: "मोबाइल डेटा", other: "दूसरा", none: "नेट नहीं"};
  const spd = k => +k > 0 ? (k >= 1000 ? Math.round(k / 100) / 10 + " Mbps" : k + " Kbps") : "?";
  function ready(){
    const h = health(), L = level(h);
    const th = typeof h.thermal === "number" ? (TH[h.thermal] || h.thermal) + (h.headroom ? " (गुंजाइश " + h.headroom + ")" : "") : "फ़ोन यह नहीं बताता";
    return "📱 भारी काम से पहले फ़ोन रिपोर्ट\n"
      + "डिवाइस: " + (h.model || "?") + " · Android " + (h.android || "?") + "\n"
      + "🌡️ गर्मी-स्थिति: " + th + (h.tempC ? " · बैटरी " + h.tempC + "°C" : "") + "\n"
      + "🔋 बैटरी: " + (h.battery >= 0 ? h.battery + "%" : "?") + (h.charging ? " (चार्ज हो रही)" : "") + (h.powerSave ? " · बैटरी-बचत चालू" : "") + "\n"
      + "🧠 RAM: " + (h.ramFreeGB ?? "?") + " / " + (h.ramTotalGB ?? "?") + " GB खाली" + (h.ramLow ? " ⚠️ कम" : "") + "\n"
      + "⚙️ CPU लोड: Android यह ऐप को नहीं बताता\n"
      + "💾 जगह: " + (h.storeFreeGB ?? "?") + " / " + (h.storeTotalGB ?? "?") + " GB खाली\n"
      + "📶 नेट: " + (NET[h.net] || "पता नहीं") + (h.netKbps ? " · " + spd(h.netKbps) : "") + (h.netOk === false ? " (इंटरनेट नहीं चल रहा)" : "") + "\n"
      + "🔄 चल रहे काम: राम राम " + (h.ramRam ? "चालू" : "बंद") + (h.camera ? ", कैमरा" : "") + (h.bubble ? ", तैरता बटन" : "") + "\n"
      + "सलाह: " + LV[L] + " — " + DO[L];
  }

  // ================= परिवार वाला फ़ोन =================
  let syncing = false;
  async function sync(force){
    if (syncing || !devUid() || !S("dev_rt", "")) return;
    if (!force && S("dev_on", "") === "1" && Date.now() - +S("dev_sync", "0") < SYNC_MS) return;
    syncing = true;
    try {
      const t = await devTok(false), path = "live/" + devUid(), d = await fsGet(path, t);
      if (!d || d.status === "revoked"){ forget(); toast("⛔ मालिक ने यह फ़ोन 15 फ़ोन की सूची से हटा दिया"); return; }
      if (d.status === "pending"){
        if (+d.at < Date.now() - 15 * 60e3){ forget(); add("e", "⌛ मालिक के फ़ोन से मंज़ूरी नहीं आई — नया कोड लेकर फिर बोलें: फ़ोन जुड़ो <कोड>"); }
        return;
      }
      if (d.status !== "enrolled") return;
      if (S("dev_on", "") !== "1"){ put("dev_on", "1"); put("dev_name", d.name || ""); put("dev_cmdAt", String(Date.now())); add("a", "✅ मालिक ने मंज़ूर किया — यह फ़ोन '" + (d.name || "") + "' नाम से 15 फ़ोन की सूची में जुड़ गया।\nऐप खुला रहने पर हर 15 मिनट अपना हाल भेजेगा — संदेश/पासवर्ड/रिकॉर्डिंग/जगह कभी नहीं।"); }
      const h = health();
      let hist = []; try { hist = JSON.parse(d.hist || "[]"); } catch(e) {}
      hist.unshift({at: Date.now(), b: h.battery ?? -1, c: h.charging ? 1 : 0}); hist = hist.slice(0, 48);
      const o = {lastSync: Date.now(), level: level(h), battery: h.battery ?? -1, charging: !!h.charging, thermal: typeof h.thermal === "number" ? h.thermal : -1,
        ramFree: h.ramFreeGB ?? 0, ramGB: h.ramTotalGB ?? 0, storeFree: h.storeFreeGB ?? 0, storeGB: h.storeTotalGB ?? 0, net: h.net || "", netKbps: h.netKbps || 0,
        model: h.model || "", android: h.android || "", bootAt: h.bootAt || 0, ramram: !!h.ramRam, ver: (A.version && A.version()) || "", hist: JSON.stringify(hist)};
      if (d.cmd && +d.cmdAt > +S("dev_cmdAt", "0")){
        put("dev_cmdAt", String(d.cmdAt)); let res;
        if (d.cmd === "sync") res = "हाल भेज दिया";
        else if (d.cmd === "update"){ try { A.liveCheck(); res = "छोटे सुधार की जाँच शुरू"; } catch(e) { res = "नहीं हो पाया"; } }
        else if (d.cmd === "apk"){ try { updateCheck(true).then(n => { if (n) doUpdate(n); }); res = "नया संस्करण देखा — हो तो इंस्टॉल का बटन फ़ोन पर आया (वहाँ दबाना होगा)"; } catch(e) { res = "नहीं हो पाया"; } }
        else if (d.cmd === "ram_on") res = A.ramOn && A.ramOn(true) ? "राम राम चालू" : "राम राम चालू नहीं हुआ (माइक की इजाज़त इसी फ़ोन पर देनी होगी)";
        else if (d.cmd === "ram_off"){ try { A.ramOn(false); res = "राम राम बंद"; } catch(e) { res = "नहीं हो पाया"; } }
        else res = "यह हुक्म नहीं जानता";
        o.cmdRes = res; o.cmdDone = Date.now(); o.ramram = !!(A.ramIs && A.ramIs());
      }
      await fsSet(path, o, t); put("dev_sync", String(Date.now()));
    } catch(e) {} finally { syncing = false; }
  }
  async function enroll(code){
    code = String(code || "").replace(/\D/g, "");
    if (code.length !== 6) return add("e", "कोड 6 अंक का होता है — मालिक के फ़ोन पर बोलें: फ़ोन जोड़ो <नाम>");
    if (S("dev_on", "") === "1") return add("a", "✅ यह फ़ोन पहले से '" + S("dev_name", "") + "' नाम से जुड़ा है।");
    const w = add("a", "🔐 इस फ़ोन की अलग गुप्त पहचान बना रहा हूँ (मालिक का Gmail नहीं लगेगा)"); w.classList.add("dots");
    try {
      const t = await devTok(true), uid = devUid(), h = health();
      await fsSet("live/" + uid, {kind: "device", status: "pending", pair: pairHash(code, uid), at: Date.now(), model: h.model || "", android: h.android || "", ramGB: h.ramTotalGB ?? 0, storeGB: h.storeTotalGB ?? 0}, t);
      put("dev_wait", String(Date.now()));
      w.remove(); add("a", "⏳ भेज दिया। मालिक के फ़ोन में 30% Partner खुला हो तो कुछ सेकंड में मंज़ूरी आ जाएगी।\n(यह फ़ोन: " + (h.model || "?") + ")");
      waitApprove();
    } catch(e) { w.remove(); add("e", "⚠️ " + e.message); }
  }
  let wT = null;
  function waitApprove(){ clearInterval(wT); let n = 0; wT = setInterval(() => { n++; if (S("dev_on", "") === "1" || !devUid() || n > 90){ clearInterval(wT); return; } put("dev_sync", "0"); sync(true); }, 10000); }

  // ================= मालिक का फ़ोन =================
  const codes = () => J("dev_codes", []).filter(c => c.exp > Date.now());
  async function makeCode(name){
    name = String(name || "").trim().slice(0, 30) || "फ़ोन " + String(Date.now() % 100).padStart(2, "0");
    try {
      const t = await ownerTok(), reg = (await fsList("pLive", "devreg", t)).filter(x => x.status === "enrolled");
      if (reg.length >= MAX) return add("e", "📵 " + MAX + " फ़ोन पहले से जुड़े हैं — नया जोड़ने से पहले किसी को ⛔ हटाएँ");
      const code = String(100000 + rnd(1)[0] % 900000);
      const L = codes(); L.push({code, name, exp: Date.now() + 10 * 60e3}); put("dev_codes", JSON.stringify(L));   // कोड सिर्फ़ इसी (मालिक के) फ़ोन में
      ownerLog("जोड़ने का कोड बनाया: " + name, t);
      add("a", "📲 '" + name + "' जोड़ने का कोड: " + code.replace(/(\d{3})(\d{3})/, "$1 $2") + "\n(10 मिनट, सिर्फ़ एक बार)\n\nउस फ़ोन में 30% Partner खोलकर बोलें या लिखें:\nफ़ोन जुड़ो " + code + "\n\n🔐 उस फ़ोन पर आपका Gmail नहीं लगेगा। यह ऐप खुला रखें — कोड मिलते ही यहीं से मंज़ूरी होगी। (" + reg.length + " / " + MAX + " जुड़े)");
      approveLoop();
    } catch(e) { add("e", "⚠️ " + e.message); }
  }
  let aBusy = false, aT = null;
  async function approve(){
    const C = codes(); if (aBusy || !C.length || !mcOn()) return 0;
    aBusy = true; let got = 0;
    try {
      const t = await ownerTok(), pend = (await fsList("live", "device", t)).filter(x => x.status === "pending");
      for (const p of pend){
        const c = C.find(c => pairHash(c.code, p.id) === p.pair); if (!c) continue;
        const reg = (await fsList("pLive", "devreg", t)).filter(x => x.status === "enrolled");
        if (reg.length >= MAX){ add("e", "📵 " + MAX + " फ़ोन पूरे — '" + c.name + "' नहीं जुड़ा"); continue; }
        await fsSet("pLive/dev_" + p.id, {kind: "devreg", uid: p.id, name: c.name, status: "enrolled", enrolledAt: Date.now(), model: p.model || "", android: p.android || "", ramGB: p.ramGB || 0, storeGB: p.storeGB || 0}, t);
        await fsSet("live/" + p.id, {status: "enrolled", name: c.name, pair: "", cmd: "", cmdAt: 0}, t);
        put("dev_codes", JSON.stringify(codes().filter(x => x.code !== c.code)));
        ownerLog("फ़ोन जुड़ा (कोड मिलान से): " + c.name + " — " + (p.model || "?"), t);
        add("a", "✅ '" + c.name + "' (" + (p.model || "?") + ") जुड़ गया — 📱 15 फ़ोन में देखें"); got++;
      }
    } catch(e) {} finally { aBusy = false; }
    if (got && box.style.display === "block") draw();
    return got;
  }
  function approveLoop(){ clearInterval(aT); aT = setInterval(() => { if (!codes().length){ clearInterval(aT); return; } if (!document.hidden) approve(); }, 6000); }

  // ---- 📱 15 फ़ोन डिब्बा ----
  const box = document.createElement("div"); box.id = "devBox";
  box.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg,#0b1220);color:var(--txt,#e5e7eb);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom))";
  document.body.appendChild(box);
  const st = document.createElement("style");
  st.textContent = "#devBox .dc{border:1px solid var(--line,#334155);border-radius:14px;padding:10px;margin:8px 0;background:var(--card,#111827)}#devBox .dc b{font-size:17px}#devBox .r{font-size:14px;line-height:1.5}#devBox .mut{opacity:.7;font-size:13px}#devBox button{margin:4px 4px 0 0;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#334155);background:transparent;color:inherit;font:inherit;font-size:14px}#devBox .pri{background:var(--acc,#2563eb);border:0;color:#fff;font-weight:700}#devBox input,#devBox select{width:100%;margin:3px 0;padding:8px;border-radius:9px;border:1px solid var(--line,#334155);background:#0b1220;color:inherit;font:inherit}#devBox .al{border-color:#f59e0b}#devBox .top{display:flex;align-items:center;gap:8px}#devBox .top h3{flex:1;margin:0}";
  document.head.appendChild(st);
  const ago = t => { t = +t || 0; if (!t) return "अभी नहीं"; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "अभी" : m < 60 ? m + " मिनट पहले" : m < 1440 ? Math.round(m / 60) + " घंटे पहले" : Math.round(m / 1440) + " दिन पहले"; };
  const dt = t => +t ? new Date(+t).toLocaleString("hi-IN", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"}) : "?";
  const daysLeft = d => { if (!d) return null; const x = new Date(d + "T23:59:59"); return isNaN(x) ? null : Math.ceil((x - Date.now()) / 864e5); };
  let data = {reg: [], live: {}};
  async function load(){
    const t = await ownerTok();
    const reg = (await fsList("pLive", "devreg", t)).filter(x => x.status === "enrolled");
    const lv = {}; (await fsList("live", "device", t)).forEach(x => lv[x.id] = x);
    data = {reg, live: lv}; return t;
  }
  function alerts(){
    const A2 = [];
    data.reg.forEach(r => { const l = data.live[r.uid] || {}, dl = daysLeft(r.expiry);
      if (dl !== null && dl <= 3) A2.push("📶 " + r.name + ": रिचार्ज " + (dl < 0 ? "खत्म हो चुका" : dl === 0 ? "आज खत्म" : dl + " दिन में खत्म"));
      if (+l.battery >= 0 && +l.battery < 15 && !l.charging && Date.now() - (+l.lastSync || 0) < ONLINE_MS) A2.push("🔋 " + r.name + ": बैटरी " + l.battery + "%");
      if (+l.lastSync && Date.now() - +l.lastSync > 24 * 3600e3) A2.push("📴 " + r.name + ": 1 दिन से हाल नहीं आया");
      if (+l.thermal >= 2) A2.push("🌡️ " + r.name + ": " + TH[+l.thermal]); });
    return A2;
  }
  function card(r){
    const l = data.live[r.uid] || {}, on = Date.now() - (+l.lastSync || 0) < ONLINE_MS, dl = daysLeft(r.expiry);
    const th = +l.thermal >= 0 ? TH[+l.thermal] : "फ़ोन नहीं बताता";
    const c = document.createElement("div"); c.className = "dc" + (dl !== null && dl <= 3 ? " al" : "");
    c.innerHTML = "<b>" + esc(r.name) + "</b> " + (on ? "🟢 चालू" : "⚪ बंद/नेट नहीं") + " · " + (LV[l.level] || "हाल नहीं आया") + (r.user ? "<div class='mut'>👤 " + esc(r.user) + "</div>" : "")
      + "<div class='r'>📞 " + esc(r.mobile || "नंबर नहीं डाला") + (r.op ? " · " + esc(r.op) : "") + (r.plan ? " · " + esc(r.plan) : "") + (r.expiry ? " · रिचार्ज खत्म: " + esc(r.expiry) + (dl !== null ? " (" + (dl < 0 ? "खत्म ⚠️" : dl + " दिन") + ")" : "") : "") + "</div>"
      + "<div class='r'>📱 " + esc(l.model || r.model || "?") + " · Android " + esc(l.android || r.android || "?") + " · क्षमता: RAM " + esc(l.ramGB || r.ramGB || "?") + " GB, जगह " + esc(l.storeGB || r.storeGB || "?") + " GB</div>"
      + "<div class='r'>🔋 " + (+l.battery >= 0 ? l.battery + "%" : "?") + (l.charging ? " ⚡" : "") + " · 🌡️ " + th + " · 🧠 " + esc(l.ramFree ?? "?") + " GB खाली · 💾 " + esc(l.storeFree ?? "?") + " GB खाली</div>"
      + "<div class='r'>📶 " + esc(NET[l.net] || "?") + " · स्पीड " + spd(l.netKbps) + " · 🎤 राम राम " + (l.ramram ? "चालू" : "बंद") + " · ऐप " + esc(l.ver || "?") + "</div>"
      + "<div class='mut'>🔌 आख़िरी बार चालू हुआ: " + dt(l.bootAt) + " · 🕒 आख़िरी हाल: " + ago(l.lastSync) + (l.cmdRes ? "<br>↩️ पिछला हुक्म: " + esc(l.cmdRes) + " (" + ago(l.cmdDone) + ")" : "") + "</div>";
    const bt = (t, f, cls) => { const x = document.createElement("button"); x.textContent = t; if (cls) x.className = cls; x.onclick = f; c.appendChild(x); return x; };
    const cmd = async (k, lab) => { try { const t = await ownerTok(); await fsSet("live/" + r.uid, {cmd: k, cmdAt: Date.now()}, t); ownerLog("हुक्म '" + lab + "' → " + r.name, t); toast("✅ भेजा — '" + r.name + "' में ऐप खुलते ही/15 मिनट में होगा"); } catch(e) { toast("⚠️ " + e.message); } };
    bt("🔄 हाल मँगाओ", () => cmd("sync", "हाल मँगाओ"));
    bt("⬇️ छोटा सुधार", () => cmd("update", "छोटा सुधार"));
    bt("📲 नया संस्करण", () => cmd("apk", "नया संस्करण"));
    bt(l.ramram ? "🔇 राम राम बंद" : "🎤 राम राम चालू", () => cmd(l.ramram ? "ram_off" : "ram_on", "राम राम"));
    bt("✏️ नंबर/प्लान", () => edit(c, r));
    bt("⛔ हटाओ", () => {
      if (c.querySelector(".sure")) return;
      bt("✅ हाँ, '" + r.name + "' हटाओ", async () => { try { const t = await ownerTok(); await fsSet("pLive/dev_" + r.uid, {status: "revoked", revokedAt: Date.now()}, t); await fsSet("live/" + r.uid, {status: "revoked", cmd: ""}, t); ownerLog("फ़ोन हटाया: " + r.name, t); toast("⛔ " + r.name + " हटा दिया"); draw(); } catch(e) { toast("⚠️ " + e.message); } }, "sure pri");
    });
    return c;
  }
  function edit(c, r){
    if (c.querySelector(".ed")) return;
    const f = document.createElement("div"); f.className = "ed";
    const ops = ["", "Jio", "Airtel", "Vi", "BSNL", "दूसरा"];
    f.innerHTML = "<input data-k='name' placeholder='फ़ोन का नाम (जैसे: फ़ोन 01)'><input data-k='user' placeholder='कौन इस्तेमाल करता है (जैसे: भाई)'><input data-k='mobile' inputmode='numeric' maxlength='10' placeholder='मोबाइल नंबर'>"
      + "<select data-k='op'>" + ops.map(o => "<option value='" + o + "'>" + (o || "कंपनी चुनें") + "</option>").join("") + "</select>"
      + "<input data-k='plan' placeholder='प्लान (जैसे: ₹349 · 28 दिन · 2GB/दिन)'><div class='mut'>रिचार्ज खत्म होने की तारीख:</div><input data-k='expiry' type='date'>";
    f.querySelectorAll("[data-k]").forEach(e => e.value = r[e.dataset.k] || "");
    const sv = document.createElement("button"); sv.className = "pri"; sv.textContent = "💾 सेव"; f.appendChild(sv);
    sv.onclick = async () => { const o = {}; f.querySelectorAll("[data-k]").forEach(e => o[e.dataset.k] = e.value.trim().slice(0, 60));
      if (o.mobile && !/^[6-9]\d{9}$/.test(o.mobile)) return toast("मोबाइल नंबर 10 अंक का डालें");
      if (!o.name) o.name = r.name;
      try { const t = await ownerTok(); await fsSet("pLive/dev_" + r.uid, o, t); ownerLog("नंबर/प्लान बदला: " + o.name, t); toast("✅ सेव"); draw(); } catch(e) { toast("⚠️ " + e.message); } };
    c.appendChild(f);
  }
  async function draw(){
    box.innerHTML = "<div class='top'><h3>📱 मेरे 15 फ़ोन</h3><button id='dvR'>🔄</button><button id='dvX'>✖</button></div><div class='mut'>सिर्फ़ मालिक देख सकता है · फ़ोन पर आपका Gmail नहीं लगता</div><div id='dvB' class='mut' style='margin-top:10px'>ला रहा हूँ…</div>";
    box.querySelector("#dvX").onclick = close; box.querySelector("#dvR").onclick = draw;
    const B = box.querySelector("#dvB");
    try { await load(); } catch(e) { B.textContent = "⚠️ " + e.message; return; }
    B.className = ""; B.innerHTML = "";
    const C = codes(), al = alerts();
    const head = document.createElement("div"); head.className = "dc";
    const onN = data.reg.filter(r => Date.now() - (+(data.live[r.uid] || {}).lastSync || 0) < ONLINE_MS).length;
    head.innerHTML = "<div class='r'>✅ जुड़े: <b>" + data.reg.length + " / " + MAX + "</b> · 🟢 अभी चालू: " + onN + (C.length ? " · ⏳ कोड का इंतज़ार: " + esc(C.map(c => c.name).join(", ")) : "") + "</div>"
      + (al.length ? "<div class='r' style='margin-top:6px'>⚠️ ध्यान दें:<br>" + al.map(esc).join("<br>") + "</div>" : "");
    const add1 = document.createElement("button"); add1.className = "pri"; add1.textContent = "➕ फ़ोन जोड़ो";
    add1.onclick = () => { const nm = "फ़ोन " + String(data.reg.length + 1).padStart(2, "0"); close(); makeCode(nm); };
    const lg = document.createElement("button"); lg.textContent = "🧾 रिकॉर्ड"; lg.onclick = () => { close(); log(); };
    head.appendChild(add1); head.appendChild(lg); B.appendChild(head);
    if (!data.reg.length) B.appendChild(Object.assign(document.createElement("div"), {className: "mut", textContent: "अभी कोई फ़ोन नहीं जुड़ा। ➕ फ़ोन जोड़ो दबाएँ।"}));
    data.reg.sort((a, b) => String(a.name).localeCompare(String(b.name), "hi", {numeric: true})).forEach(r => B.appendChild(card(r)));
  }
  function open(){ if (!mcOn()) return add("e", "📱 15 फ़ोन का डिब्बा मालिक के फ़ोन से खुलता है — ⚙️ में मालिक वाला मास्टर कनेक्टर Gmail जोड़ें"); box.style.display = "block"; draw(); approve(); }
  function close(){ box.style.display = "none"; }
  async function log(){
    try { const t = await ownerTok(), d = await fsGet("pLive/devaudit", t); let L = []; try { L = JSON.parse((d && d.log) || "[]"); } catch(e) {}
      add("a", "🧾 फ़ोन रिकॉर्ड (आख़िरी " + Math.min(L.length, 30) + ")\n" + (L.length ? L.slice(0, 30).map(x => "• " + dt(x.at) + " — " + x.act).join("\n") : "अभी कुछ नहीं"));
    } catch(e) { add("e", "⚠️ " + e.message); }
  }

  // हेडर बटन
  try { const H = document.querySelector("header"); if (H && !document.getElementById("devBtn")){ const b = document.createElement("button"); b.className = "ib hb"; b.id = "devBtn"; b.style.cssText = "border-color:#38bdf8;color:#7dd3fc"; b.innerHTML = "📱<br><small>15 फ़ोन</small>"; b.onclick = open; H.insertBefore(b, document.getElementById("swBtn") || document.getElementById("setBtn")); } } catch(e) {}

  // ---- हुक्म ----
  const F = s => String(s || "").trim().replace(/फोन/g, "फ़ोन");
  const CMD = [
    [/^(?:नया\s*)?फ़ोन\s*(?:जोड़ो|जोडो|जोड़ना है|add)\s*(.*)$/i, m => makeCode(m[1])],
    [/^फ़ोन\s*(?:जुड़ो|जुडो|कोड)\s*([\d\s]{6,8})$/i, m => enroll(m[1])],
    [/^(?:(?:मेरे|सारे|सभी|मालिक के)\s*(?:15|पंद्रह)?|15|पंद्रह)\s*फ़ोन(?:\s*(?:दिखाओ|की सूची|का हाल|लिस्ट|डिब्बा))?$|^फ़ोन\s*(?:की सूची|डिब्बा|लिस्ट)$/i, () => open()],
    [/^फ़ोन\s*(?:रिकॉर्ड|का रिकॉर्ड|हिस्ट्री|history|ऑडिट)$/i, () => log()],
    [/^(?:फ़ोन\s*(?:तैयार|रेडी|ready)\s*(?:है)?\s*[?？]?|भारी काम से पहले.*|फ़ोन\s*सेफ़्टी\s*रिपोर्ट|फ़ोन\s*गर्मी)$/i, () => add("a", ready())]
  ];
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = F(t);
    if (s.length <= 40) for (const [rx, f] of CMD){ const m = s.match(rx); if (m){ add("u", String(t).replace(/\d{6}/, "••••••")); f(m); return true; } }
    return o.apply(this, arguments); }; }

  // चालू करना: परिवार वाला फ़ोन हाल भेजे; मालिक का फ़ोन कोड वाले फ़ोन मंज़ूर करे + रिचार्ज याद
  setTimeout(() => { sync(false); if (codes().length) approveLoop(); }, 15000);
  setInterval(() => { if (!document.hidden) sync(false); }, 60e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(() => sync(false), 5000); });
  if (S("dev_wait", "") && S("dev_on", "") !== "1") setTimeout(waitApprove, 8000);
  setTimeout(async () => {   // 📶 रिचार्ज 3 दिन में खत्म → दिन में एक बार याद (मालिक के फ़ोन पर)
    if (!mcOn()) return; const day = new Date().toDateString(); if (S("dev_rem", "") === day) return;
    try { await load(); const a = alerts().filter(x => x.startsWith("📶")); if (a.length){ put("dev_rem", day); toast(a[0] + (a.length > 1 ? " (+" + (a.length - 1) + ")" : "")); } } catch(e) {}
  }, 30000);
  // 🎬 बॉस 6-12: भारी काम (वीडियो) से पहले फ़ोन की जाँच — नारंगी/लाल हो तो पहले बताओ (रोकता नहीं)
  try { const vb = document.getElementById("vidBtn"); if (vb) vb.addEventListener("click", () => { const h = health(); if (!h || !h.model) return; const L = level(h);
    if (L === "ORANGE" || L === "RED") add("e", "⚠️ वीडियो से पहले: फ़ोन " + LV[L] + " है — " + DO[L] + "\n(पूरी रिपोर्ट: फ़ोन तैयार?)"); }, true); } catch(e) {}
  window.DipDevices = {open, makeCode, enroll, ready, level, sync, approve,
    summary: async () => { await load(); return {reg: data.reg, live: data.live, alerts: alerts()}; }, LV, TH, health};
})();
