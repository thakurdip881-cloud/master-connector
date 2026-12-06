/* 📖🙏📱 बॉस 5-12: (1) पूरी ऐप की जानकारी — कौन सा बटन कहाँ, क्या करता है (पढ़कर भी, सुनकर भी, उँगली से दिखाकर भी)
   (2) राम राम — फ़ोन छुए बिना लगातार बात  (3) फ़ोन का हाल + फ़ोन की सेटिंग  (4) सोशल साइट पर पेज बनाने में कदम-कदम मदद
   यही जानकारी 30% Partner (AI) को भी दी जाती है, ताकि पूछने पर वह सही जगह बताए. */
(function(){
  const A = window.DipAI || null;
  const $g = id => document.getElementById(id);
  const S = (k, d) => { try { return store.get(k, d); } catch(e) { return d; } };
  const W = (k, v) => { try { store.set(k, v); } catch(e) {} };
  const newApk = !!(A && A.ramOn);

  // ===== 1) ऐप का नक्शा: हर बटन — कहाँ है, क्या करता है, बोलकर कैसे =====
  // id = असली बटन (उँगली से दिखाने के लिए), w = ढूँढने के शब्द
  const G = [
    {h: "🎤 माइक और बोलकर काम (सबसे ज़रूरी)", items: [
      {id: "hfBtn", n: "🙏 राम राम", w: "राम राम|हाथ मुक्त|लगातार|माइक चालू|माइक बंद|माइक", t: "नीचे वाली लाइन में (और ऊपर 🙏 बटन). एक बार दबाएँ = चालू. फिर फ़ोन छुए बिना: \"राम राम\" बोलें → पार्टनर \"राम राम\" बोलेगा → अपना काम बोलें. अगला काम फिर \"राम राम\" से. बंद करना: बोलें \"सुनना बंद\", या यही बटन दबाएँ, या ऊपर सूचना में \"सुनना बंद\"."},
      {id: "micBtn", n: "🎤 माइक (एक बार)", w: "माइक|बोलो|mic", t: "नीचे बाएँ, लिखने के डिब्बे के पास. दबाकर एक बार बोलें — बात लिखकर भेज दी जाती है."},
      {id: "bubHB", n: "🫧 तैरता बटन", w: "तैरता|बबल|bubble", t: "ऊपर के बटनों में. चालू करने पर हर ऐप के ऊपर गोल बटन दिखता है — दबाएँ = बोलें (राम राम चालू हो तो वही सुनता है), देर तक दबाएँ = 30% Partner खुलेगा. बटन को उँगली से कहीं भी खिसका सकते हैं."},
      {id: "speakBtn", n: "🔊 बोलकर जवाब", w: "बोलकर जवाब|आवाज़ में जवाब|सुनाओ", t: "नीचे वाली लाइन में. चालू हो तो हर जवाब बोलकर सुनाता है (राम राम चालू हो तो अपने-आप बोलता है)."}
    ]},
    {h: "⬆️ ऊपर के बटन", items: [
      {id: "newBtn", n: "🆕 नई बात", w: "नई बात|नया चैट", t: "इस डिब्बे की पुरानी बातचीत साफ़ करके नई शुरू."},
      {id: "dupBtn", n: "🧹 डबल फ़ाइल", w: "डबल फ़ाइल|डुप्लिकेट", t: "फ़ोन की एक जैसी (दोहरी) फ़ाइलें ढूँढकर हटाना — जगह खाली, फ़ोन तेज़."},
      {id: "vidBtn", n: "🎬 वीडियो", w: "वीडियो|video", t: "वीडियो काटना/जोड़ना, YouTube/Facebook के लिए स्क्रिप्ट, टाइटल, टैग."},
      {id: "yaadBtn", n: "⏰ याद", w: "याद|रिमाइंडर|reminder", t: "तारीख-समय पर याद दिलाना (एक बार या रोज़)."},
      {id: "repBtn", n: "📊 रिपोर्ट", w: "रिपोर्ट|report", t: "ग्राहक रिपोर्ट — कौन एक्टिव, कौन नहीं, किसका प्लान खत्म."},
      {id: "refBtn", n: "🔗 लिंक", w: "लिंक|रेफ़र|रेफर", t: "अपने लिंक सेव करना और ग्राहक को WhatsApp/Telegram पर भेजना (पॉइंट दिखते हैं)."},
      {id: "ownBtn", n: "👷 वर्कर", w: "वर्कर|worker", t: "वर्करों का काम, ड्यूटी, जॉइनिंग मंज़ूरी."},
      {id: "dpaiBtn", n: "🤖 ग्राहक AI", w: "ग्राहक ai|ग्राहक एआई", t: "ग्राहकों के लिए AI वाला हिस्सा."},
      {id: "swBtn", n: "💻 सॉफ़्टवेयर पेज", w: "सॉफ़्टवेयर पेज|सॉफ्टवेयर पेज|software", t: "सारा सॉफ़्टवेयर काम लाइव दिखता है. नीचे दाएँ गोल 💻 बटन भी यही खोलता है."},
      {id: "micHB", n: "🎤 बोलो", w: "बोलो बटन", t: "ऊपर वाला माइक — नीचे वाले 🎤 जैसा."},
      {id: "connHB", n: "🔌 कनेक्टर", w: "कनेक्टर|connector", t: "हर कनेक्टर ठीक चल रहा है या नहीं — एक-एक करके जाँच."},
      {id: "updHB", n: "⬇️ अपडेट", w: "अपडेट|update|नया संस्करण", t: "30% Partner का नया संस्करण देखना और लगाना."},
      {id: "bkHB", n: "💾 बैकअप", w: "बैकअप|backup", t: "सारा डेटा फ़ोन में सेव (Download/30-Partner)."},
      {id: "clipHB", n: "📋 कॉपी पूछें", w: "कॉपी पूछें|कॉपी किया", t: "जो text कहीं से कॉपी किया है, उसके बारे में पूछना."},
      {id: "houseHB", n: "🏠 सॉफ़्टवेयर हाउस", w: "सॉफ़्टवेयर हाउस|हाउस", t: "सारे ऐप के नए APK और लिंक एक पेज पर."},
      {id: "mcHB", n: "🏢 मास्टर कनेक्टर", w: "मास्टर कनेक्टर|master", t: "मास्टर कनेक्टर का मालिक वाला हिस्सा इसी ऐप में."},
      {id: "limBtn", n: "📈 सीमा मीटर", w: "सीमा|लिमिट|limit", t: "आज Gemini के कितने सवाल हुए — सीमा भरी तो थोड़ी देर बाद चलेगा."},
      {id: "shootHB", n: "🎥 शूटिंग", w: "शूटिंग|कैमरा बटन|खाटू श्याम", t: "दबाएँ = गाड़ी कैमरा चालू/बंद (चलते समय लाल चमक). देर तक दबाएँ = बटन पर अपनी फ़ोटो लगाएँ (जैसे खाटू श्याम जी) — गैलरी से चुनें."},
      {id: "rzHB", n: "🗓️ रोज़ाना", w: "रोज़ाना|रोजाना|बाकी काम|पेमेंट|टाइम-टेबल|अंग्रेज़ी|धुन", t: "पूरा दिन एक पेज पर: आज का काम, बाकी काम की बार-बार याद, फॉलो-अप, पेमेंट और लक्ष्य, नए ग्राहक/वर्कर, 10 घंटे का टाइम-टेबल, अंग्रेज़ी पाठ, चैनल के नाम, मेरे दो लिंक, आगे का प्लान, धीमी धुन, Telegram रिपोर्ट."},
      {id: "khHB", n: "📰 कंटेंट", w: "कंटेंट बटन|रोज़ का कंटेंट|खबर", t: "अपने विषय (शेयर मार्केट, वीडियो आइडिया…) एक बार डालें — रोज़ तय समय पर Google से ताज़ा माल + सूचना. ⚡ अभी लाओ, 📖 पढ़ो, 🗑️ हटाओ."},
      {id: "toolHB", n: "🧰 औज़ार", w: "औज़ार|औजार|थंबनेल|सबटाइटल", t: "🖼️ थंबनेल बनाना (बिना नेट), 📝 सबटाइटल फ़ाइल, और मुफ़्त वीडियो/AI औज़ार — खोलो + उसमें डालने वाली लाइन कॉपी."},
      {id: "chHB", n: "📺 चैनल", w: "चैनल बटन|यूट्यूब चैनल", t: "आपके 10-12 YouTube चैनल: 🎬 आज का वीडियो (पूरा तैयार माल), 📋 आज का प्लान, 🎙️ आवाज़-फ़ाइल, ✅ अपलोड हुआ, 🗑️ हटाना."},
      {id: "gdHB", n: "📖 गाइड", w: "गाइड|जानकारी|guide", t: "यही पेज — पूरी ऐप की जानकारी."},
      {id: "devBtn", n: "📱 15 फ़ोन", w: "15 फ़ोन|15 फोन|पंद्रह फ़ोन|सारे फ़ोन", t: "आपके 15 फ़ोन: नंबर, Jio/Airtel प्लान, रिचार्ज याद, बैटरी, चालू/बंद, स्पीड, अपडेट भेजना. सिर्फ़ मालिक."},
      {id: "fonHB", n: "📱 फ़ोन", w: "फ़ोन का हाल|फोन का हाल|फ़ोन बटन", t: "फ़ोन का हाल: बैटरी, गर्मी, जगह, RAM, सुरक्षा, और सलाह."},
      {id: "hbEdit", n: "✏️ क्रम बदलें", w: "क्रम|जगह बदल", t: "ऊपर के बटनों की जगह बदलना: ✏️ दबाएँ → एक बटन → जहाँ रखना है वह बटन → ✅."},
      {id: "setBtn", n: "⚙️ सेटिंग", w: "ऐप सेटिंग|ऐप की सेटिंग|⚙️", t: "चाबी, भाषा, बैकअप, मास्टर कनेक्टर, अपडेट — नीचे देखें."}
    ]},
    {h: "🗂️ बीच का हिस्सा", items: [
      {id: "modes", n: "काम के डिब्बे", w: "डिब्बा|डिब्बे|मोड", t: "🧳 टूर-ट्रैवल्स, 📣 मार्केटिंग, 💻 फ्रीलांसिंग, 🛡️ फ़ोन सुरक्षा, 🧑‍💻 सॉफ़्टवेयर — जिस काम की बात है वह डिब्बा दबाएँ."},
      {id: "work", n: "काम का हाल", w: "हाल वाला|अभी क्या", t: "अभी पार्टनर क्या कर रहा है — हरा = काम चल रहा है."},
      {id: "dropBox", n: "📥 स्क्रीनशॉट / वीडियो डालें", w: "स्क्रीनशॉट|फ़ोटो डालो", t: "तस्वीर या वीडियो डालें — पढ़कर रिपोर्ट देगा."},
      {id: "live", n: "🔴 लाइव काम", w: "लाइव", t: "जो काम चल रहे हैं उनकी लाइन."}
    ]},
    {h: "⬇️ नीचे का हिस्सा", items: [
      {id: "q", n: "लिखने का डिब्बा", w: "लिखने|टाइप", t: "यहाँ काम लिखें, फिर ➤ दबाएँ."},
      {id: "sendBtn", n: "➤ भेजें", w: "भेजें बटन|send", t: "लिखा हुआ भेजना."},
      {id: "attBtn", n: "📎 फ़ाइल", w: "फ़ाइल जोड़|अटैच|📎", t: "फ़ोटो/वीडियो/फ़ाइल जोड़ना."},
      {id: "clipBtn", n: "📋 कॉपी किया text पूछें", w: "कॉपी किया text", t: "कॉपी किए text पर सवाल."},
      {id: "autoBtn", n: "✅ जवाब अपने-आप कॉपी", w: "अपने-आप कॉपी", t: "हर जवाब अपने-आप कॉपी — कहीं भी पेस्ट करें."}
    ]},
    {h: "⚙️ सेटिंग के अंदर (ऊपर ⚙️ दबाएँ)", items: [
      {n: "🔑 Gemini चाबी", t: "एक बार की फ़्री चाबी. दूसरी चाबी डालें तो पहली की सीमा भरने पर दूसरी चलेगी."},
      {n: "🗣️ जवाब कैसे चाहिए", t: "यहाँ लिखी बात पार्टनर हमेशा याद रखता है."},
      {n: "🗣️ भाषा", t: "हिंदी / Hinglish / English."},
      {n: "🤖 Claude से जोड़ें", t: "GitHub Token — ऐप में बदलाव के हुक्म Claude तक जाते हैं (Token लॉक रहता है)."},
      {n: "🗄️ बैकअप", t: "अभी बैकअप, ड्राइव/WhatsApp पर भेजना, बैकअप से वापस लाना, ऑनलाइन बैकअप."},
      {n: "👷 मास्टर कनेक्टर से जोड़ें", t: "ईमेल-पासवर्ड से जोड़ना (Google अपने-आप भरता है)."},
      {n: "🗑️ वर्कर / कस्टमर हटाएँ", t: "जो काम नहीं कर रहा उसे हटाना."},
      {n: "🔄 रिस्टार्ट / ⬇️ नया संस्करण / ↩ वापस", t: "ऐप दोबारा चलाना, अपडेट, वापस."}
    ]}
  ];
  const VOICE = [
    ["राम राम", "पार्टनर जागे, \"राम राम\" बोले — फिर अपना काम बोलें"],
    ["राम राम + काम (एक साथ)", "जैसे: राम राम, फ़ोन का हाल बताओ"],
    ["सुनना बंद", "राम राम सुनना पूरा बंद"],
    ["ये पेज समझाओ / यहाँ क्या भरना है / अब क्या करूँ", "सामने वाला पेज पढ़कर आसान हिंदी में अगला कदम (हाथ चालू चाहिए)"],
    ["स्क्रीन पढ़ो / बटन बताओ", "सामने का लिखा और बटन नंबर से सुनाता है"],
    ["3 दबाओ / तीन नंबर दबाओ", "उस नंबर वाला बटन दबाता है"],
    ["लिखो <बात>", "छुए हुए खाने में लिख देता है"],
    ["अगला खाना / सबमिट / नेक्स्ट / पीछे / होम / नीचे / ऊपर / पेस्ट", "स्क्रीन पर वही काम"],
    ["फ़ोन का हाल", "बैटरी, गर्मी, जगह, RAM, सुरक्षा + सलाह"],
    ["फ़ोन ठीक करो / फ़ोन तेज़ करो / हाँ साफ़ करो", "हैंग/धीमा/गैलरी भरी: फ़ालतू ढूँढकर (पूछकर) साफ़, पीछे पड़े ऐप बंद"],
    ["टॉर्च चालू / बंद", "टॉर्च"],
    ["आवाज़ बढ़ाओ / कम करो / पूरी करो / बंद करो", "फ़ोन की आवाज़"],
    ["वाई-फ़ाई चालू / बंद (ब्लूटूथ, लोकेशन, हवाई जहाज़ मोड भी)", "पेज खोलकर हाथ खुद स्विच दबाता है"],
    ["स्क्रीनशॉट लो / फ़ोन लॉक करो / सूचना दिखाओ / क्विक सेटिंग / हाल के ऐप / पावर मेनू", "फ़ोन के बटन वाले काम बोलकर"],
    ["इजाज़त दे दो", "सामने जो इजाज़त माँग रहा है, उस पर Allow (30% Partner अपनी इजाज़त खुद दे देता है)"],
    ["वाई-फ़ाई सेटिंग खोलो (बैटरी/आवाज़/स्क्रीन/डेटा/ब्लूटूथ/स्टोरेज/लोकेशन/सुरक्षा/सिस्टम अपडेट/फ़ोन की सेटिंग)", "फ़ोन की वही सेटिंग खोलता है"],
    ["कैमरा चालू / कैमरा बंद", "गाड़ी कैमरा रिकॉर्डिंग"],
    ["गाड़ी मोड चालू / बंद", "WhatsApp/Telegram/SMS के आए मैसेज बोलकर सुनाना"],
    ["जवाब <बात> / <नाम> को मैसेज <बात> / भेज दो", "बोलकर मैसेज भेजना"],
    ["मैसेज करो: <बात>", "आपके अपने WhatsApp और Telegram पर"],
    ["गाड़ी शुरू / गाड़ी बंद", "कैमरा + आए मैसेज सुनाना एक साथ चालू/बंद, सफ़र का हिसाब"],
    ["ये अच्छा है / निशान लगाओ", "चलती रिकॉर्डिंग में अच्छे पल का निशान — बाद में छोटा वीडियो"],
    ["नोट <बात>", "सफ़र की बात लिख लेना — वीडियो की कहानी में काम आएगी"],
    ["अच्छे हिस्से काटो", "निशान वाले हिस्से काटकर छोटे वीडियो + एक झलक वीडियो"],
    ["आज का हिसाब", "आज की रिकॉर्डिंग, निशान, नोट और फ़ोन का हाल"],
    ["वीडियो का सामान बनाओ", "नाम, लिखने की बातें, टैग, फ़ोटो पर लिखने की लाइन"],
    ["मेरे चैनल / आज का प्लान / <चैनल> का वीडियो बनाओ / आवाज़ बनाओ / अपलोड हो गया <चैनल> / किस चैनल में बाकी", "10-12 चैनल का काम"],
    ["जगह खाली करो", "Google फ़ोटो खोलकर बैकअप के बाद फ़ोन से हटाना"],
    ["पासवर्ड मैनेजर खोलो / मेरा फ़ोन ढूँढो", "Google के पासवर्ड और फ़ोन ढूँढने वाले पेज"],
    ["खोजो <कुछ भी> / जाँचो <कोई बात>", "Google से ताज़ा ढूँढकर, स्रोत के साथ; जाँचो = सच/झूठ/पक्का नहीं"],
    ["रोज़ कंटेंट: <विषय> / आज का कंटेंट सुनाओ / कंटेंट का समय 8", "रोज़ का तैयार माल"],
    ["थंबनेल बनाओ / सबटाइटल बनाओ / औज़ार दिखाओ", "फ़ोटो पर बड़े अक्षर, नीचे चलने वाले शब्दों की फ़ाइल, मुफ़्त औज़ार"],
    ["खुद करो: <काम>", "पार्टनर स्क्रीन पढ़कर खुद ऐप खोलता, दबाता, लिखता है; पूछे तो जवाब बोलें; रोकना: रुको"],
    ["आज की क्लास / अगली क्लास / सारी क्लास / क्लास का समय 8", "रोज़ 15 मिनट — हर बटन, पेज और मुफ़्त औज़ार सिखाना"],
    ["मेरा कंटेंट समझो: <बात> / मेरा कंटेंट दिखाओ", "अपना काम एक बार समझाएँ — हर काम उसी हिसाब से"],
    ["सेटअप पूरा करो", "जो इजाज़त/सेटिंग बाकी है, एक-एक करके खुद खोलकर पूरा करवाता है"],
    ["नया क्या है", "नए संस्करण में क्या जुड़ा"],
    ["गाइड दिखाओ / माइक कहाँ है / लिंक बटन कहाँ है", "यह गाइड, या उँगली से वह बटन दिखाना"]
  ];
  const ONCE = [
    "🎤 माइक की इजाज़त: पहली बार 🙏 दबाने पर \"Allow / अनुमति दें\" दबाएँ.",
    "✋ हाथ: स्क्रीन पढ़ने/दबाने/लिखने के लिए. बोलें \"हाथ चालू करो\" → खुले पेज में \"30% Partner हाथ\" चालू करें.",
    "🫧 तैरता बटन: पहली बार \"दूसरे ऐप के ऊपर दिखाएँ\" वाला स्विच चालू करें.",
    "🔋 बैटरी रोक हटाएँ: ताकि फ़ोन राम राम सुनना बीच में बंद न करे. बोलें \"बैटरी रोक सेटिंग खोलो\" → 30% Partner → \"रोक नहीं / Don't optimize\".",
    "📶 डेटा बचाना: Google ऐप › सेटिंग › आवाज़ › बिना नेट (ऑफ़लाइन) भाषा में हिंदी डाउनलोड कर लें — फिर राम राम सुनने में नेट कम लगेगा.",
    "🎥 कैमरा रिकॉर्डिंग चल रही हो तो कुछ फ़ोन में माइक कैमरे के पास रहता है — तब राम राम सुनना रुक सकता है."
  ];
  const PAGE = [
    "1. बोलें: \"राम राम, यूट्यूब चैनल बनाना है\" (या फेसबुक पेज / इंस्टाग्राम / टेलीग्राम चैनल) — पार्टनर सही पेज खोलेगा.",
    "2. पेज खुलने पर बोलें: \"राम राम, ये पेज समझाओ\" — पार्टनर पेज पढ़कर बताएगा क्या भरना है.",
    "3. भरने के लिए: \"राम राम, लिखो <नाम>\" · बटन: \"राम राम, 2 दबाओ\" · अगला खाना: \"राम राम, अगला खाना\".",
    "4. हर कदम के बाद फिर \"ये पेज समझाओ\" — जब तक पेज बन न जाए. पासवर्ड/OTP खुद डालें, पार्टनर उन्हें नहीं पढ़ता-लिखता."
  ];

  // AI के लिए छोटा नक्शा (पूछने पर सही जगह बताए)
  const guideText = () => "30% Partner APP MAP (answer 'where is / how to' questions from this, in simple Hindi, one step at a time; say the button's place + emoji + name): "
    + G.map(s => s.h + ": " + s.items.map(i => i.n + " — " + i.t).join(" | ")).join(" ### ")
    + " ### VOICE COMMANDS: " + VOICE.map(v => v[0] + " = " + v[1]).join(" | ")
    + " ### ONE-TIME SETUP: " + ONCE.join(" | ")
    + " ### MAKING A PAGE ON A SOCIAL SITE: " + PAGE.join(" ")
    + " ### If the Boss asks how to set up permissions/हाथ/anything, tell him to say 'सेटअप पूरा करो' — the app then opens each page itself, one by one. For what is new, 'नया क्या है'."
    + " ### If the Boss asks where a button is, tell him he can also say 'माइक कहाँ है' style and the app points at it with a finger.";
  window.APP_GUIDE = guideText;

  // ===== उँगली से दिखाना =====
  let fing = null;
  function point(it){
    const el = it && it.id && $g(it.id);
    closeGuide();
    if (!el || !el.getClientRects().length){ say1("📖 " + it.n + ": " + it.t); return false; }
    try { el.scrollIntoView({block: "center", behavior: "smooth"}); } catch(e) {}
    setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (fing) fing.remove();
      fing = document.createElement("div");
      fing.style.cssText = "position:fixed;z-index:99;pointer-events:none;font-size:44px;line-height:1;filter:drop-shadow(0 2px 4px #000);transition:transform .4s";
      fing.textContent = "👆";
      fing.style.left = Math.max(2, Math.min(window.innerWidth - 50, r.left + r.width / 2 - 22)) + "px";
      fing.style.top = Math.min(window.innerHeight - 50, r.bottom + 2) + "px";
      document.body.appendChild(fing);
      const ol = el.style.outline, os = el.style.boxShadow;
      el.style.outline = "3px solid #facc15"; el.style.boxShadow = "0 0 16px #facc15";
      let k = 0; const bob = setInterval(() => { if (!fing) return clearInterval(bob); fing.style.transform = (k++ % 2) ? "translateY(-8px)" : "translateY(0)"; }, 400);
      setTimeout(() => { clearInterval(bob); if (fing) { fing.remove(); fing = null; } el.style.outline = ol; el.style.boxShadow = os; }, 9000);
    }, 350);
    say1("👆 " + it.n + " यहाँ है। " + it.t);
    return true;
  }
  function say1(t){ try { add("a", t); } catch(e) {} try { if (A && A.speak) A.speak(t.replace(/[\p{Extended_Pictographic}️‍•*#_`"]/gu, " ")); } catch(e) {} }

  // ===== गाइड पेज =====
  let box = null;
  function closeGuide(){ if (box) box.style.display = "none"; }
  function showGuide(){
    if (!box){
      box = document.createElement("div");
      box.id = "gdBox";
      box.style.cssText = "position:fixed;inset:0;z-index:12;background:var(--bg);overflow-y:auto;display:none;padding:12px 12px calc(24px + env(safe-area-inset-bottom));font-size:17px";
      document.body.appendChild(box);
    }
    const sec = (title, inner, speakTxt) => '<div style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px">'
      + '<div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:18px">' + title + '</b><button class="ib gdSay" data-t="' + encodeURIComponent(speakTxt) + '">🔊 सुनाओ</button></div>' + inner + '</div>';
    let h = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="flex:1;font-size:20px">📖 30% Partner — पूरी जानकारी</b><button class="ib" id="gdClose">↩ वापस</button></div>'
      + '<div style="color:var(--mut);font-size:14px;margin-bottom:10px">हर लाइन पर 👉 दबाएँ = असली बटन उँगली से दिखेगा. 🔊 = सुनकर समझें.</div>';
    G.forEach((s, si) => {
      h += sec(s.h, s.items.map((it, ii) => '<div style="display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)"><div style="flex:1"><b>' + it.n + '</b><br><span style="font-size:15px">' + it.t + '</span></div>'
        + (it.id ? '<button class="ib gdPt" data-s="' + si + '" data-i="' + ii + '">👉</button>' : '') + '</div>').join(""), s.h + "। " + s.items.map(i => i.n + ": " + i.t).join("। "));
    });
    h += sec("🗣️ बोलकर हुक्म", VOICE.map(v => '<div style="padding:7px 0;border-top:1px solid var(--line)"><b>"' + v[0] + '"</b><br><span style="font-size:15px">' + v[1] + '</span></div>').join(""), VOICE.map(v => v[0] + " — " + v[1]).join("। "));
    h += sec("🌐 सोशल साइट पर पेज बनाना (YouTube, Facebook…)", PAGE.map(p => '<div style="padding:6px 0">' + p + '</div>').join(""), PAGE.join(" "));
    h += sec("🔧 एक बार की तैयारी", ONCE.map(p => '<div style="padding:6px 0;border-top:1px solid var(--line)">' + p + '</div>').join("")
      + '<button class="ib" id="gdBatt" style="width:100%;margin-top:8px">🔋 बैटरी रोक हटाएँ (राम राम बंद न हो)</button>'
      + '<button class="ib" id="gdHand" style="width:100%;margin-top:6px">✋ हाथ चालू करें</button>'
      + '<button class="ib" id="gdLoc" style="width:100%;margin-top:6px">📍 वीडियो में जगह का नाम (इजाज़त दें)</button>', ONCE.join(" "));
    box.innerHTML = h; box.style.display = "block"; box.scrollTop = 0;
    $g("gdClose").onclick = closeGuide;
    const gb = $g("gdBatt"); if (gb) gb.onclick = () => { if (A && A.battOpen) A.battOpen(); else toast("नया संस्करण चाहिए"); };
    const gh = $g("gdHand"); if (gh) gh.onclick = () => { if (A && A.handSettings) A.handSettings(); };
    const gl = $g("gdLoc"); if (gl) gl.onclick = () => { if (A && A.locAsk) { if (A.locOk && A.locOk()) toast("✅ इजाज़त पहले से है"); else A.locAsk(); } };
    box.querySelectorAll(".gdSay").forEach(b => b.onclick = () => { try { A && A.speak && A.speak(decodeURIComponent(b.dataset.t).replace(/[\p{Extended_Pictographic}️‍"]/gu, " ")); } catch(e) {} });
    box.querySelectorAll(".gdPt").forEach(b => b.onclick = () => point(G[+b.dataset.s].items[+b.dataset.i]));
  }
  window.guideShow = showGuide;
  window.guidePoint = point;

  // ===== 2) राम राम =====
  function ramLabel(){
    const on = !!(A && A.ramIs && A.ramIs());
    const b = $g("hfBtn"); if (b){ b.className = "ib" + (on ? " on" : ""); b.textContent = on ? "🙏 राम राम: चालू" : "🙏 राम राम: बंद"; }
    const hb = $g("hfHB"); if (hb) hb.innerHTML = "🙏<br><small>" + (on ? "राम राम: चालू" : "राम राम") + "</small>";
  }
  function ramStarted(){
    W("ram_on", "1"); ramLabel();
    add("a", "🙏 राम राम चालू। अब फ़ोन छुए बिना: \"राम राम\" बोलें → मैं \"राम राम\" बोलूँगा → अपना काम बोलें। अगला काम फिर \"राम राम\" से। बंद करना हो तो बोलें: सुनना बंद।");
    if (A.battFree && !A.battFree() && S("ram_batt_ask", "") !== "1"){
      W("ram_batt_ask", "1");
      const d = add("a", "🔋 फ़ोन बीच में राम राम सुनना बंद न करे — इसके लिए एक बार बैटरी रोक हटाएँ:");
      const act = document.createElement("div"); act.className = "act";
      const y = document.createElement("button"); y.textContent = "🔋 बैटरी रोक हटाएँ"; y.onclick = () => { act.remove(); A.battOpen(); add("a", "खुले पेज में 30% Partner दबाएँ → \"रोक नहीं / Don't optimize / Unrestricted\" चुनें।"); };
      act.appendChild(y); d.appendChild(act);
    }
    try { scrollEnd(); } catch(e) {}
  }
  const ramCheck = () => setTimeout(() => { if (A.ramIs()) ramStarted(); else { ramLabel(); add("e", "⚠️ राम राम शुरू नहीं हुआ — 30% Partner बंद करके फिर खोलें और 🙏 दबाएँ।"); } }, 1500);
  window.onRamPerm = ok => { if (ok) ramCheck(); else { ramLabel(); add("e", "🎤 माइक की इजाज़त नहीं मिली — 🙏 फिर दबाएँ और \"Allow / अनुमति दें\" दबाएँ।"); } };
  window.ramToggle = function(){
    if (!A || !A.ramOn) return;
    if (A.ramIs()){ A.ramOn(false); W("ram_on", "0"); setTimeout(ramLabel, 300); add("a", "🔇 राम राम सुनना बंद।"); return; }
    try { if (typeof hf !== "undefined" && hf) setHf(false, true); } catch(e) {}
    const ok = A.ramOn(true);
    if (ok) ramCheck();
    else if (A.permsInfo){ let p = {}; try { p = JSON.parse(A.permsInfo()); } catch(e) {} if (p.mic) add("e", "⚠️ राम राम शुरू नहीं हुआ — फ़ोन में Google की आवाज़ (Speech Services) चाहिए। Play Store में \"Speech Services by Google\" अपडेट करें।"); else add("a", "🎤 पहली बार: माइक की इजाज़त दें (Allow)।"); }
  };
  if (newApk){
    // पुराना हाथ-मुक्त (बार-बार खुलने वाली खिड़की) बंद — अब राम राम
    try { if (typeof hf !== "undefined" && hf) setHf(false, true); W("hf", "0"); } catch(e) {}
    setTimeout(ramLabel, 50); setTimeout(ramLabel, 1500);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(ramLabel, 300); });
    // ऐप खुलते ही — पहले चालू था तो फिर चालू (फ़ोन restart के बाद भी, ऐप एक बार खोलने पर)
    setTimeout(() => { try { let mic = true; try { mic = !!JSON.parse(A.permsInfo()).mic; } catch(e) {}
      if (mic && (A.ramWant() || S("ram_on", "0") === "1") && !A.ramIs()){ if (A.ramOn(true)) setTimeout(ramLabel, 800); } } catch(e) {} }, 2500);
  }

  // ===== ऊपर दो नए बटन: 📖 गाइड, 📱 फ़ोन =====
  const H = document.querySelector("header");
  const mkB = (id, ic, lb, col, fn) => { if (!H || $g(id)) return; const b = document.createElement("button"); b.className = "ib hb"; b.id = id;
    b.style.cssText = "border-color:" + col + ";color:" + col; b.innerHTML = ic + "<br><small>" + lb + "</small>"; b.onclick = fn;
    const ed = $g("hbEdit"); H.insertBefore(b, ed || $g("setBtn")); };
  mkB("gdHB", "📖", "गाइड", "#fde047", showGuide);
  mkB("fonHB", "📱", "फ़ोन", "#5eead4", () => phoneRep("📱 फ़ोन का हाल"));
  // ✏️ क्रम बदलने में इन्हें भी जगह मिली हो तो वहीं रखो
  try { const o = JSON.parse(S("hb_order", "[]")); if (o.length && H) ["gdHB", "fonHB"].forEach(id => { const i = o.indexOf(id); if (i < 0) return; const b = $g(id), nx = o.slice(i + 1).map(x => $g(x)).find(x => x); if (b && nx) H.insertBefore(b, nx); }); } catch(e) {}

  // ===== 3) फ़ोन का हाल =====
  function phoneRep(label){
    try { add("u", label); } catch(e) {}
    if (!A || !A.phoneReport){ add("e", "📱 इसके लिए नया संस्करण चाहिए — ⬇️ अपडेट दबाएँ"); return; }
    const r = A.phoneReport(); try { addAnswer(r); } catch(e) { add("a", r); }
    if (A.theekScan){ const d = add("a", "👇 फ़ोन धीमा/हैंग हो या गैलरी भरी हो:"); const act = document.createElement("div"); act.className = "act";
      const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = f; act.appendChild(b); };
      mk("🛠️ फ़ोन ठीक करो", () => { act.remove(); fixPhone(); }); mk("⚡ फ़ोन तेज़ करो", () => { const m = A.theekFast(); add("a", m || "⚡ हो गया"); try { hfSay(m); } catch(e) {} });
      d.appendChild(act); try { scrollEnd(); } catch(e) {} }
  }
  // 🛠️ फ़ोन ठीक करो — जाँच, फिर हर हिस्सा अलग बटन से (आए हुए वीडियो-फ़ोटो अपने-आप कभी नहीं)
  function fixPhone(){
    if (!A || !A.theekScan) return add("e", "🛠️ इसके लिए नया संस्करण चाहिए — ⬇️ अपडेट दबाएँ");
    if (!A.theekAccess()){ const d = add("a", "🛠️ फ़ोन की फ़ाइलें देखने की इजाज़त चाहिए (एक बार)। पेज खुलेगा — 30% Partner का स्विच चालू करें (हाथ चालू हो तो मैं खुद कर दूँगा), फिर वापस आकर फिर दबाएँ।");
      const act = document.createElement("div"); act.className = "act"; const b = document.createElement("button"); b.textContent = "🔓 इजाज़त दो"; b.onclick = () => A.theekAllow(); act.appendChild(b); d.appendChild(act); return; }
    const w = add("a", "🛠️ फ़ोन जाँच रहा हूँ…"); w.classList.add("dots");
    setTimeout(() => { let o = {}; try { o = JSON.parse(A.theekScan() || "{}"); } catch(e) {} w.remove();
      const ks = Object.keys(o); if (!ks.length){ add("a", "✅ फ़ालतू कुछ खास नहीं मिला। फ़ोन धीमा है तो ⚡ फ़ोन तेज़ करो दबाएँ।"); return; }
      const safe = ["ss", "apk", "thumb", "wasent", "wast"], tot = ks.reduce((t, k) => t + (+o[k].gb || 0), 0);
      const d = add("a", "🛠️ फ़ालतू मिला (कुल " + tot.toFixed(2) + " GB):\n" + ks.map(k => "• " + o[k].n + ": " + o[k].c + " फ़ाइल, " + o[k].gb + " GB" + (safe.includes(k) ? "" : " ⚠️ आपके आए हुए")).join("\n"));
      const act = document.createElement("div"); act.className = "act";
      const mk = (l, keys) => { const b = document.createElement("button"); b.textContent = l; b.onclick = () => { act.remove(); const m = A.theekClean(keys); add("a", m); try { hfSay(m); } catch(e) {} }; act.appendChild(b); };
      mk("🧹 सुरक्षित सफ़ाई (आए हुए छोड़कर)", "safe");
      ks.filter(k => !safe.includes(k)).forEach(k => mk("🗑️ " + o[k].n.replace(/\s*\(.*\)\s*/, "") + " भी हटाओ", k));
      const no = document.createElement("button"); no.textContent = "❌ अभी नहीं"; no.onclick = () => act.remove(); act.appendChild(no);
      d.appendChild(act); try { scrollEnd(); } catch(e) {} try { hfSay("फ़ालतू " + tot.toFixed(1) + " जी बी मिला। सुरक्षित सफ़ाई दबाइए।"); } catch(e) {} }, 300);
  }
  window.fixPhone = fixPhone;
  window.phoneRep = phoneRep;
  const PROFILE = "BOSS'S PHONE (fixed): TECNO POVA 6 Pro 5G (model LI9), HiOS 15.1.2 (Android based), Dimensity 6080, RAM 8 GB + 8 GB extended, 256 GB storage, 6000 mAh battery, 108MP rear + 32MP front camera, screen 1080x2436. Bought mainly for his YouTube work; no banking apps on it. "
    + "30% Partner can control this phone by voice: टॉर्च चालू/बंद, आवाज़ बढ़ाओ/कम करो, वाई-फ़ाई/ब्लूटूथ/लोकेशन/हवाई जहाज़ मोड चालू/बंद, स्क्रीनशॉट लो, फ़ोन लॉक करो, सूचना दिखाओ, <any> सेटिंग खोलो, इजाज़त दे दो, फ़ोन का हाल. Android does not let any app power off/restart the phone or change Wi-Fi directly — for those the app opens the page and its हाथ presses the switch. When the Boss asks for a phone task, tell him the exact short voice command to say.";
  // 💻 बॉस 6-12: टैब भी — itel Pad 1 (itel P10001L), 4 GB RAM, 128 GB, Jio 4G SIM, मुख्य काम का डिवाइस. ऐप जिस डिवाइस पर चल रहा है, उसी की जानकारी AI को
  const TAB_PROFILE = "BOSS'S TABLET (fixed): itel Pad 1 (model itel P10001L), 4 GB RAM, 128 GB storage, Jio 4G SIM — his MAIN WORK device (big screen, 💻 टैब मोड: काम की मेज़). He wants app data kept in his account, not stored on the tablet. "
    + "On 4 GB RAM keep heavy work (video, big AI) light — suggest the phone or cloud for heavy jobs. Same voice commands work here: टॉर्च, आवाज़, वाई-फ़ाई/ब्लूटूथ/लोकेशन, स्क्रीनशॉट, लॉक, सूचना दिखाओ, <any> सेटिंग खोलो, इजाज़त दे दो, फ़ोन का हाल, सफ़ाई, सब ठीक?, आज का सार. ";
  const MOTO_PROFILE = "BOSS'S PHONE (fixed): Moto g64 5G, 12 GB + 4 GB RAM boost, 256 GB storage, Jio True 5G, display 2400x1080, cameras 16MP front / 50MP+8MP rear. One of his two personal TEST phones (other: TECNO POVA 6 Pro). ";
  const DEVICES = "BOSS'S DEVICES: his 2 personal/test phones = TECNO POVA 6 Pro 5G + Moto g64 5G; itel Pad 1 tablet — main work; (3) up to 15 family phones on Jio/Airtel, linked in '📱 15 फ़ोन' (owner-only, no owner Gmail on them). ";
  const devModel = () => { try { return (JSON.parse((A && A.phoneHealth && A.phoneHealth()) || "{}").model || ""); } catch(e) { return ""; } };
  const profNow = () => { const m = devModel();
    if (/P10001L|itel/i.test(m)) return DEVICES + TAB_PROFILE + "THIS APP IS RUNNING ON THE TABLET NOW. ";
    if (/moto|g64/i.test(m)) return DEVICES + MOTO_PROFILE + "THIS APP IS RUNNING ON THE MOTO g64 PHONE NOW. ";
    return DEVICES + PROFILE + "THIS APP IS RUNNING ON THE TECNO phone NOW. "; };
  window.PHONE_PROFILE = PROFILE;
  function phoneCtx(){
    const PROFILE = profNow();
    if (!A || !A.phoneHealth) return PROFILE;
    try { const h = JSON.parse(A.phoneHealth() || "{}");
      return PROFILE + " DEVICE NOW (" + h.model + ", Android " + h.android + ", security patch " + h.patch + "): battery " + h.battery + "%" + (h.charging ? " charging" : "") + ", temp " + h.tempC + "C, storage free " + h.storeFreeGB + "/" + h.storeTotalGB + "GB, RAM free " + h.ramFreeGB + "/" + h.ramTotalGB + "GB, screen lock " + (h.screenLock ? "yes" : "NO") + ", USB debugging " + (h.usbDebug ? "ON" : "off") + ", days since restart " + h.upDays
        + ", 30% Partner: राम राम " + (h.ramRam ? "on" : "off") + ", हाथ " + (h.hand ? "on" : "off") + ", तैरता बटन " + (h.bubble ? "on" : "off") + ", battery-restriction removed " + (h.battOptOff ? "yes" : "no")
        + ". Give phone advice for long life, speed and safety from these numbers only; to open a phone setting tell the Boss to say e.g. 'बैटरी सेटिंग खोलो'.";
    } catch(e) { return PROFILE; }
  }

  // ===== 4) बोलकर/लिखकर हुक्म =====
  const findItem = t => { const f = String(t).toLowerCase(); let best = null, bl = 0;
    G.forEach(s => s.items.forEach(it => { if (!it.w) return; it.w.split("|").forEach(k => { k = k.toLowerCase(); if (k && f.includes(k) && k.length > bl){ best = it; bl = k.length; } }); })); return best; };
  if (typeof localCmd === "function"){ const o = localCmd; window.localCmd = function(t){
    const s = String(t || "").trim();
    if (/^\[(पेज गाइड|वीडियो सामान|चैनल वीडियो|चैनल प्लान|क्लास)\]/.test(s)) return false;
    if (/^(सेटअप|सेट\s*अप|setup)\s*(पूरा|पूरी)?\s*(करो|कर\s*दो|करवाओ)?\s*[।.]?$/i.test(s) || /^(इजाज़त|इजाजत|अनुमति)\s*(सब|सारी)\s*(दो|दे\s*दो|चालू\s*करो)\s*[।.]?$/.test(s)){ add("u", t); wizNext(true); return true; }
    if (/^(नया|नई)\s*(क्या|चीज़ें|फीचर|फ़ीचर)\s*(है|हैं|आया|जुड़ा)?\s*[?।.]?$/.test(s)){ add("u", t); showGuide(); say1("नया: राम राम से लगातार बात, ये पेज समझाओ, चैनल वाला बटन, शूटिंग बटन, गाड़ी शुरू, ये अच्छा है, फ़ोन का हाल, और बोलकर फ़ोन चलाना — टॉर्च, आवाज़, वाई-फ़ाई, स्क्रीनशॉट। पूरी लिस्ट गाइड में खुली है।"); return true; }
    if (/(शूटिंग|कैमरा)\s*(बटन)?\s*(की|पर|पे)?\s*(फ़ोटो|फोटो|तस्वीर)\s*(बदलो|लगाओ|लगा\s*दो)/.test(s)){ add("u", t); if (A.pickPhoto) { A.pickPhoto(); add("a", "🖼️ गैलरी से फ़ोटो चुनें"); } return true; }
    // 🧭 पेज समझाना 30% Partner के अंदर से नहीं हो सकता (तब सामने यही ऐप है) — जिस पेज पर हैं वहीं से बोलना है
    if (s.length < 45 && /(समझाओ|समझा दो|क्या भरना|क्या भरूँ|क्या भरूं|अब क्या करूँ|अब क्या करूं)/.test(s) && /^(ये|यह|इस|यहाँ|यहां|पेज|स्क्रीन|समझाओ|समझा|क्या|अब)/.test(s)){
      add("u", t); say1("बॉस, जिस पेज को समझना है (जैसे YouTube), उसी पेज पर रहकर बोलिए: राम राम, ये पेज समझाओ। या वहीं तैरता बटन दबाकर बोलिए। यहाँ से बोलेंगे तो सामने यही ऐप होता है।"); return true; }
    if (/^(गाइड|ऐप\s*की\s*(पूरी\s*)?जानकारी|पूरी\s*जानकारी|ऐप\s*समझाओ|बटन\s*की\s*जानकारी)\s*(दिखाओ|दो|बताओ|खोलो)?\s*[।.]?$/.test(s) || /^गाइड\s*(दिखाओ|खोलो)/.test(s)){ add("u", t); showGuide(); say1("📖 पूरी ऐप की जानकारी खोल दी। हर लाइन पर उँगली वाला बटन दबाएँ तो असली बटन दिखेगा, सुनाओ दबाएँ तो सुनाऊँगा।"); return true; }
    if (/^(राम\s*राम)\s*(चालू|शुरू|ऑन)\s*(करो)?\s*[।.]?$/.test(s) && newApk){ add("u", t); if (!A.ramIs()) ramToggle(); else add("a", "🙏 राम राम पहले से चालू है"); return true; }
    if (/^(सुनना|राम\s*राम)\s*बंद\s*(करो)?\s*[।.]?$/.test(s) && newApk){ add("u", t); if (A.ramIs()) ramToggle(); else add("a", "🔇 सुनना पहले से बंद है"); return true; }
    if (/^(फ़ोन|फोन|मोबाइल)\s*(को)?\s*(ठीक|साफ़|साफ|सही)\s*(करो|कर\s*दो)\s*[।.!]?$|^(फ़ोन|फोन|मोबाइल)\s*(हैंग|धीमा|स्लो)|^(गैलरी|जगह|मेमोरी)\s*(भर\s*गई|भरी|फुल)/.test(s)){ add("u", t); fixPhone(); return true; }
    if (A && A.safarKind && s.length < 120 && A.safarKind(s)){ add("u", t); A.routeVoice(s); return true; }
    if (/(फ़ोन|फोन|मोबाइल)/.test(s) && /(हाल|जानकारी|रिपोर्ट|कैसा|स्थिति|चेक|जाँच|जांच|सेहत|लोड)/.test(s) && s.length < 50 && !/(कॉल|नंबर)/.test(s)){ phoneRep(t); return true; }
    if (A && A.openSetting && /(सेटिंग|setting)/i.test(s) && /(खोलो|खोल\s*दो|दिखाओ|open)/i.test(s) && s.length < 60){
      const m = A.openSetting(s); if (m){ add("u", t); add("a", m); try { hfSay(m); } catch(e) {} return true; } }
    if (/(कहाँ|कहां|किधर|दिखाओ|बताओ)/.test(s) && s.length < 45 && !/(पेज|स्क्रीन)\s*(पढ़|समझा)/.test(s) && !/(भेज|बनाओ|लिखो|कर\s*दो|करो\s*और)/.test(s)){
      const it = findItem(s); if (it && (/(कहाँ|कहां|किधर)/.test(s) || /बटन/.test(s))){ add("u", t); point(it); return true; } }
    return o.apply(this, arguments); }; }
  // [पेज गाइड] हमेशा सीधे AI को (बीच में कोई और रास्ता न पकड़े)
  if (typeof isAppChange === "function"){ const o2 = isAppChange; window.isAppChange = function(t){ if (/^\s*\[(पेज गाइड|वीडियो सामान|चैनल वीडियो|चैनल प्लान|क्लास)\]/.test(String(t || ""))) return false; return o2.apply(this, arguments); }; }
  setTimeout(() => { try { if (window.DipAuto && DipAuto.preSearch){ const o3 = DipAuto.preSearch; DipAuto.preSearch = function(x){ if (/^\s*\[(पेज गाइड|वीडियो सामान|चैनल वीडियो|चैनल प्लान|क्लास)\]/.test(String(x || ""))) return false; return o3.apply(this, arguments); }; } } catch(e) {} }, 0);

  // ===== AI को: ऐप का नक्शा + फ़ोन का हाल + पेज बनाने की मदद (सिर्फ़ जब बात उसी की हो — डेटा कम) =====
  if (typeof sysText === "function"){ const os = sysText; window.sysText = function(){
    let x = os.apply(this, arguments); const q = String((typeof lastQ !== "undefined" && lastQ) || "");
    if (/(बटन|कहाँ|कहां|किधर|कैसे|सेटिंग|माइक|चालू|बंद|ऐप|app|पेज|गाइड|डिब्बा|राम\s*राम|तैरता|हाथ|इजाज़त|अनुमति)/i.test(q)) x += "\n" + guideText();
    if (/(फ़ोन|फोन|मोबाइल|बैटरी|गर्म|स्टोरेज|जगह|RAM|रैम|स्पीड|धीमा|हैंग|सुरक्षा|सिक्योरिटी|वायरस|लोड|सेटिंग|टॉर्च|वाई|ब्लूटूथ|इजाज़त|इजाजत|अनुमति|allow|चालू|बंद)/i.test(q)) x += "\n" + phoneCtx();
    if (/(यूट्यूब|youtube|फेसबुक|फ़ेसबुक|facebook|इंस्टाग्राम|instagram|टेलीग्राम|telegram|चैनल|पेज\s*बना|अकाउंट\s*बना|रजिस्टर|पेज गाइड)/i.test(q))
      x += "\nSOCIAL PAGE SETUP HELP: the Boss cannot read well. Give ONLY the next one step in 1-2 very simple Hindi lines. To start, open the exact page: YouTube channel [काम: लिंक https://www.youtube.com/create_channel] (signed in with his Google ID), YouTube Studio [काम: लिंक https://studio.youtube.com], Facebook page [काम: लिंक https://www.facebook.com/pages/create], Instagram [काम: खोलो instagram], Telegram channel [काम: पेज टेलीग्राम]. Then tell him: on that page say 'राम राम, ये पेज समझाओ' and you will read the page and tell what to fill (needs हाथ on). For filling: 'लिखो <text>', pressing: '<number> दबाओ', next box: 'अगला खाना'. Suggest a ready name/description he can just say. Never ask for or handle passwords/OTP — he types them himself."
      + " If the message starts with [पेज गाइड], it contains the live screen text + numbered buttons: explain what this page is and the ONE next thing to fill/press, using those button numbers, then ask: हो गया?";
    if (/^\[वीडियो सामान\]/.test(q)) x += "\nVIDEO PACK from the Boss's driving trip info in the message: give in very simple Hindi, numbered: 1 नाम (catchy, with places if known), 2 नीचे लिखने की बातें (3 lines + 5 hashtags), 3 टैग (10), 4 फ़ोटो पर लिखने की लाइन (3-4 words), 5 छोटी कहानी/सबटाइटल लाइनें from his spoken notes (one line per note, with time), 6 Shorts के लिए 2 नाम. Never invent places he did not visit; if place is unknown, leave it out.";
    return x; }; }

  // ===== 🧰 सेटअप पूरा करो: जो बाकी है, एक-एक कदम — पेज ऐप खुद खोलता है, हाथ हो तो स्विच भी खुद =====
  let wiz = false;
  function permsJ(){ try { return JSON.parse(A.permsInfo() || "{}"); } catch(e) { return {}; } }
  const STEPS = [
    {k: "mic", ok: () => !!permsJ().mic, n: "🎤 माइक की इजाज़त", say: "माइक की इजाज़त दीजिए — अनुमति दें दबाइए", b: "🎤 इजाज़त माँगो", go: () => A.ramOn(true)},
    {k: "hand", ok: () => !!(A.handOn && A.handOn()), n: "✋ हाथ (स्क्रीन पढ़ना, बटन दबाना)",
      t: "फ़ोन की सुरक्षा चालू रहेगी — बस 30% Partner को एक बार भरोसा देना है:\n1️⃣ नीचे \"हाथ वाली सेटिंग\" दबाएँ → 30% Partner हाथ → चालू करें। \"प्रतिबंधित सेटिंग\" लिखा आए तो OK दबाएँ।\n2️⃣ फिर \"ऐप की जानकारी\" दबाएँ → ऊपर दाएँ ⋮ (तीन बिंदु) → \"प्रतिबंधित सेटिंग की अनुमति दें\" → फ़ोन का लॉक/पिन डालें।\n3️⃣ फिर से \"हाथ वाली सेटिंग\" → 30% Partner हाथ → चालू → अनुमति दें।\n(⋮ में विकल्प तभी आता है जब पहले कदम 1 एक बार कर लिया हो)",
      say: "हाथ चालू करना है, फ़ोन की सुरक्षा चालू रहेगी। पहले हाथ वाली सेटिंग खोलकर चालू करने की कोशिश कीजिए, प्रतिबंधित लिखा आए तो ओके दबाइए। फिर ऐप की जानकारी में ऊपर तीन बिंदु दबाकर प्रतिबंधित सेटिंग की अनुमति दीजिए। फिर से हाथ चालू कीजिए।",
      b: "1️⃣ हाथ वाली सेटिंग", go: () => A.handSettings(), b2: "2️⃣ ऐप की जानकारी (⋮ › अनुमति)", go2: () => A.appSettings && A.appSettings()},
    {k: "ovl", ok: () => !A.overlayOk || A.overlayOk(), n: "🫧 तैरता बटन (दूसरे ऐप के ऊपर)", say: "दूसरे ऐप के ऊपर दिखाने की इजाज़त। पेज खुलेगा, हाथ चालू है तो मैं खुद चालू कर दूँगा।", b: "🫧 खोलो", go: () => A.bubble(true)},
    {k: "batt", ok: () => !A.battFree || A.battFree(), n: "🔋 बैटरी रोक हटाना (राम राम बीच में बंद न हो)", say: "बैटरी रोक हटानी है। पेज खुलेगा, उसमें 30% Partner को रोक नहीं चुनना है।", b: "🔋 खोलो", go: () => A.battOpen()},
    {k: "notif", ok: () => !A.notifOk || A.notifOk(), n: "🚗 आए मैसेज सुनाना (गाड़ी मोड)", say: "आए मैसेज पढ़ने की इजाज़त। पेज खुलेगा, 30% Partner गाड़ी मोड चालू करना है।", b: "🚗 खोलो", go: () => A.notifOpen()},
    {k: "ram", ok: () => !A.ramIs || A.ramIs(), n: "🙏 राम राम चालू", say: "राम राम चालू कर रहा हूँ।", b: "🙏 चालू करो", go: () => ramToggle()}
  ];
  function wizNext(auto){
    if (!A || !A.permsInfo) return add("e", "🧰 इसके लिए नया संस्करण चाहिए — ⬇️ अपडेट दबाएँ");
    const left = STEPS.filter(x => { try { return !x.ok(); } catch(e) { return false; } });
    if (!left.length){ wiz = false; say1("✅ सेटअप पूरा है बॉस — सब इजाज़त और सेटिंग ठीक हैं। अब बस राम राम बोलिए।"); return; }
    wiz = true;
    const st = left[0], done = STEPS.length - left.length;
    const d = add("a", "🧰 सेटअप " + (done + 1) + "/" + STEPS.length + ": " + st.n + (st.t ? "\n\n" + st.t : ""));
    const act = document.createElement("div"); act.className = "act";
    const mk = (l, f) => { const b = document.createElement("button"); b.textContent = l; b.onclick = () => { try { f(); } catch(e) {} }; act.appendChild(b); };
    mk(st.b, st.go); if (st.b2) mk(st.b2, st.go2);
    mk("⏭️ अभी छोड़ो", () => { act.remove(); STEPS.splice(STEPS.indexOf(st), 1); STEPS.push(st); wizNext(); });
    d.appendChild(act); try { scrollEnd(); } catch(e) {}
    try { if (A.speak) A.speak(st.say); } catch(e) {}
    if (auto && st.k !== "hand") setTimeout(() => { try { st.go(); } catch(e) {} }, 2500);   // हाथ के अलावा — पेज खुद खुले
  }
  window.wizNext = wizNext;
  // वापस ऐप में आए → अगला कदम अपने-आप
  const oR = window.onResumeApp; window.onResumeApp = function(){ try { if (oR) oR.apply(this, arguments); } catch(e) {} if (wiz) setTimeout(() => wizNext(true), 900); setTimeout(shootDraw, 500); };
  const oRP = window.onRamPerm; window.onRamPerm = function(ok){ try { if (oRP) oRP.apply(this, arguments); } catch(e) {} if (wiz) setTimeout(() => wizNext(true), 1600); };

  // ===== 🎥 शूटिंग बटन — अपनी फ़ोटो (जैसे खाटू श्याम जी), चमकता हुआ; चलते समय लाल चमक =====
  try { const st = document.createElement("style"); st.textContent =
    "#shootHB{position:relative}#shootHB .ph{width:34px;height:34px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 2px;border:2px solid #fbbf24;animation:shGlow 2.2s ease-in-out infinite}"
    + "#shootHB .em{font-size:24px;display:block;animation:shGlow 2.2s ease-in-out infinite;border-radius:50%}"
    + "@keyframes shGlow{0%,100%{filter:brightness(.85);box-shadow:0 0 4px #f59e0b}50%{filter:brightness(1.45);box-shadow:0 0 16px 4px #fbbf24}}"
    + "#shootHB.rec .ph,#shootHB.rec .em{animation:shRec 1s ease-in-out infinite;border-color:#ef4444}"
    + "@keyframes shRec{0%,100%{filter:brightness(.9);box-shadow:0 0 6px #ef4444}50%{filter:brightness(1.6);box-shadow:0 0 20px 6px #ef4444}}";
    document.head.appendChild(st); } catch(e) {}
  function shootDraw(){
    const b = $g("shootHB"); if (!b) return;
    const on = !!(A && A.camOn && A.camOn()), ph = S("shoot_photo", "");
    b.classList.toggle("rec", on);
    b.innerHTML = (ph ? '<img class="ph" alt="" src="' + ph + '">' : '<span class="em">🎥</span>') + "<small>" + (on ? "🔴 चल रही" : "शूटिंग") + "</small>";
  }
  window.onCamPhoto = d => { if (!d) { toast("फ़ोटो नहीं लगी — फिर देर तक दबाएँ"); return; } W("shoot_photo", d); shootDraw(); add("a", "✅ शूटिंग बटन पर आपकी फ़ोटो लग गई — चमकती रहेगी, शूटिंग चलते समय लाल चमकेगी।"); };
  if (H && !$g("shootHB") && A && A.camStart){
    const b = document.createElement("button"); b.className = "ib hb"; b.id = "shootHB"; b.style.cssText = "border-color:#fbbf24;color:#fde68a";
    H.insertBefore(b, H.firstElementChild ? H.firstElementChild.nextSibling : null);   // नाम के ठीक बाद — सबसे पहले दिखे
    let t0 = 0, lp = false, tm = 0;
    b.addEventListener("pointerdown", () => { t0 = Date.now(); lp = false; tm = setTimeout(() => { lp = true; if (A.pickPhoto) { A.pickPhoto(); toast("🖼️ गैलरी से फ़ोटो चुनें (जैसे खाटू श्याम जी)"); } }, 700); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => clearTimeout(tm)));
    b.addEventListener("click", e => { if (lp) { lp = false; return; }
      if (A.camOn()) { A.camStop(); toast("⏹️ शूटिंग बंद — वीडियो सेव हो रहा है"); }
      else if (A.camStart()) toast("🔴 शूटिंग चालू"); else toast("🎥 कैमरा/माइक की इजाज़त दें, फिर दबाएँ");
      setTimeout(shootDraw, 1200); setTimeout(shootDraw, 3500); });
    try { const o = JSON.parse(S("hb_order", "[]")); const i = o.indexOf("shootHB"); if (i >= 0){ const nx = o.slice(i + 1).map(x => $g(x)).find(x => x); if (nx) H.insertBefore(b, nx); } } catch(e) {}
    shootDraw(); setInterval(shootDraw, 15000);
    if (!S("shoot_photo", "") && S("shoot_tip", "") !== "1"){ W("shoot_tip", "1"); setTimeout(() => add("a", "🎥 ऊपर नया शूटिंग बटन है। उस पर खाटू श्याम जी (या कोई भी) फ़ोटो लगाने के लिए बटन को देर तक दबाएँ और गैलरी से फ़ोटो चुनें।"), 5000); }
  }

  // ===== रोज़ एक बार (ऐप खुलने पर, बिना AI): फ़ोन का हाल; रविवार को हफ़्ते की सफ़ाई =====
  setTimeout(() => { try {
    if (!A || !A.phoneReport) return;
    const d = new Date().toDateString(); if (S("fon_day", "") === d || new Date().getHours() < 7) return; W("fon_day", d);
    add("a", A.phoneReport());
    if (new Date().getDay() === 0 && A.recGB && A.recGB() >= 5){
      const m = add("a", "🧹 हफ़्ते की सफ़ाई: आपकी रिकॉर्डिंग " + A.recGB() + " GB जगह ले रही है। Google फ़ोटो में बैकअप होने के बाद फ़ोन से हटाएँ — फ़ोन हल्का और तेज़ रहेगा।");
      const act = document.createElement("div"); act.className = "act"; const b = document.createElement("button"); b.textContent = "📤 Google फ़ोटो खोलो"; b.onclick = () => { act.remove(); A.openPhotos(); add("a", "ऊपर अपनी फ़ोटो दबाएँ → 'जगह खाली करें' दबाएँ।"); }; act.appendChild(b); m.appendChild(act);
    } } catch(e) {} }, 6000);
})();
