package com.dip.diptour;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import java.util.Locale;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** DIP Tour & Travels — ग्राहक ऐप। वेबसाइट से चलता है, इसलिए साइट अपडेट होते ही ऐप भी अपने-आप अपडेट। */
public class MainActivity extends Activity {
    private static final String APP_URL = "https://thakurdip881-cloud.github.io/master-connector/tour/";
    private static final int REQ_FILE = 9, REQ_CAM = 11;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private Uri camUri;
    private TextToSpeech tts; private boolean ttsReady = false;
    private PermissionRequest pendingPerm;
    private static final int REQ_MEDIA = 13;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        // 🔊 AI से सुनें — फ़ोन की अपनी आवाज़ (Hindi), इंटरनेट डेटा नहीं
        tts = new TextToSpeech(this, st -> { if (st == TextToSpeech.SUCCESS) { int r = tts.setLanguage(new Locale("hi", "IN")); ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED; if (!ttsReady) { tts.setLanguage(Locale.getDefault()); ttsReady = true; } tts.setSpeechRate(0.95f); achhiAwaz(tts); } });
        web.addJavascriptInterface(new Bridge(), "TourNative");
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(APP_URL)) return false;
                // WhatsApp, Telegram, YouTube, कॉल वगैरह — फ़ोन के अपने ऐप में खुलें
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // 🎥 फ़ॉर्म वीडियो के लिए कैमरा + माइक
            @Override
            public void onPermissionRequest(PermissionRequest req) {
                runOnUiThread(() -> {
                    if (Build.VERSION.SDK_INT < 23 || (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED && checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)) { req.grant(req.getResources()); }
                    else { pendingPerm = req; requestPermissions(new String[]{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO}, REQ_MEDIA); }
                });
            }
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb; camUri = null;
                Intent pick;
                try { pick = p.createIntent(); } catch (Exception e) { pick = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*"); }
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                Intent go = Intent.createChooser(pick, "फ़ोटो चुनें");
                if (hasCamera()) {
                    try {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, "diptour_" + System.currentTimeMillis() + ".jpg");
                        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        camUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, camUri);
                        cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                        go.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
                    } catch (Exception e) { camUri = null; }
                } else if (Build.VERSION.SDK_INT >= 23) {
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAM);
                }
                try { startActivityForResult(go, REQ_FILE); }
                catch (Exception e) { fileCb.onReceiveValue(null); fileCb = null; return false; }
                return true;
            }
        });
        String r = refOf(getIntent());
        if (b != null) web.restoreState(b); else web.loadUrl(r.isEmpty() ? APP_URL : APP_URL + "?ref=" + r);
    }

    /** 🔗 सारथी के लिंक वाले पेज से "ऐप में खोलो" दबाने पर उसी सारथी की ID साथ आती है (dipmitra://tour?ref=ID) */
    private static String refOf(Intent i) {
        try { Uri u = i == null ? null : i.getData(); if (u == null || !"dipmitra".equals(u.getScheme())) return ""; String r = u.getQueryParameter("ref"); return r == null ? "" : r.replaceAll("[^A-Za-z0-9]", "").substring(0, Math.min(40, r.replaceAll("[^A-Za-z0-9]", "").length())); } catch (Exception e) { return ""; }
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); String r = refOf(i); if (!r.isEmpty()) web.loadUrl(APP_URL + "?ref=" + r); }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        if (req == REQ_MEDIA && pendingPerm != null) {
            boolean ok = res.length > 0; for (int r : res) if (r != PackageManager.PERMISSION_GRANTED) ok = false;
            if (ok) pendingPerm.grant(pendingPerm.getResources()); else pendingPerm.deny();
            pendingPerm = null;
        }
    }

    class Bridge {
        /** 🔄 नया संस्करण: कौन सा लगा है, और बटन से लगाना. हाल: window.onUpd(हाल, %, बात) */
        @JavascriptInterface public int appVer() { return Upd.ver(MainActivity.this); }
        @JavascriptInterface public void update(String url) { Upd.start(MainActivity.this, url, (st, pct, msg) -> runOnUiThread(() -> { try { web.evaluateJavascript("window.onUpd&&onUpd(" + org.json.JSONObject.quote(st) + "," + pct + "," + org.json.JSONObject.quote(msg) + ")", null); } catch (Exception e) { } })); }
        @JavascriptInterface public boolean speak(String t) { if (tts == null || !ttsReady) return false; tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "g"); return true; }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
        @JavascriptInterface public boolean speaking() { return tts != null && tts.isSpeaking(); }
    }

    @Override
    protected void onDestroy() { if (tts != null) { tts.stop(); tts.shutdown(); } super.onDestroy(); }

    private boolean hasCamera() {
        return Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_FILE || fileCb == null) return;
        Uri[] out = null;
        if (res == RESULT_OK) {
            if (data != null && data.getData() != null) out = new Uri[]{data.getData()};
            else if (data != null && data.getClipData() != null && data.getClipData().getItemCount() > 0) out = new Uri[]{data.getClipData().getItemAt(0).getUri()};
            else if (camUri != null) out = new Uri[]{camUri};
        }
        if (camUri != null && (out == null || !camUri.equals(out[0]))) { try { getContentResolver().delete(camUri, null, null); } catch (Exception ignored) { } }
        fileCb.onReceiveValue(out); fileCb = null; camUri = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    // 🔊 29-12 मालिक: पतली/चुटकी वाली आवाज़ नहीं — फ़ोन की सबसे अच्छी हिंदी आवाज़ (पुरुष पहले), भारी सुर
    static void achhiAwaz(TextToSpeech t) {
        try {
            android.speech.tts.Voice best = null; int bs = -1;
            for (android.speech.tts.Voice v : t.getVoices()) {
                if (v.getLocale() == null || !"hi".equals(v.getLocale().getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains("notInstalled")) continue;
                String n = v.getName().toLowerCase(Locale.ROOT); int s = 0;
                if (!v.isNetworkConnectionRequired()) s += 4;          // डेटा नहीं खाता
                if (n.contains("-hid") || n.contains("-hie") || n.contains("male") && !n.contains("female")) s += 8; // पुरुष आवाज़
                s += Math.max(0, v.getQuality() / 100);
                if (s > bs) { bs = s; best = v; }
            }
            if (best != null) t.setVoice(best);
        } catch (Exception e) { }
        t.setPitch(0.88f); t.setSpeechRate(0.93f);
    }
}
