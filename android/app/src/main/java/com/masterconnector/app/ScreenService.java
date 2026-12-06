package com.masterconnector.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.util.Base64;
import android.util.DisplayMetrics;
import android.view.WindowManager;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.ByteBuffer;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * 🖥️ वर्कर के फ़ोन की स्क्रीन फ़ोटो (ड्यूटी पर, एक बार "Allow" के बाद).
 * 🛑 बॉस 6-12: सिर्फ़ मालिक माँगें (screenReq) और वर्कर "✅ स्क्रीन दिखाएँ" दबाए तब — हर 2 सेकंड साफ़ फ़ोटो (720px तक).
 * मालिक न देख रहे हों तो 2 मिनट में सेवा खुद बंद — पीछे कुछ नहीं चलता. Firebase: screens/{uid} {uid, img, at, src:"phone"}.
 */
public class ScreenService extends Service {
    private static final String API_KEY = "AIzaSyApw_GttyXeEmHFvKlJjoQFI11KuL4ahxI";
    private static final String PROJECT = "master-connector-f2a0d";
    private static final String CH = "screen_run";
    static volatile boolean running = false, now = false;

    private MediaProjection mp;
    private VirtualDisplay vd;
    private ImageReader ir;
    private HandlerThread ht;
    private Handler h;
    private String uid = "", refresh = "", idToken = "";
    private long tokenExp = 0, lastShot = 0, reqUntil = 0, reqSeen = 0, lastReqCheck = 0, startedAt = System.currentTimeMillis();
    private int w, hgt;

    public static void start(Context c, int resultCode, Intent data, String uid, String rt) {
        Intent i = new Intent(c, ScreenService.class).putExtra("code", resultCode).putExtra("data", data).putExtra("uid", uid).putExtra("rt", rt);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }

