#!/bin/bash
P=app.netlify.github_netlify_deploy_0cc412.twa; mkdir -p out; S(){ adb exec-out screencap -p > out/$1.png; }; s(){ adb shell "$@"; }
adb root; sleep 4; adb wait-for-device; s svc power stayon true; s input keyevent WAKEUP; s wm dismiss-keyguard; s settings put global hide_error_dialogs 1; for i in $(seq 1 40); do s ping -c1 -W2 10.0.2.2 >/dev/null 2>&1 && break; sleep 3; done; sleep 25; echo "DIP पुरानी: $(adb install -r apk/dm-old.apk 2>&1 | tail -1)"; echo "DIP उसी पर नई: $(adb install -r apk/dm-new.apk 2>&1 | tail -1)"; s dumpsys package $P | grep versionName; s dumpsys webviewupdate | grep -i "current webview"
(cd jaanch/page && exec python3 -m http.server 8011 >/dev/null 2>&1 </dev/null) & (cd jaanch/page && exec python3 -m http.server 8012 >/dev/null 2>&1 </dev/null) & sleep 2
go(){ s "am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d dipmasterai://rikard/$1 $P" >/dev/null; }
echo "== 30% Partner"; Q=com.dip.partner; echo "पुरानी: $(adb install -r apk/pt-old.apk 2>&1 | tail -1)"; echo "उसी पर नई: $(adb install -r apk/pt-new.apk 2>&1 | tail -1)"; s dumpsys package $Q | grep versionName
s pm grant $Q android.permission.POST_NOTIFICATIONS; s pm grant $Q android.permission.RECORD_AUDIO; s logcat -c; s monkey -p $Q -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 45; S 20-partner
W=$(s wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); echo "स्क्रीन $W"
s "uiautomator dump /sdcard/u.xml" ; adb pull /sdcard/u.xml /tmp/u.xml; cp /tmp/u.xml out/u1.xml; grep -oE '(text|content-desc)="[^"]{2,40}"' /tmp/u.xml | head -40

puch(){ s input tap 560 2103; sleep 2; s "input text '$2'"; sleep 1; s input keyevent 4; sleep 2; s input tap 996 2109; for i in 1 2 3 4; do sleep 1; S $1-$i; done; sleep 12; S $1-9; s "uiautomator dump /sdcard/u.xml" >/dev/null 2>&1; adb pull /sdcard/u.xml out/$1.xml >/dev/null 2>&1; }
s settings put global hide_error_dialogs 1; s settings put secure show_ime_with_hard_keyboard 0
samne(){ for n in 1 2 3 4; do s dumpsys activity activities | grep -m1 topResumedActivity | grep -q "$Q" && return 0; s "input keyevent 4" ; s am force-stop com.google.android.apps.nexuslauncher; s monkey -p $Q -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 20; done; echo "सामने नहीं आया"; }
naya(){ s am force-stop $Q; s monkey -p $Q -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 35; samne; }
bhejo(){ samne; s input tap 560 2103; sleep 2; s "input text '$1'"; sleep 5; s dumpsys input_method | grep -q "mInputShown=true" && { s input keyevent 4; sleep 2; }; s input tap 996 2109; }
U(){ python3 jaanch/ui.py "$@"; }
samne; S b0; U tap "मेरा AI साथी"; sleep 6; S b1; U text 900; U type "team login kholo"; S b2; s input keyevent 66; sleep 6; S b3; U text 700
naya; U tap "AI ने सीखा"; sleep 5; S c1; U type "app ka logo banana"; s "dumpsys input_method" | grep -q "mInputShown=true" && { s input keyevent 4; sleep 2; }; U tap "यह सीखो"; sleep 30; S c2; U text 1500
echo "चल रहा: $(s pidof $Q)"; s logcat -b crash -d | grep -A6 "$Q" | head; s logcat -d | grep -iE "chromium.*(Uncaught|Error)" | tail -8 | cut -c1-300; exit 0
