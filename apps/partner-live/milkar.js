/* 🤝 बॉस 6-12: मिलकर तय करें — वीडियो/स्क्रीनशॉट दिखाओ → 30% Partner रिपोर्ट + सुझाव → आप अपने सुझाव → ✅ फ़ाइनल योजना (सेव)
   • 📥 बॉक्स में वीडियो/स्क्रीनशॉट डालें → रिपोर्ट के नीचे "🤝 मिलकर तय करें" के बटन
   • रिपोर्ट बातचीत में जुड़ जाती है, इसलिए आगे की हर बात (आपके सुझाव) उसी वीडियो के बारे में समझी जाती है
   • बोलें: "मिलकर देखें" (फ़ाइल चुनें) · "फ़ाइनल योजनाएँ" (सेव की हुई सूची) */
(function(){
  if (window.DipMilkar || typeof addAnswer !== "function") return;
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const put = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const plans = () => { try { return JSON.parse(S("mk_plans", "[]")) || []; } catch(e) { return []; } };
  let wantSave = 0, topic = "";
  const FINAL_Q = "✅ फ़ाइनल करो — अब तक की पूरी बात (वीडियो/स्क्रीनशॉट की रिपोर्ट, तुम्हारे सुझाव और मेरे सुझाव) मिलाकर फ़ाइनल योजना दो: 1) क्या तय हुआ (2-3 लाइन) 2) काम की सूची — छोटे पॉइंट, किसका काम पहले 3) सबसे पहला कदम आज क्या। जिस सुझाव को मैंने मना किया, उसे मत जोड़ो।";
  const IDEA_Q = "💡 इस रिपोर्ट पर अपने 5 सबसे काम के सुझाव दो — छोटे पॉइंट, हर सुझाव के साथ एक लाइन में फ़ायदा। आख़िर में पूछो कि मेरे क्या सुझाव हैं।";

  function card(report){
    topic = (report.split("\n").find(l => l.trim().length > 8) || "वीडियो/स्क्रीनशॉट").replace(/^[\s\d.)•-]+/, "").slice(0, 60);
    // रिपोर्ट बातचीत में — ताकि आगे की बात इसी पर हो
    try { history.push({role: "user", parts: [{text: "(मैंने एक वीडियो/स्क्रीनशॉट दिखाया। उसकी रिपोर्ट यह है — आगे हम इसी पर मिलकर बात करेंगे)\n" + report.slice(0, 6000)}]});
      history.push({role: "model", parts: [{text: "ठीक है बॉस, रिपोर्ट समझ ली। मिलकर तय करते हैं।"}]}); saveHist(); } catch(e) {}
    const d = add("a", "🤝 मिलकर तय करें — इस रिपोर्ट पर अब हम दोनों बात करेंगे:\n1) 💡 मेरे सुझाव देखें  2) ✍️ अपने सुझाव लिखें/बोलें (\"यह नहीं\", \"यह भी जोड़ो\")  3) ✅ फ़ाइनल करो");
    if (!d) return;
    const act = document.createElement("div"); act.className = "act";
    const bt = (t, f) => { const b = document.createElement("button"); b.textContent = t; b.onclick = f; act.appendChild(b); };
    bt("💡 30% Partner के सुझाव", () => send(IDEA_Q));
    bt("✍️ मेरा सुझाव", () => { const q = $("q"); if (q){ q.value = "मेरा सुझाव: "; q.focus(); try { grow(); } catch(e) {} } });
    bt("✅ फ़ाइनल करो", () => { wantSave = Date.now(); send(FINAL_Q); });
    d.appendChild(act);
  }

  const orig = window.addAnswer;
  window.addAnswer = function(text, quiet){
    const r = orig.apply(this, arguments);
    try {
      const t = String(text || "");
      if (!quiet && /यह रिपोर्ट प्रोजेक्ट में सेव है/.test(t)) setTimeout(() => card(t.replace(/\n*🗂️ यह रिपोर्ट प्रोजेक्ट में सेव है[\s\S]*$/, "")), 300);
      else if (!quiet && wantSave && Date.now() - wantSave < 5 * 60e3){
        wantSave = 0;
        const L = plans(); L.unshift({at: Date.now(), topic, plan: t.slice(0, 5000)}); put("mk_plans", JSON.stringify(L.slice(0, 50)));
        add("a", "💾 फ़ाइनल योजना सेव हो गई — बोलें \"फ़ाइनल योजनाएँ\" तो सारी दिखेंगी। काम शुरू करवाना हो तो बोलें: इसे पूरा करो");
      }
    } catch(e) {}
    return r;
  };

  function list(){
    const L = plans();
    if (!L.length) return add("a", "📋 अभी कोई फ़ाइनल योजना नहीं। 📥 बॉक्स में वीडियो/स्क्रीनशॉट डालें → 🤝 मिलकर तय करें → ✅ फ़ाइनल करो");
    add("a", "📋 फ़ाइनल योजनाएँ (" + L.length + ")");
    L.slice(0, 10).forEach(p => addAnswer("🗓️ " + new Date(p.at).toLocaleString("hi-IN", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"}) + " — " + (p.topic || "") + "\n\n" + p.plan, true));
  }
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (/^(?:फ़ाइनल|फाइनल|final)\s*(?:योजना|योजनाएँ|योजनाएं|प्लान|plan)(?:\s*(?:दिखाओ|सूची|लिस्ट))?$/i.test(s)){ add("u", s); list(); return true; }
    if (/^(?:मिलकर|मिल\s*के|साथ\s*में)\s*(?:देखें|देखो|देखते हैं|तय करें|तय करो)$/i.test(s)){ add("u", s); const b = $("dropBox"); if (b) b.click(); add("a", "📥 वीडियो या स्क्रीनशॉट चुनें — मैं देखकर रिपोर्ट दूँगा, फिर मिलकर तय करेंगे।"); return true; }
    return o.apply(this, arguments); }; }
  window.DipMilkar = {list};
})();
