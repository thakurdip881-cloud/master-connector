# 🧩 पूरा सिस्टम का नक्शा — 25 दिसंबर 2026 (जाँचकर)

Sent By: Claude · Sent To: 30% PARTNER (और मुख्य संचालक रिकॉर्ड) · निर्देश मुख्य संचालक द्वारा
यही नक्शा ब्लूप्रिंट बोर्ड पर भी है। आज के नए 17 हिस्से: `record/blueprint-25dec.md`।

## 👥 पैनल (वेबसाइट, GitHub Pages — master-connector)
- 👑 मालिक पैनल — `index.html` + `owner.js`
- 🚗 सारथी पैनल — `index.html` (pageNine): 6 खाने, ID कार्ड, 7 दिन पाठ, बोर्ड लिंक
- 🤝 लाभ मित्र पैनल — `tour/index.html`: 3 खाने, सीखो, सपोर्ट AI, Telegram, बोर्ड बटन
- 📞 ट्रेनिंग `training/` · 🔗 जुड़िए `judo/` · 📋 सारे काम `kaam/` · 🔴 लाइव `live/` · 💻 लैपटॉप `laptop/` · 🎬 स्किट `hansi/`

## 🤖 बॉट और 24 घंटे सर्वर
- ✈️ @Targetpartner_bot — `.github/workflows/telegram-bot.yml` (अंदर bot.js): संदेश, लॉगिन-पासवर्ड, नई जॉइनिंग सीधे चालू (7 दिन ट्रायल), नया लाभ मित्र सूचना, बोर्ड प्लान अपने-आप (22-03-2027 तक)
- ☁️ 24 घंटे सर्वर (Cloudflare) — Dip रिपो `tg-server/worker.js` + `config.json`: चैनल पोस्ट, YouTube → Telegram, साझा Gemini चाबी

## 🗄️ डेटा कहाँ
- 🔥 Firebase: users (सारथी), tCustomers (लाभ मित्र), commands/acks, tMsgs, duty, dipDevices… — नियम: `deploy-rules.yml`
- 🩺 फ़ोन जाँच → Dip `partner-reports/` · 📲 मिलान/याद → Dip `sahayak/` · 🎨 डिज़ाइन कैलेंडर → `data/` · 📝 रिकॉर्ड → `record/`

## 📱 APK और अपने-आप वाले काम
- APK: 30% Partner, DIP सफ़ाई, DIP सहायक, बोर्ड ऐप — Dip `.github/workflows` में बनते, `apps/` में रखे
- MC अपने-आप: साइट जाँच हर 30 मिनट, पासवर्ड रीसेट, 90 दिन सफ़ाई, रोज़ पोस्ट
- Dip अपने-आप: मैनेजर (रोज़), कारीगर (हर 3 घंटे), सर्वर निगरानी (हर 3 घंटे)
- बंद/पुराना: DIP Master AI Test ऐप (`dip-test`) — इस्तेमाल न करें

## 🔧 टूटे तो
- पैनल न खुले → `sw.js` का `mc-v` एक बढ़ाएँ
- बॉट चुप → GitHub Actions में "Telegram bot" का रन देखें, लाल हो तो दोबारा चलाएँ
- सर्वर बंद → Dip में "TG Bot Server" दोबारा चलाएँ
- APK न बने → Dip Actions में उसी ऐप का रन देखें
- डेटा न दिखे → "Deploy Firebase rules" दोबारा चलाएँ

*Claude ने यह रिपोर्ट 30% पार्टनर के लिए तैयार की है। (रिमाइंडर: निर्देश मुख्य संचालक द्वारा दिया गया है।)*

## 26-12 (शाम) — 30% Partner 1.428: दिमाग + WhatsApp सुधार
- हर जवाब पर अब साफ़ पता चलता है: बिना-नेट जवाब पर "📱 बिना नेट" लिखा आता है; ऑनलाइन जवाब पर कुछ नहीं (डिफ़ॉल्ट)। इससे लोकल/ऑनलाइन का घालमेल खत्म। फ़ाइल: assets/aibox.js (think/jawab, lastSrc).
- हुक्म पक्का समझो तभी चलाओ: बोली में शब्द टूटें या काम बिगड़ सकता हो तो AI पहले एक लाइन में बताता है कि क्या समझा और पूछता है "यही करूँ?" — अंदाज़े से काम नहीं चलाता। जो माँगा बस वही, अपनी तरफ़ से कुछ नहीं जोड़ता। फ़ाइल: assets/aibox.js (sys प्रॉम्प्ट)।
- Motorola पर बिना-नेट पहले: लोकल AI तैयार हो तो Moto पर पहले वही चलता है (बैंकिंग सुरक्षित, नेट बचे), न हो तो ऑनलाइन। फ़ाइल: assets/aibox.js (think, DipEkta.kind==="moto")।
- WhatsApp Business पहले: नंबर Business पर है तो हर wa.me लिंक अब सीधे WhatsApp Business में खुलता है — "रजिस्टर नहीं" वाला डिब्बा नहीं आता, काम नहीं रुकता। फ़ाइल: MainActivity.java (openUrl/openWa/waPkg)।
