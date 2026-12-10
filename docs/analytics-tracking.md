# Install & event tracking (AppsFlyer)

S-Life sends install, launch and engagement events to **AppsFlyer**
(`react-native-appsflyer` 7, New Architecture only). There is no Meta / Facebook
SDK in the app: Meta ad results come through AppsFlyer's Meta ads partner
integration (see the end of this doc).

## Status (Dec 9, 2026)

| | Android | iOS |
|---|---|---|
| AppsFlyer app created | ✅ `com.sh.app.slifeconnect` | ✅ Apple ID `id6827700470` |
| Dev key + app id in code | ✅ | ✅ (same dev key, account-wide) |
| Install / launch recorded | ✅ | ✅ (real iPhone) |
| Advertising ID sent | ✅ GAID | ✅ IDFA after ATT Allow |
| Ad attribution test (devtest link) | ✅ Non-organic, id matching | ⚠️ install reached AppsFlyer; repeat once on TestFlight / App Store |
| Customer user ID | ✅ set on login | ✅ |
| Registration / profile events | ✅ test signup on emulator: `af_complete_registration` and `profile_completed` accepted by AppsFlyer (200 OK), customer user id set | ⏳ same code; not yet run on iOS |
| AppsFlyer → Meta ads integration | ⏳ dashboard setup, needs the Meta App ID | |

AppsFlyer test devices registered: *Medium Phone Emulator* (Android, Advertising ID) and an iPhone 13 Pro Max (iOS, IDFA).

## Events

| Event | When | AppsFlyer event | Where |
|---|---|---|---|
| App install | First launch | install (automatic) | `AppsFlyer.start()` in `src/helpers/analytics.js` |
| App launch | Every launch / foreground | session (automatic) | same |
| User registration | `POST /register` succeeds | `af_complete_registration` (`af_registration_method=email`) | `onRegisterSuccess` in `src/query/partials/responseManager.js` |
| Profile completion | Last step of the profile wizard submitted for verification (once per user per device) | `profile_completed` | `VerifyScreen.js` → `afterStepSuccess` |
| Event registration / RSVP | **Not wired: the app has no events feature yet** | `event_rsvp` (`event_id`, `event_name`) | call `trackEventRsvp()` from `src/helpers/analytics.js` |

When someone is logged in, the S-Life user id is set as the AppsFlyer
Customer User ID. Events fired before AppsFlyer has started are queued and sent
once it is running.

## Keys

| Key | Where to get it | Where it goes |
|---|---|---|
| AppsFlyer Dev Key | AppsFlyer → App settings → Dev key | `src/constants/tracking.js` ✅ set |
| Apple App ID (digits only) | App Store Connect → App Information → Apple ID | `src/constants/tracking.js` ✅ set |

AppsFlyer stays off if either value is empty or starts with `REPLACE_WITH_`.

## iOS App Tracking Transparency

On first launch the app asks for notification permission, then shows the ATT
prompt (`NSUserTrackingUsageDescription` in `Info.plist`), then starts
AppsFlyer. `Info.plist` also sets `NSAdvertisingAttributionReportEndpoint` to
AppsFlyer so SKAdNetwork postbacks reach AppsFlyer.

The app's own `PrivacyInfo.xcprivacy` keeps `NSPrivacyTracking = false`: the
tracking is done by AppsFlyer, whose bundled privacy manifest already declares
`NSPrivacyTracking = true` with its tracking domains. Setting it to `true` in
the app's manifest without `NSPrivacyTrackingDomains` makes App Store Connect
reject the upload as "Invalid Binary" (ITMS-91064, invalid tracking
information).

Android starts AppsFlyer immediately (no ATT) and sends the Google Advertising
ID (`play-services-ads-identifier`).

**Before the next store submission:** App Store Connect → App Privacy must
declare tracking (Device ID, User ID, Product Interaction used for third-party
advertising), or the build will be rejected. On Google Play, update the Data
safety form (Advertising ID, app interactions) and the Advertising ID
declaration.

SKAdNetwork "error 10" in the simulator log is expected: SKAdNetwork only works
for App Store / TestFlight installs.

## Testing

1. Register the test device in AppsFlyer (Advertising ID on Android, IDFA on
   iOS).
2. Uninstall the app, open
   `https://app.appsflyer.com/<app id>?pid=devtest&c=test1&advertising_id=<device ad id>`,
   reinstall and launch. Use `c=test2`, `test3`… for repeat runs. The install
   should show as media source `devtest`, Non-organic (the dashboard can take up
   to 30 min). Until S-Life is live on the App Store the iOS link shows "app
   unavailable"; that is expected.
3. Sign up a new account and finish the profile wizard, then check AppsFlyer →
   Activity / Events for `af_complete_registration` and `profile_completed`.
4. In debug builds the SDK logs to Xcode / Logcat with the `AppsFlyer` tag.
5. Check both iOS and Android.

## Connecting AppsFlyer to Meta (marketing / dashboard side)

No app code is needed. In AppsFlyer → Collaborate → Partner integrations →
**Meta ads** → Activate, enter the Meta App ID (Meta for Developers → the S-Life
app) and, for Android, the Install Referrer Decryption Key (Meta App Dashboard →
App settings → Basic → Android). Then map `af_complete_registration`,
`profile_completed` and `event_rsvp` to Meta events. Do this for both the iOS
and the Android app in AppsFlyer.
