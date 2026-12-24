package com.masterconnector.app;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** 🔄 24-12 (मालिक: "जिसके पास ऐप है वह खोले तो पहले अपडेट का ऑप्शन आए"): एक बटन से नया संस्करण ऐप के अंदर ही उतरे और लगे.
 *  फ़ाइल सिर्फ़ हमारे अपने GitHub पते से. Android अपनी तरफ़ से एक बार "Update" पूछता है, वह बिना पूछे नहीं हो सकता (पहली बार).
 *  चाबी वही है, इसलिए लॉगिन और रिकॉर्ड वैसे ही रहते हैं. */
public class Upd extends BroadcastReceiver {
    static final String OK = "https://github.com/thakurdip881-cloud/master-connector/releases/";
    interface Say { void say(String st, int pct, String msg); }
    static volatile Say cb; static volatile boolean busy;

    static int ver(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (Exception e) { return 0; } }

    static void start(final Context c, final String url, final Say s) {
        cb = s; if (url == null || !url.startsWith(OK)) { s.say("galat", 0, "पता सही नहीं"); return; } if (busy) return; busy = true;
        new Thread(() -> {
            File f = new File(c.getCacheDir(), "naya.apk");
            try {
                HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection(); h.setConnectTimeout(20000); h.setReadTimeout(60000); h.setInstanceFollowRedirects(true);
                if (h.getResponseCode() != 200) throw new Exception("फ़ाइल नहीं मिली (" + h.getResponseCode() + ")");
                int all = h.getContentLength(), got = 0, last = -1;
                try (InputStream in = h.getInputStream(); FileOutputStream o = new FileOutputStream(f)) { byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); got += n; int p = all > 0 ? (int) (got * 100L / all) : 0; if (p != last) { last = p; s.say("dl", p, ""); } } }
                if (f.length() < 20000 || (all > 0 && f.length() != all)) throw new Exception("फ़ाइल अधूरी उतरी");
                PackageInstaller pi = c.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(c.getPackageName()); p.setSize(f.length());
                if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                int sid = pi.createSession(p);
                try (PackageInstaller.Session q = pi.openSession(sid)) {
                    try (OutputStream o = q.openWrite("base.apk", 0, f.length()); FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); q.fsync(o); }
                    int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    q.commit(PendingIntent.getBroadcast(c, sid, new Intent(c, Upd.class).setPackage(c.getPackageName()), fl).getIntentSender());
                }
                s.say("lag", 100, "");
            } catch (Throwable e) { s.say("galat", 0, String.valueOf(e.getMessage())); }
            finally { busy = false; f.delete(); }
        }).start();
    }

    @Override public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -999); Say s = cb;
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            try { Intent k = Build.VERSION.SDK_INT >= 33 ? i.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT); if (k != null) { c.startActivity(k.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); if (s != null) s.say("puchh", 100, ""); } }
            catch (Exception e) { if (s != null) s.say("galat", 0, "अपडेट की स्क्रीन नहीं खुली"); }
            return;
        }
        if (st != PackageInstaller.STATUS_SUCCESS && s != null) s.say(st == PackageInstaller.STATUS_FAILURE_ABORTED ? "ruka" : "galat", 0, String.valueOf(i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)));
    }
}
