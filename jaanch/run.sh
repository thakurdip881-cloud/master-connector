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
echo "== असली पेज"; pg http://10.0.2.2:8011/index.html; go "chalu?d=DIP-JAANCH22"; sleep 14; S 2-page
for q in Big Small Big; do tap_ $q; sleep 13; done; S 3-saude; echo "--- लिखा"; s "cat $F/*.jsonl" | grep -v '"k":"n"'; 
echo "== रिपोर्ट"; tap_ रिपोर्ट; sleep 5; S 4-report; s input tap 500 500; sleep 3; S 5-din; s input keyevent BACK; sleep 1; s input keyevent BACK; sleep 3; S 6-wapas
echo "== नेट गया, लौटा"; s svc wifi disable; s svc data disable; sleep 2; s am force-stop $P; go "chalu?d=DIP-JAANCH22"; sleep 9; S 9-netband; s svc wifi enable; s svc data enable; sleep 22; S 9-netaaya
echo "== पहले लॉगिन, फिर B/S खुद ढूँढे"; pg http://10.0.2.2:8011/login.html; go chalu; sleep 9; S 10-login; tap_ Login; sleep 4; S 11-mila; sleep 9; S 12-chala; s logcat -b crash -d | tail -25; s logcat -d | grep -iE "render gaya|lowmemory|lmkd.*Kill|am_kill|has died|FATAL" | tail -6; s "cat $F/*.jsonl" | tail -3 | cut -c1-160
echo "== साइट की सूची"; tap_ "पेज बदलो"; sleep 3; S 13-suchi; s input keyevent BACK; sleep 1
echo "== पासवर्ड पेज"; pg http://10.0.2.2:8011/pass.html; go chalu; sleep 9; S 7-pass; echo "पासवर्ड पेज से लिखा: $(s "cat $F/*.jsonl" | grep -c "gupt\|98765")"
s logcat -d | grep -E "FATAL|AndroidRuntime|DipRik" | tail -15

echo "== 30% Partner"; Q=com.dip.partner; echo "पुरानी: $(adb install -r apk/pt-old.apk 2>&1 | tail -1)"; echo "उसी पर नई: $(adb install -r apk/pt-new.apk 2>&1 | tail -1)"; s dumpsys package $Q | grep versionName; s logcat -c; s monkey -p $Q -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 25; S 20-partner; echo "चल रहा: $(s pidof $Q)"; s logcat -b crash -d | grep -A8 "$Q" | head -20
exit 0