    public static void stop(Context c) { c.stopService(new Intent(c, ScreenService.class)); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        if (in == null) { stopSelf(); return START_NOT_STICKY; }
        // Android 14: projection लेने से पहले foreground (mediaProjection) ज़रूरी
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CH, "स्क्रीन जाँच", NotificationManager.IMPORTANCE_LOW));
        Notification n = (Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this))
                .setSmallIcon(android.R.drawable.ic_menu_camera).setContentTitle("स्क्रीन जाँच चालू")
                .setContentText("ड्यूटी के दौरान मालिक स्क्रीन देख सकते हैं").setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(3, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION); else startForeground(3, n);
        try {
            uid = in.getStringExtra("uid"); refresh = in.getStringExtra("rt");
            Intent data = in.getParcelableExtra("data");
            int code = in.getIntExtra("code", 0);
            MediaProjectionManager pm = (MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);
            mp = pm.getMediaProjection(code, data);
            if (mp == null || uid == null || uid.isEmpty()) { stopSelf(); return START_NOT_STICKY; }
            ht = new HandlerThread("scr"); ht.start(); h = new Handler(ht.getLooper());
            mp.registerCallback(new MediaProjection.Callback() { @Override public void onStop() { stopSelf(); } }, h);
            DisplayMetrics dm = new DisplayMetrics();
            ((WindowManager) getSystemService(WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(dm);
            w = Math.min(720, Math.max(360, dm.widthPixels)); hgt = Math.max(1, Math.round(dm.heightPixels * (float) w / Math.max(1, dm.widthPixels)));   // 👁️ बॉस 6-12: साफ़ (720px तक)
            ir = ImageReader.newInstance(w, hgt, PixelFormat.RGBA_8888, 2);
            vd = mp.createVirtualDisplay("mc-screen", w, hgt, Math.max(80, dm.densityDpi * w / Math.max(1, dm.widthPixels)),
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, ir.getSurface(), null, h);
            running = true;
            h.postDelayed(tick, 3000);
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }

    private final Runnable tick = new Runnable() {
        @Override public void run() {
            long now = System.currentTimeMillis();
            try {
                if (now - lastReqCheck > (reqUntil > now ? 15000 : 5000)) { lastReqCheck = now; checkReq(); }
                boolean live = reqUntil > now;
                // 🛑 बॉस 6-12: पीछे से कुछ नहीं — मालिक देख नहीं रहे तो 2 मिनट बाद सेवा खुद बंद
                if (!live && now - startedAt > 120_000L) { stopSelf(); return; }
                // मालिक देख रहे हों: हर 2 सेकंड साफ़ फ़ोटो
                long gap = 2000L;
                if (live && (ScreenService.now || lastShot == 0 || now - lastShot >= gap)) { ScreenService.now = false; if (shot()) lastShot = now; }
            } catch (Exception e) { }
            if (h != null && running) h.postDelayed(this, ScreenService.now ? 300 : 1000);
        }
    };

    private String token() throws Exception {
        if (!idToken.isEmpty() && System.currentTimeMillis() < tokenExp) return idToken;
        HttpURLConnection c = (HttpURLConnection) new URL("https://securetoken.googleapis.com/v1/token?key=" + API_KEY).openConnection();
        c.setRequestMethod("POST"); c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded"); c.setDoOutput(true);
        try (OutputStream o = c.getOutputStream()) { o.write(("grant_type=refresh_token&refresh_token=" + URLEncoder.encode(refresh, "UTF-8")).getBytes("UTF-8")); }
        if (c.getResponseCode() != 200) { c.disconnect(); throw new Exception("token"); }
        JSONObject j = new JSONObject(read(c.getInputStream())); c.disconnect();
        idToken = j.getString("id_token");
        tokenExp = System.currentTimeMillis() + (Long.parseLong(j.optString("expires_in", "3600")) - 300) * 1000L;
        String rt = j.optString("refresh_token", ""); if (!rt.isEmpty()) refresh = rt;
        return idToken;
    }

    /** मालिक ने स्क्रीन माँगी? screenReq/{uid}.until */
    private void checkReq() {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL("https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/screenReq/" + URLEncoder.encode(uid, "UTF-8")).openConnection();
            c.setRequestProperty("Authorization", "Bearer " + token());
            if (c.getResponseCode() == 200) {
                JSONObject f = new JSONObject(read(c.getInputStream())).optJSONObject("fields");
                String u = f == null ? "" : f.optJSONObject("until") == null ? "" : f.getJSONObject("until").optString("timestampValue", "");
                long until = parse(u);
                if (until > System.currentTimeMillis() && until != reqUntil) { reqSeen = System.currentTimeMillis(); lastShot = 0; }
                reqUntil = until;
            }
            c.disconnect();
        } catch (Exception e) { }
    }

    private boolean shot() throws Exception {
        Image img = ir.acquireLatestImage();
        if (img == null) return false;
        Bitmap bmp;
        try {
            Image.Plane p = img.getPlanes()[0]; ByteBuffer buf = p.getBuffer();
            int ps = p.getPixelStride(), rs = p.getRowStride(), pad = rs - ps * w;
            Bitmap full = Bitmap.createBitmap(w + pad / ps, hgt, Bitmap.Config.ARGB_8888);
            full.copyPixelsFromBuffer(buf);
            bmp = Bitmap.createBitmap(full, 0, 0, w, hgt); if (bmp != full) full.recycle();
        } finally { img.close(); }
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.JPEG, 62, o);
        if (o.size() > 270000) { o.reset(); bmp.compress(Bitmap.CompressFormat.JPEG, 40, o); }   // बड़ी हो तो थोड़ी हल्की
        bmp.recycle();
        String data = "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
        if (data.length() >= 390000) return false;
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC"));
        JSONObject fields = new JSONObject()
                .put("uid", new JSONObject().put("stringValue", uid))
                .put("img", new JSONObject().put("stringValue", data))
                .put("src", new JSONObject().put("stringValue", "phone"))
                .put("at", new JSONObject().put("timestampValue", f.format(new Date())));
        String url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/screens/" + URLEncoder.encode(uid, "UTF-8")
                + "?updateMask.fieldPaths=uid&updateMask.fieldPaths=img&updateMask.fieldPaths=src&updateMask.fieldPaths=at";
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setRequestMethod("POST"); c.setRequestProperty("X-HTTP-Method-Override", "PATCH");
        c.setRequestProperty("Authorization", "Bearer " + token()); c.setRequestProperty("Content-Type", "application/json"); c.setDoOutput(true);
        try (OutputStream os = c.getOutputStream()) { os.write(new JSONObject().put("fields", fields).toString().getBytes("UTF-8")); }
        int code = c.getResponseCode(); c.disconnect();
        if (code == 401) idToken = "";
        return code == 200;
    }

    private static long parse(String s) {
        if (s == null || s.isEmpty()) return 0;
        try { SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC")); return f.parse(s.substring(0, 19)).getTime(); } catch (Exception e) { return 0; }
    }

    private static String read(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[4096]; int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        return b.toString("UTF-8");
    }

    @Override
    public void onDestroy() {
        running = false;
        try { if (vd != null) vd.release(); } catch (Exception e) { }
        try { if (ir != null) ir.close(); } catch (Exception e) { }
        try { if (mp != null) mp.stop(); } catch (Exception e) { }
        try { if (ht != null) ht.quitSafely(); } catch (Exception e) { }
        h = null;
        super.onDestroy();
    }
}
