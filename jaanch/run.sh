#!/bin/bash
P=app.netlify.github_netlify_deploy_0cc412.twa; mkdir -p out; S(){ adb exec-out screencap -p > out/$1.png; }; s(){ adb shell "$@"; }
adb root; sleep 4; adb wait-for-device; s svc power stayon true; s input keyevent WAKEUP; s wm dismiss-keyguard; s settings put global hide_error_dialogs 1; for i in $(seq 1 40); do s ping -c1 -W2 10.0.2.2 >/dev/null 2>&1 && break; sleep 3; done; sleep 25; echo "DIP पुरानी: $(adb install -r apk/dm-old.apk 2>&1 | tail -1)"; echo "DIP उसी पर नई: $(adb install -r apk/dm-new.apk 2>&1 | tail -1)"; s dumpsys package $P | grep versionName; s dumpsys webviewupdate | grep -i "current webview"
(cd jaanch/page && exec python3 -m http.server 8011 >/dev/null 2>&1 </dev/null) & (cd jaanch/page && exec python3 -m http.server 8012 >/dev/null 2>&1 </dev/null) & sleep 2
go(){ s "am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d dipmasterai://rikard/$1 $P" >/dev/null; }
echo "== पहली बार: लिंक पूछे"; go chalu; sleep 6; S 1-link; s input keyevent BACK; sleep 1; s input keyevent BACK; s am force-stop $P
U=$(s stat -c %u /data/data/$P | tr -d '\r'); pg(){ s am force-stop $P; sleep 1; printf '<?xml version="1.0" encoding="utf-8" standalone="yes" ?>\n<map><string name="page">%s</string></map>\n' "$1" > /tmp/r.xml; s mkdir -p /data/data/$P/shared_prefs; adb push /tmp/r.xml /data/data/$P/shared_prefs/rikard.xml >/dev/null; s chown -R $U:$U /data/data/$P/shared_prefs; s restorecon -R /data/data/$P/shared_prefs; }
F=/data/data/$P/files/rikard; tap_(){ s uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; XY=$(python3 -c "
import re,sys
t=open('/tmp/u.xml',encoding='utf-8').read()
for m in re.finditer(r'<node[^>]*>',t):
    q=m.group()
    if 'text=\"%s\"'%sys.argv[1] in q or 'content-desc=\"%s\"'%sys.argv[1] in q:
        x=list(map(int,re.search(r'bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',q).groups()));print((x[0]+x[2])//2,(x[1]+x[3])//2);break" "$1"); echo "छुआ $1 → $XY"; [ -n "$XY" ] && s input tap $XY; }
echo "== पहले लॉगिन, फिर B/S खुद ढूँढे"; pg http://10.0.2.2:8011/login.html; go chalu; sleep 9; S 10-login; tap_ Login; s input tap 150 590; sleep 5; S 11-mila; sleep 9; S 12-chala; s logcat -b crash -d | tail -25; s logcat -d | grep -iE "render gaya|lowmemory|lmkd.*Kill|am_kill|has died|FATAL" | tail -6; s "cat $F/*.jsonl" | tail -3 | cut -c1-160
echo "== साइट की सूची"; tap_ "पेज बदलो"; sleep 3; S 13-suchi; s input keyevent BACK; sleep 1
echo "== पासवर्ड पेज"; pg http://10.0.2.2:8011/pass.html; go chalu; sleep 9; S 7-pass; echo "पासवर्ड पेज से लिखा: $(s "cat $F/*.jsonl" | grep -c "gupt\|98765")"
s logcat -d | grep -E "FATAL|AndroidRuntime|DipRik" | tail -15


echo "== 30% Partner"; Q=com.dip.partner; echo "पुरानी: $(adb install -r apk/pt-old.apk 2>&1 | tail -1)"; echo "उसी पर नई: $(adb install -r apk/pt-new.apk 2>&1 | tail -1)"; s dumpsys package $Q | grep versionName
s pm grant $Q android.permission.POST_NOTIFICATIONS; s pm grant $Q android.permission.RECORD_AUDIO; s logcat -c; s monkey -p $Q -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 45; S 20-partner
W=$(s wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); echo "स्क्रीन $W"
s "uiautomator dump /sdcard/u.xml" ; adb pull /sdcard/u.xml /tmp/u.xml; cp /tmp/u.xml out/u1.xml; grep -oE '(text|content-desc)="[^"]{2,40}"' /tmp/u.xml | head -40
s input tap 985 1680; sleep 4; S 21-page
s input tap 985 1590; sleep 3; S 22-page
s "uiautomator dump /sdcard/u.xml"; adb pull /sdcard/u.xml /tmp/u.xml; cp /tmp/u.xml out/u2.xml
XY=$(python3 -c "
import re
for q in re.findall(r'<node[^>]*>',open('/tmp/u.xml',encoding='utf-8').read()):
    if 'पूरा पेज समझाओ' in q:
        x=list(map(int,re.findall(r'\d+',re.search(r'bounds=\"([^\"]+)\"',q).group(1))));print((x[0]+x[2])//2,(x[1]+x[3])//2);break"); echo "हरा बटन: $XY"; [ -n "$XY" ] && s input tap $XY; sleep 6; S 23-samjha; sleep 30; S 24-samjha
echo "चल रहा: $(s pidof $Q)"; s logcat -b crash -d | grep -A8 "$Q" | head -20; s logcat -d | grep -iE "chromium.*(Uncaught|Error)" | head -10
exit 0
