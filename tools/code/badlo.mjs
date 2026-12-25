// 🛠️ असली कोड बदलो (इंजन चरण 3) — मालिक पैनल से माँग (Firestore codeReq) → Gemini बदलाव बनाता है → जाँच → मालिक "हाँ" → GitHub पर लगता है → "↩️ वापस" से पुराना.
// कोई बदलाव मालिक की "हाँ" के बिना नहीं लगता. सिर्फ़ नीचे की ALLOW फ़ाइलें. log में सिर्फ़ गिनती.
import { createRequire } from "module"; import fs from "fs"; import { execSync } from "child_process";
const require = createRequire(process.cwd() + "/"); const a = require("firebase-admin");
a.initializeApp({ credential: a.credential.applicationDefault(), projectId: "master-connector-f2a0d" });
const db = a.firestore(), NOW = a.firestore.FieldValue.serverTimestamp();
const ALLOW = /^(index\.html|owner\.js|ai-agent\.js|team\.js|sarthi\.js|saath\.js|soft\.js|naam\.js|samjhao\.js|voice-ai\.js|nayaupdate\.js|links\.html|manual\.html|tour\/index\.html|dip\/index\.html|dip\/admin\.html|dip\/hub\.js|dip\/workers\.js|dip\/connections\.js)$/;
const sh = (c) => execSync(c, { stdio: ["ignore", "pipe", "pipe"] }).toString();
const KS = [process.env.GK2, process.env.GK].filter(Boolean);
async function gem(sys, q) {
  for (const K of KS) for (const m of ["gemini-flash-latest", "gemini-flash-lite-latest"]) {
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(K), { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 8000, temperature: 0.2, responseMimeType: "application/json" } }) });
      if (r.ok) { const j = await r.json(); const t = ((j.candidates || [])[0]?.content?.parts || []).map(x => x.text || "").join("").trim(); if (t) return t; }
    } catch (e) {}
  }
  return "";
}
// जाँच: JS फ़ाइल/HTML के अंदर की हर <script> — node --check (पहले से ठीक था तो अब भी ठीक होना चाहिए)
function okJs(code) { for (const ext of ["cjs", "mjs"]) { fs.writeFileSync("/tmp/chk." + ext, code); try { sh("node --check /tmp/chk." + ext); return true; } catch (e) {} } return false; }
function check(file, txt) {
  if (file.endsWith(".js")) return okJs(txt) ? "" : "JS में गलती";
  const re = /<script(?![^>]*\bsrc=)(?![^>]*type="(?:application\/(?:ld\+)?json|text\/template)")[^>]*>([\s\S]*?)<\/script>/gi; let m, i = 0;
  while ((m = re.exec(txt))) { i++; if (m[1].trim() && !okJs(m[1])) return "HTML के " + i + "वें script में गलती"; }
  return "";
}
function apply(txt, edits) {
  for (const e of edits) {
    const f = String(e.find || ""); if (!f) return { err: "खाली find" };
    const n = txt.split(f).length - 1; if (n !== 1) return { err: n ? "जगह एक से ज़्यादा बार मिली" : "बदलने की जगह फ़ाइल में नहीं मिली" };
    txt = txt.replace(f, () => String(e.replace ?? ""));
  }
  return { txt };
}
function bumpCache() {
  try { const s = fs.readFileSync("sw.js", "utf8"); fs.writeFileSync("sw.js", s.replace(/mc-v(\d+)/, (_, n) => "mc-v" + (+n + 1))); } catch (e) {}
  try { const p = "apps/versions.json", v = JSON.parse(fs.readFileSync(p, "utf8")); v.mc = (+v.mc || 0) + 1; fs.writeFileSync(p, JSON.stringify(v)); } catch (e) {}
}
function logLine(t) { const p = "record/code-badlav.md"; if (!fs.existsSync(p)) fs.writeFileSync(p, "# 🛠️ असली कोड बदलाव का रिकॉर्ड (मालिक की हाँ से)\nहर लाइन: तारीख · फ़ाइल · क्या बदला · GitHub बदलाव-नंबर. वापसी: पैनल → काम हब → 🛠️ कोड बदलो → ↩️ वापस.\n\n"); fs.appendFileSync(p, t + "\n"); }
function push(msg) { sh("git add -A"); sh(`git commit -qm ${JSON.stringify(msg)}`); for (let i = 0; i < 4; i++) { try { sh("git pull -q --rebase origin main && git push -q origin HEAD:main"); return sh("git rev-parse HEAD").trim(); } catch (e) { sh("sleep 4"); } } throw new Error("push नहीं हुआ"); }
const ist = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 16).replace("T", " ");

