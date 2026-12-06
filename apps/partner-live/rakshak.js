/* 🆘 बॉस 6-12: फ़ोन गुम हो जाए तो — "रिकवरी कॉपी भेजो"
   1) अभी ऑनलाइन बैकअप (मालिक का Firebase डिब्बा)  2) रिकवरी लिंक + 5 कदम अपने WhatsApp + Telegram पर  3) अपने Gmail पर भी
   संदेश में कोई पासवर्ड/चाबी नहीं — वापसी मालिक के Gmail+पासवर्ड से ही होती है */
(function(){
  if (window.DipRakshak) return;
  const LINK = "https://thakurdip881-cloud.github.io/master-connector/recover.html";
  const MSG = () => "🆘 DIP / 30% Partner — फ़ोन गुम होने पर पूरा सिस्टम वापस\n\n"
    + "1) यह लिंक खोलें: " + LINK + "\n"
    + "2) वहाँ से 30% Partner डाउनलोड करके इंस्टॉल करें\n"
    + "3) ⚙️ सेटिंग → मास्टर कनेक्टर में अपना मालिक Gmail + पासवर्ड डालें\n"
    + "4) बोलें: ऑनलाइन बैकअप वापस लाओ\n"
    + "5) Gemini चाबी फिर डालें (लिंक उसी पेज पर)\n\n"
    + "आख़िरी बैकअप: " + (store.get("bkc_at", "") || "—") + "\n"
    + "🔐 इस संदेश में कोई पासवर्ड या चाबी नहीं है। कोई पासवर्ड/OTP माँगे तो न दें।";
  async function run(){
    if (typeof bkCloud === "function" && typeof mcOn === "function" && mcOn()){
      const w = add("a", "☁️ पहले अभी का ऑनलाइन बैकअप ले रहा हूँ"); w.classList.add("dots");
      let m = ""; try { m = await bkCloud(); } catch(e) { m = "⚠️ बैकअप नहीं हो पाया"; }
      w.remove(); add(/^✅/.test(m) ? "a" : "e", m || "⚠️ बैकअप नहीं हो पाया");
    } else add("e", "⚠️ ऑनलाइन बैकअप के लिए ⚙️ में मास्टर कनेक्टर Gmail जोड़ें — तब तक रिकवरी लिंक भेज रहा हूँ");
    const msg = MSG();
    if (typeof msgToMe === "function") msgToMe(msg); else { A.setClip && A.setClip(msg); A.share && A.share(msg); }
    const mail = (store.get("mc_mail", "") || "thakurdip881@gmail.com").trim();
    setTimeout(() => { try { A.openUrl("mailto:" + mail + "?subject=" + encodeURIComponent("🆘 DIP रिकवरी — फ़ोन गुम होने पर") + "&body=" + encodeURIComponent(msg)); } catch(e) {} }, 16000);
    add("a", "📧 करीब 15 सेकंड बाद आपका Gmail (" + mail + ") खुलेगा — वहाँ 'भेजें' दबाएँ। तीनों जगह कॉपी रहेगी।\n🔗 रिकवरी पेज: " + LINK);
  }
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (/^(?:रिकवरी|recovery|रिकवर)\s*(?:की\s*)?(?:कॉपी|किट|लिंक|kit)?\s*(?:भेजो|भेज\s*दो|दो|बनाओ)?$|^फ़?फोन\s*गुम|^फ़ोन\s*गुम/i.test(s)){ add("u", s); run(); return true; }
    return o.apply(this, arguments); }; }
  window.DipRakshak = {run, link: LINK};
})();
