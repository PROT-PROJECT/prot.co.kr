package kr.co.prot.user;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.net.URISyntaxException;

public class PaymentWebViewClient extends BridgeWebViewClient {
    private static final String[] PAYMENT_HOST_SUFFIXES = {"tosspayments.com"};

    private final Bridge bridge;

    private boolean isPaying = false;

    public PaymentWebViewClient(Bridge bridge) {
        super(bridge);
        this.bridge = bridge;
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();

        if ("intent".equalsIgnoreCase(url.getScheme())) {
            openIntentScheme(url);
            return true;
        }

        if (!isWebUrl(url)) {
            return super.shouldOverrideUrlLoading(view, request);
        }

        if (request.isForMainFrame()) {
            if (isAppUrl(url)) {
                isPaying = false;
                return super.shouldOverrideUrlLoading(view, request);
            }
            if (isPaymentUrl(url)) {
                isPaying = true;
            }
        }

        if (isPaying) {
            return false;
        }

        return super.shouldOverrideUrlLoading(view, request);
    }

    @Override
    public void onPageStarted(WebView view, String url, Bitmap favicon) {
        super.onPageStarted(view, url, favicon);

        if (url == null) {
            return;
        }

        Uri pageUrl = Uri.parse(url);
        if (isAppUrl(pageUrl)) {
            isPaying = false;
        } else if (isPaymentUrl(pageUrl)) {
            isPaying = true;
        }
    }

    @Override
    public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
        if (isPaying && request.isForMainFrame()) {
            return;
        }

        super.onReceivedError(view, request, error);
    }

    @Override
    public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
        if (isPaying && request.isForMainFrame()) {
            return;
        }

        super.onReceivedHttpError(view, request, errorResponse);
    }

    private static final int ALLOWED_INTENT_FLAGS =
        Intent.FLAG_EXCLUDE_STOPPED_PACKAGES |
        Intent.FLAG_ACTIVITY_CLEAR_TOP |
        Intent.FLAG_ACTIVITY_SINGLE_TOP |
        Intent.FLAG_ACTIVITY_MATCH_EXTERNAL |
        Intent.FLAG_ACTIVITY_NEW_TASK |
        Intent.FLAG_ACTIVITY_MULTIPLE_TASK |
        Intent.FLAG_ACTIVITY_NEW_DOCUMENT |
        Intent.FLAG_ACTIVITY_RETAIN_IN_RECENTS;

    private void openIntentScheme(Uri url) {
        Intent intent;
        try {
            intent = Intent.parseUri(url.toString(), Intent.URI_INTENT_SCHEME);
        } catch (URISyntaxException e) {
            return;
        }

        intent.setFlags(intent.getFlags() & ALLOWED_INTENT_FLAGS);
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        intent.setComponent(null);
        intent.setSelector(null);

        try {
            bridge.getActivity().startActivity(intent);
        } catch (ActivityNotFoundException e) {
            String packageName = intent.getPackage();
            if (packageName != null && !packageName.isEmpty()) {
                openPlayStore(packageName);
            }
        }
    }

    private void openPlayStore(String packageName) {
        try {
            bridge.getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + packageName)));
        } catch (ActivityNotFoundException e) {
        }
    }

    private boolean isWebUrl(Uri url) {
        return "http".equalsIgnoreCase(url.getScheme()) || "https".equalsIgnoreCase(url.getScheme());
    }

    private boolean isAppUrl(Uri url) {
        Uri appUrl = Uri.parse(bridge.getAppUrl());
        return appUrl.getHost() != null && appUrl.getHost().equals(url.getHost()) && appUrl.getScheme() != null && appUrl.getScheme().equals(url.getScheme());
    }

    private boolean isPaymentUrl(Uri url) {
        String host = url.getHost();
        if (host == null) {
            return false;
        }

        for (String suffix : PAYMENT_HOST_SUFFIXES) {
            if (host.equals(suffix) || host.endsWith("." + suffix)) {
                return true;
            }
        }

        return false;
    }
}