// 🧪 जाँच-मोड (कुछ नहीं बदलता, कुछ नहीं लिखता): GitHub → Actions → Code badlo → Run workflow में "ask" भरें
if (process.env.TEST_ASK) {
  const file = process.env.TEST_FILE || "index.html", cur = fs.readFileSync(file, "utf8");
  const sys = "तुम एक सावधान कोड-मिस्त्री हो। सिर्फ़ JSON लौटाओ: {\"samjhao\":\"आसान हिंदी 1 वाक्य\",\"edits\":[{\"find\":\"फ़ाइल का बिल्कुल वैसा ही, एक बार आने वाला टुकड़ा\",\"replace\":\"नया\"}]}";
  const t0 = Date.now(), raw = await gem(sys, "फ़ाइल: " + file + "\nमाँग: " + process.env.TEST_ASK + "\n--- फ़ाइल ---\n" + cur.slice(0, 420000));
  let j = {}; try { j = JSON.parse(raw); } catch (e) {}
  const ed = Array.isArray(j.edits) ? j.edits : [], r = ed.length ? apply(cur, ed) : { err: "AI ने बदलाव नहीं दिया" };
  console.log("जाँच-मोड:", JSON.stringify({ sec: Math.round((Date.now() - t0) / 1000), edits: ed.length, lagega: !r.err, why: r.err || "", jaanch: r.txt ? (check(file, r.txt) || "ठीक") : "-", samjhao: String(j.samjhao || "").slice(0, 200) }));
  process.exit(0);
}
const n = { naya: 0, laga: 0, wapas: 0, fail: 0 };
const docs = (await db.collection("codeReq").where("status", "in", ["new", "yes", "undo"]).limit(5).get()).docs;
for (const d of docs) {
  const x = d.data(), file = String(x.file || ""), up = (o) => d.ref.update({ ...o, upAt: NOW });
  try {
    if (!ALLOW.test(file) || !fs.existsSync(file)) { n.fail++; await up({ status: "fail", why: "यह फ़ाइल बदलने की इजाज़त नहीं" }); continue; }
    const cur = fs.readFileSync(file, "utf8");
    if (x.status === "new") {
      if (!KS.length) { await up({ status: "fail", why: "Gemini चाबी नहीं" }); continue; }
      const sys = "तुम एक सावधान कोड-मिस्त्री हो। मालिक की माँग के लिए फ़ाइल में कम-से-कम बदलाव करो। सिर्फ़ JSON लौटाओ: {\"samjhao\":\"बहुत आसान हिंदी में 1-2 वाक्य — क्या बदलेगा\",\"edits\":[{\"find\":\"फ़ाइल का बिल्कुल वैसा ही टुकड़ा (अक्षर-अक्षर, एक ही बार आने वाला, 600 अक्षर से कम)\",\"replace\":\"नया टुकड़ा\"}]}. कोई और चीज़ मत बदलो, कोई नया शब्द/लेबल/फ़ीचर मत जोड़ो जो माँगा न हो, पासवर्ड/चाबी कभी नहीं. न हो सके तो edits:[] और samjhao में कारण।";
      const raw = await gem(sys, "फ़ाइल: " + file + "\nमालिक की माँग: " + String(x.ask || "").slice(0, 1500) + "\n\n--- फ़ाइल शुरू ---\n" + cur.slice(0, 420000) + "\n--- फ़ाइल ख़त्म ---");
      let j = {}; try { j = JSON.parse(raw); } catch (e) {}
      const edits = Array.isArray(j.edits) ? j.edits.slice(0, 12) : [];
      if (!edits.length) { n.fail++; await up({ status: "fail", why: "AI बदलाव नहीं बना पाया: " + String(j.samjhao || "जवाब नहीं आया").slice(0, 300) }); continue; }
      const r = apply(cur, edits); if (r.err) { n.fail++; await up({ status: "fail", why: r.err }); continue; }
      const base = check(file, cur), now = check(file, r.txt);
      if (!base && now) { n.fail++; await up({ status: "fail", why: "जाँच फ़ेल — " + now + " (कुछ नहीं लगा)" }); continue; }
      n.naya++; await up({ status: "ready", samjhao: String(j.samjhao || "").slice(0, 500), edits, diff: edits.map(e => "− " + String(e.find).slice(0, 400) + "\n+ " + String(e.replace).slice(0, 400)).join("\n\n").slice(0, 4000) });
    } else if (x.status === "yes") {
      const r = apply(cur, x.edits || []); if (r.err) { n.fail++; await up({ status: "fail", why: "फ़ाइल बीच में बदल गई — दोबारा माँगें (" + r.err + ")" }); continue; }
      const base = check(file, cur), now = check(file, r.txt); if (!base && now) { n.fail++; await up({ status: "fail", why: "जाँच फ़ेल — " + now }); continue; }
      fs.writeFileSync(file, r.txt); bumpCache();
      logLine("- " + ist() + " · " + file + " · " + String(x.samjhao || x.ask || "").replace(/\s+/g, " ").slice(0, 160) + " · (माँग " + d.id + ")");
      const sha = push("🛠️ मालिक की हाँ से बदलाव: " + file + " (माँग " + d.id + ")");
      n.laga++; await up({ status: "done", sha, doneAt: NOW });
    } else if (x.status === "undo") {
      if (!/^[0-9a-f]{40}$/.test(String(x.sha || ""))) { await up({ status: "fail", why: "वापसी का नंबर नहीं" }); continue; }
      try { sh("git revert --no-edit " + x.sha); } catch (e) { try { sh("git revert --abort"); } catch (_) {} n.fail++; await up({ status: "done", why: "↩️ वापसी नहीं हो पाई — बाद में और बदलाव हुए हैं" }); continue; }
      sh("git reset -q --soft HEAD~1"); bumpCache(); logLine("- " + ist() + " · ↩️ वापस: " + file + " (माँग " + d.id + ")");
      const sha2 = push("↩️ मालिक के कहने पर वापसी: " + file + " (माँग " + d.id + ")");
      n.wapas++; await up({ status: "undone", undoSha: sha2 });
    }
  } catch (e) { n.fail++; try { await up({ status: "fail", why: "सर्वर पर गड़बड़ — दोबारा कोशिश करें" }); } catch (_) {} }
}
console.log("गिनती", JSON.stringify(n));
process.exit(0);
