package jp.joqmy.tomp;

import android.app.Activity;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.net.Uri;
import java.io.*;
import java.util.Collections;

public final class Game extends Activity {
    private WebView view;
    private static final String START = "https://game.invalid/index.html";

    // Serve packaged content only, with a stable origin for localStorage.
    private final class Local extends WebViewClient {
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
            return true;
        }
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getPath();
            if ("https".equals(url.getScheme()) && "game.invalid".equals(url.getAuthority())
                    && path != null && path.matches("/(index\\.html|relics\\.js|(assets|audio)/[a-zA-Z0-9_./-]+)")
                    && !path.contains("..")) {
                try {
                    String ext = MimeTypeMap.getFileExtensionFromUrl(path);
                    String mime = ext.equals("js") ? "application/javascript" :
                        MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    return new WebResourceResponse(mime, path.endsWith(".js") || path.endsWith(".html") ?
                        "UTF-8" : null, 200, "OK", Collections.singletonMap("Cache-Control","no-store"),
                        getAssets().open(path.substring(1)));
                } catch (IOException ignored) {}
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);
        }
    }
    public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        view = new WebView(this);
        WebSettings prefs = view.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setMediaPlaybackRequiresUserGesture(false);
        view.setWebViewClient(new Local());
        view.setWebChromeClient(new WebChromeClient());
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.addView(view);
        if (Build.VERSION.SDK_INT >= 30) frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
          public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
            android.graphics.Insets p = insets.getInsetsIgnoringVisibility(
                WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.systemGestures());
            v.setPadding(p.left,p.top,p.right,p.bottom);
            return WindowInsets.CONSUMED;
          }
        });
        setContentView(frame);
        view.loadUrl(START);
    }
    protected void onPause() {
        view.evaluateJavascript("window.tompSuspend && window.tompSuspend()",null);
        view.onPause();
        super.onPause();
    }
    protected void onResume() {
        super.onResume();
        view.onResume();
        view.evaluateJavascript("window.tompResume && window.tompResume()",null);
    }
    public void onBackPressed() { moveTaskToBack(true); }
    protected void onDestroy() {
        ((ViewGroup)view.getParent()).removeView(view);
        view.destroy();
        super.onDestroy();
    }
}
