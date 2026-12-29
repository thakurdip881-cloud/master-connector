package com.dip.abhyas;
import android.app.Activity; import android.content.Intent; import android.net.Uri; import android.os.Bundle; import android.speech.tts.TextToSpeech; import android.webkit.*;
/** 29-12: ऐप का खाली ढाँचा. 30% Partner इसी में मालिक का पेज, नाम और लोगो रखकर फ़ोन पर ही APK बनाता है (apkbanao.js) */
public class Main extends Activity { WebView w; TextToSpeech t; ValueCallback<Uri[]> f;
  public class P { @JavascriptInterface public void say(String s) { if (t != null) t.speak(s, TextToSpeech.QUEUE_FLUSH, null, "a"); } }
  @Override protected void onCreate(Bundle b) { super.onCreate(b);
    t = new TextToSpeech(this, new TextToSpeech.OnInitListener() { public void onInit(int s) { try { t.setLanguage(new java.util.Locale("hi", "IN")); } catch (Exception e) { } } });
    w = new WebView(this); WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(true); s.setMediaPlaybackRequiresUserGesture(false);
    w.setWebViewClient(new WebViewClient() { @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); if ("file".equals(u.getScheme()) || !r.isForMainFrame()) return false; try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { } return true; } });
    w.setWebChromeClient(new WebChromeClient() { @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) { if (f != null) f.onReceiveValue(null); f = c; try { startActivityForResult(p.createIntent(), 7); } catch (Exception e) { f = null; return false; } return true; } });
    w.addJavascriptInterface(new P(), "P30"); setContentView(w); if (b != null) w.restoreState(b); else w.loadUrl("file:///android_asset/index.html"); }
  @Override protected void onActivityResult(int q, int r, Intent d) { if (q == 7 && f != null) { f.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); f = null; } }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); w.saveState(o); }
  @Override public void onBackPressed() { if (w.canGoBack()) w.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { if (t != null) t.shutdown(); w.destroy(); super.onDestroy(); } }
