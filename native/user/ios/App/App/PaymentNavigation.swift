import UIKit
import WebKit
import Capacitor

@objc(PaymentNavigationPlugin)
public class PaymentNavigationPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PaymentNavigationPlugin"
    public let jsName = "PaymentNavigation"
    public let pluginMethods: [CAPPluginMethod] = []

    private static let paymentHostSuffixes = ["tosspayments.com"]

    private static let pageSchemes: Set<String> = ["about", "data", "blob", "javascript"]

    private(set) var isPaying = false

    override public func shouldOverrideLoad(_ navigationAction: WKNavigationAction) -> NSNumber? {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            return nil
        }

        if scheme != "http" && scheme != "https" {
            if !isPaying || Self.pageSchemes.contains(scheme) {
                return nil
            }

            UIApplication.shared.open(url, options: [:], completionHandler: nil)
            return true
        }

        if navigationAction.targetFrame?.isMainFrame == true {
            if isAppURL(url) {
                return nil
            }
            if isPaymentURL(url) {
                isPaying = true
            }
        }

        return isPaying ? false : nil
    }

    func syncPaymentState(with pageURL: URL?) {
        guard let pageURL else {
            return
        }

        if isAppURL(pageURL) {
            isPaying = false
        } else if isPaymentURL(pageURL) {
            isPaying = true
        }
    }

    private func isAppURL(_ url: URL) -> Bool {
        guard let appURL = bridge?.config.serverURL, let appHost = appURL.host else {
            return false
        }

        return url.host?.lowercased() == appHost.lowercased() && url.scheme?.lowercased() == appURL.scheme?.lowercased()
    }

    private func isPaymentURL(_ url: URL) -> Bool {
        guard let host = url.host?.lowercased() else {
            return false
        }

        return Self.paymentHostSuffixes.contains { suffix in host == suffix || host.hasSuffix("." + suffix) }
    }
}

final class PaymentNavigationDelegate: NSObject, WKNavigationDelegate {
    private let capacitorDelegate: WebViewDelegationHandler
    private weak var paymentPlugin: PaymentNavigationPlugin?

    init(capacitorDelegate: WebViewDelegationHandler, paymentPlugin: PaymentNavigationPlugin) {
        self.capacitorDelegate = capacitorDelegate
        self.paymentPlugin = paymentPlugin
        super.init()
    }

    override func responds(to aSelector: Selector!) -> Bool {
        return super.responds(to: aSelector) || capacitorDelegate.responds(to: aSelector)
    }

    override func forwardingTarget(for aSelector: Selector!) -> Any? {
        if capacitorDelegate.responds(to: aSelector) {
            return capacitorDelegate
        }

        return super.forwardingTarget(for: aSelector)
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        (capacitorDelegate as WKNavigationDelegate).webView?(webView, didCommit: navigation)
        paymentPlugin?.syncPaymentState(with: webView.url)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if paymentPlugin?.isPaying == true {
            paymentPlugin?.syncPaymentState(with: webView.backForwardList.currentItem?.url)
            return
        }

        capacitorDelegate.webView(webView, didFailProvisionalNavigation: navigation, withError: error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if paymentPlugin?.isPaying == true {
            return
        }

        capacitorDelegate.webView(webView, didFail: navigation, withError: error)
    }
}
