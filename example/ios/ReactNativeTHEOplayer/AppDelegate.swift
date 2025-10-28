import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

#if !os(tvOS)
import GoogleCast
#endif

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    #if !os(tvOS)
      let receiverAppID = "CC1AD845" // default V3 receiver
      let criteria = GCKDiscoveryCriteria(applicationID: receiverAppID)
      let options = GCKCastOptions(discoveryCriteria: criteria)
      options.startDiscoveryAfterFirstTapOnCastButton = false
      options.suspendSessionsWhenBackgrounded = false
      GCKCastContext.setSharedInstanceWith(options)
      // Enable Google Cast SDK logging to diagnose receiver load failures.
      GCKLogger.sharedInstance().delegate = self
    #endif

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "ReactNativeTHEOplayer",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }
}

#if !os(tvOS)
extension AppDelegate: GCKLoggerDelegate {
  func logMessage(_ message: String, at level: GCKLoggerLevel, fromFunction function: String, location: String) {
    print("[GoogleCast] \(location): \(function) [\(level)] - \(message)")
  }
}
#endif

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
