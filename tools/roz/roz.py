#!/usr/bin/env python3
"""🎬 28-12 मालिक: "गाना, एडिटिंग सब मैं ही करूँ तो पार्टनर बनाने का क्या मतलब" → रोज़ एक वीडियो और एक पोस्टर सर्वर पर, फ़ोन के बिना.
कहानी: Gemini, भरा हो तो text.pollinations.ai · फ़ोटो: image.pollinations.ai · आवाज़: Piper (खुला सॉफ़्टवेयर, मशीन में ही) · जोड़ना: ffmpeg.
कुछ पोस्ट नहीं होता. नतीजा out/ में, वहाँ से बॉट सिर्फ़ मालिक को भेजता है."""
import os, json, re, time, urllib.request, urllib.parse, subprocess, wave, datetime, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H = 720, 1280
D = datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)
VISHAY = ["परिवार की हल्की-फुल्की कॉमेडी", "सुबह की एक अच्छी सीख", "दफ़्तर की मज़ेदार बात", "गाड़ी चलाते समय काम की सीख", "मोबाइल और AI की एक आसान ट्रिक", "दादी की समझदारी वाली कहानी", "पड़ोसी के साथ हँसी-मज़ाक"]
v = os.environ.get("VISHAY", "").strip()[:120] or VISHAY[D.timetuple().tm_yday % len(VISHAY)]
os.makedirs("out", exist_ok=True); os.makedirs("t", exist_ok=True)
def req(u, b=None, t=90, h=None):
    r = urllib.request.Request(u, data=json.dumps(b).encode() if b else None, headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0", **(h or {})})
    return urllib.request.urlopen(r, timeout=t).read()
P = f"""तुम छोटी हिंदी वीडियो के लेखक हो। विषय: {v}।
35 सेकंड की खड़ी वीडियो लिखो, ठीक 5 दृश्य। पहला दृश्य ध्यान खींचे, चौथे में मोड़ आए, आख़िरी में मुस्कान या सीख। रोज़ की आसान बोलचाल की हिंदी, परिवार के साथ देखने लायक। पात्र अपने गढ़े हुए, कोई असली आदमी, कंपनी या मशहूर किरदार नहीं। कमाई का वादा या झूठा दावा नहीं।
सिर्फ़ JSON दो: {{"naam":"वीडियो का नाम, 60 अक्षर से कम","caption":"2 छोटी लाइन","tags":"#5 हैशटैग","d":[{{"en":"scene for a photo in English, 18 words, same characters each time, no text","line":"स्क्रीन पर लिखा, 3 से 7 शब्द","bol":"बोलने की लाइन, 10 से 18 शब्द"}}],"p":{{"en":"poster background in English, 15 words, no text","line":"पोस्टर की बड़ी लाइन, 3 से 6 शब्द","chhoti":"छोटी लाइन, 10 शब्द से कम"}}}}"""
def kahani():
    for k in filter(None, [os.environ.get("GK2"), os.environ.get("GK")]):
        for m in ("gemini-flash-latest", "gemini-flash-lite-latest"):
            try:
                z = json.loads(req(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={k}", {"contents": [{"role": "user", "parts": [{"text": P}]}], "generationConfig": {"temperature": .9, "maxOutputTokens": 4000}}))
                yield "gemini", "".join(p.get("text", "") for p in z["candidates"][0]["content"]["parts"] if not p.get("thought"))
            except Exception as e: print("AI", m, getattr(e, "code", type(e).__name__))
    for i in range(3):
        try: yield "doosra", json.loads(req("https://text.pollinations.ai/openai", {"model": "openai", "messages": [{"role": "user", "content": P}]}))["choices"][0]["message"]["content"]
        except Exception as e: print("AI2", getattr(e, "code", type(e).__name__))
        time.sleep(50)
K = None
for src, t in kahani():
    try:
        j = json.loads(re.search(r"\{[\s\S]*\}", t).group(0)); j["d"] = [x for x in j["d"] if x.get("line") and x.get("bol")][:5]
        if len(j["d"]) >= 4 and j["p"]["line"]: K = j; print("KAHANI", src, len(j["d"])); break
    except Exception as e: print("JSON", type(e).__name__)
if not K: sys.exit("कहानी नहीं बनी")
last, pichhli = 0, None   # इस मुफ़्त AI से एक मिनट में एक फ़ोटो; न मिले तो पिछली फ़ोटो पलटकर, खाली रंग नहीं
def foto(en, w, h, f, seed):
    global last, pichhli
    for i in range(3):
        time.sleep(max(0, last + 50 - time.time())); last = time.time()
        try:
            b = req("https://image.pollinations.ai/prompt/" + urllib.parse.quote(en[:400] + ", indian setting, warm light, high quality, family friendly, no text, no letters, no watermark") + f"?width={w}&height={h}&nologo=true&safe=true&seed={seed + i}", t=120); open(f, "wb").write(b); im = Image.open(f).convert("RGB")
            if im.width > 200: pichhli = im; return im
        except Exception as e: print("FOTO", getattr(e, "code", type(e).__name__))
    return None
PALAT = lambda: pichhli.transpose(Image.FLIP_LEFT_RIGHT) if pichhli is not None else None
FB = subprocess.run("fc-list | grep -i 'NotoSansDevanagari-Bold\\|NotoSansDevanagari-ExtraBold' | cut -d: -f1 | head -1", shell=True, capture_output=True, text=True).stdout.strip()
font = lambda z: ImageFont.truetype(FB, z, layout_engine=ImageFont.Layout.RAQM)
def bharo(im, w, h):
    if im is None:
        a = np.linspace(0, 1, h)[:, None, None]; return Image.fromarray(np.repeat((np.array([15, 122, 79]) * (1 - a) + np.array([30, 27, 75]) * a), w, 1).astype("uint8"))
    s = max(w / im.width, h / im.height); im = im.resize((round(im.width * s) + 1, round(im.height * s) + 1), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def parda(w, h, k=.45):
    a = np.zeros((h, w, 4), "uint8"); n = int(h * k); a[h - n:, :, 3] = (np.linspace(0, 1, n) ** 1.2 * 215).astype("uint8")[:, None]; return Image.fromarray(a, "RGBA")
def likho(im, t, y, z, rang, mx=3):
    d = ImageDraw.Draw(im); w = im.width
    while True:
        f = font(z); L, a = [], ""
        for s in t.split():
            b = (a + " " + s).strip()
            if d.textlength(b, font=f) > w * .88 and a: L.append(a); a = s
            else: a = b
        L.append(a)
        if len(L) <= mx or z < 34: break
        z -= 4
    for i, l in enumerate(L): d.text((w / 2, y - (len(L) - 1 - i) * z * 1.4), l, font=f, fill=rang, anchor="ms", stroke_width=max(3, z // 14), stroke_fill=(0, 0, 0, 235))
    return len(L) * z * 1.4
def awaaz(t, f):
    for c in (["piper", "-m", "hi_IN-priyamvada-medium", "--data-dir", "voices", "-f", f], ["espeak-ng", "-v", "hi", "-s", "145", "-w", f, t]):
        try:
            r = subprocess.run(c, input=t, text=True, capture_output=True, timeout=90)
            if r.returncode == 0 and os.path.getsize(f) > 5000: return c[0]
        except Exception: pass
    return ""
ff = lambda *a: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)
S, seed, tot, foto_n, aw = [], int(D.strftime("%m%d")) * 10, 0, 0, ""
for i, x in enumerate(K["d"]):
    im = foto(x["en"], 720, 1280, f"t/f{i}.jpg", seed + i); foto_n += im is not None; bharo(im or PALAT(), 1080, 1920).save(f"t/b{i}.png", compress_level=1)
    o = parda(W, H); likho(o, x["line"], H - 170, 62, "#ffe34d" if i == 0 else "#ffffff"); o.save(f"t/o{i}.png", compress_level=1)
    aw = awaaz(x["bol"], f"t/a{i}.wav") or aw; n = 4.0
    if os.path.exists(f"t/a{i}.wav"): q = wave.open(f"t/a{i}.wav"); n = max(4.0, q.getnframes() / q.getframerate() + .7)
    else: ff("-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-t", str(n), f"t/a{i}.wav")
    fr = round(n * 25); z = f"1+0.10*on/{fr}" if i % 2 == 0 else f"1.10-0.10*on/{fr}"
    ff("-i", f"t/b{i}.png", "-i", f"t/o{i}.png", "-i", f"t/a{i}.wav", "-filter_complex", f"[0]zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s={W}x{H}:fps=25[v];[v][1]overlay,format=yuv420p[o];[2]adelay=250:all=1,apad,aresample=44100[a]", "-map", "[o]", "-map", "[a]", "-t", f"{fr/25:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-ac", "2", f"t/s{i}.mp4"); S.append(f"file 's{i}.mp4'"); tot += fr / 25
open("t/l.txt", "w").write("\n".join(S)); ff("-f", "concat", "-safe", "0", "-i", "t/l.txt", "-c", "copy", "t/j.mp4")
# हल्का संगीत, अपना बनाया
R = 44100; m = np.zeros(int((tot + 1) * R)); N = [261.6, 329.6, 392, 523.3, 392, 329.6, 293.7, 349.2, 440, 587.3, 440, 349.2]; e = np.arange(int(1.2 * R)) / R
for k in range(int(tot * 2)):
    a = int(k * .5 * R); q = np.sin(2 * np.pi * N[k % 12] * e) * np.exp(-4 * e) + .3 * np.sin(4 * np.pi * N[k % 12] * e) * np.exp(-6 * e); b = min(len(m), a + len(q)); m[a:b] += q[:b - a]
q = wave.open("t/m.wav", "wb"); q.setnchannels(1); q.setsampwidth(2); q.setframerate(R); q.writeframes((m / max(1, abs(m).max()) * 3300).astype("<i2").tobytes()); q.close()
ff("-i", "t/j.mp4", "-i", "t/m.wav", "-filter_complex", "[0:a]loudnorm=I=-15:TP=-1.5[v];[v][1:a]amix=inputs=2:duration=first:normalize=0,aresample=44100[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "out/video.mp4")
p = K["p"]; im = bharo(foto(p.get("en", v), 768, 960, "t/p.jpg", seed + 9) or pichhli, 1080, 1350).convert("RGBA"); im.alpha_composite(parda(1080, 1350, .5)); n = likho(im, p.get("chhoti", ""), 1350 - 70, 46, "#ffffff", 2); likho(im, p["line"], 1350 - 95 - n, 96, "#ffe34d"); im.convert("RGB").save("out/poster.jpg", quality=92)
json.dump({"naam": K["naam"], "caption": K.get("caption", ""), "tags": K.get("tags", ""), "vishay": v}, open("out/baat.json", "w"), ensure_ascii=False)
print("BANA", round(tot), "sec", "foto", foto_n, "awaaz", aw or "nahi", os.path.getsize("out/video.mp4") // 1024, "KB")
