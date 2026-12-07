import UIKit
import React
import React_RCTAppDelegate

/// Window-scene delegate (UIScene lifecycle, required by the iOS 27 SDK).
///
/// Owns the app's single window and attaches the React Native root view to it.
/// The `RCTReactNativeFactory` itself is created in `AppDelegate`, so Firebase
/// and push registration keep their original launch order.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else { return }
    guard
      let appDelegate = UIApplication.shared.delegate as? AppDelegate,
      let factory = appDelegate.reactNativeFactory
    else {
      assertionFailure("AppDelegate must create the React Native factory before the scene connects")
      return
    }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // Mirror it on the app delegate for native modules that still read
    // `UIApplication.shared.delegate.window`.
    appDelegate.window = window

    // With the scene lifecycle a cold-start URL (e.g. slife://stripe-redirect)
    // arrives in the connection options instead of the app launch options.
    // Put it back so `Linking.getInitialURL()` keeps working.
    var launchOptions = appDelegate.launchOptions ?? [:]
    if launchOptions[.url] == nil, let url = connectionOptions.urlContexts.first?.url {
      launchOptions[.url] = url
    }

    factory.startReactNative(
      withModuleName: "sLife",
      in: window,
      launchOptions: launchOptions
    )
  }

  // MARK: - Deep links (slife:// scheme, Stripe PaymentSheet return URL)

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    for context in URLContexts {
      var options: [UIApplication.OpenURLOptionsKey: Any] = [
        .openInPlace: context.options.openInPlace,
      ]
      if let sourceApplication = context.options.sourceApplication {
        options[.sourceApplication] = sourceApplication
      }
      if let annotation = context.options.annotation {
        options[.annotation] = annotation
      }
      RCTLinkingManager.application(UIApplication.shared, open: context.url, options: options)
    }
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    RCTLinkingManager.application(UIApplication.shared, continue: userActivity) { _ in }
  }
}
