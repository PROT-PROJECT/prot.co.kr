package kr.co.prot.app;

import android.content.pm.ApplicationInfo;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import java.util.Collections;

public final class LocalApiRewrite {

    private static final String SCRIPT =
        "(function () {" +
        "  var rewrite = function (url) {" +
        "    return typeof url === 'string' ? url.replace(/^http:\\/\\/localhost(?=\\/|$)/, 'http://10.0.2.2') : url;" +
        "  };" +
        "  var originalOpen = XMLHttpRequest.prototype.open;" +
        "  XMLHttpRequest.prototype.open = function (method, url) {" +
        "    var args = Array.prototype.slice.call(arguments);" +
        "    args[1] = rewrite(url);" +
        "    return originalOpen.apply(this, args);" +
        "  };" +
        "  var originalFetch = window.fetch;" +
        "  window.fetch = function (input, init) {" +
        "    return originalFetch.call(this, typeof input === 'string' ? rewrite(input) : input, init);" +
        "  };" +
        "})();";

    private LocalApiRewrite() {}

    public static void applyInDebugBuild(BridgeActivity activity) {
        boolean isDebuggable = (activity.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (!isDebuggable || !WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) return;

        Bridge bridge = activity.getBridge();
        if (bridge == null) return;

        WebViewCompat.addDocumentStartJavaScript(bridge.getWebView(), SCRIPT, Collections.singleton("*"));
    }
}
