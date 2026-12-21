import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = MainViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

class MainViewController: CAPBridgeViewController {
    private let paymentNavigationPlugin = PaymentNavigationPlugin()
    private var paymentNavigationDelegate: PaymentNavigationDelegate?

    override func capacitorDidLoad() {
        webView?.allowsBackForwardNavigationGestures = true
        bridge?.registerPluginInstance(BackGesturePlugin())
        bridge?.registerPluginInstance(paymentNavigationPlugin)

        if let webView, let capacitorDelegate = webView.navigationDelegate as? WebViewDelegationHandler {
            let delegate = PaymentNavigationDelegate(capacitorDelegate: capacitorDelegate, paymentPlugin: paymentNavigationPlugin)
            webView.navigationDelegate = delegate
            paymentNavigationDelegate = delegate
        }
    }
}

@objc(BackGesturePlugin)
public class BackGesturePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BackGesturePlugin"
    public let jsName = "BackGesture"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setEnabled", returnType: CAPPluginReturnPromise)
    ]

    private var loadingObservation: NSKeyValueObservation?

    override public func load() {
        loadingObservation = webView?.observe(\.isLoading, options: [.new]) { webView, change in
            if change.newValue == true {
                webView.allowsBackForwardNavigationGestures = true
            }
        }
    }

    @objc func setEnabled(_ call: CAPPluginCall) {
        let isEnabled = call.getBool("enabled", true)
        DispatchQueue.main.async {
            self.webView?.allowsBackForwardNavigationGestures = isEnabled
            call.resolve()
        }
    }
}
