# App Store Guideline 4.3(a) — S-Life remediation plan

Status: code changes applied on 2026-11-17, not yet submitted.
Scope rule for this work: bundle identifier, app name and app icon stay as they
are; business logic, API contracts, Stripe, Pusher and push integrations are
untouched.

---

## 1. What Apple rejected and why it matters here

Apple's message (Guideline 4.3(a) — Design — Spam) says the binary, metadata
and/or concept look like other apps, either from other developers or from the
same account, "with only minor differences". The factors Apple lists are:

- same source code or assets as other apps already on the store;
- multiple similar apps built from a repackaged template;
- little or no unique capability;
- purchased templates with problematic code;
- several similar apps across multiple accounts.

The note about **Extended Review** ("significant safety, security, or quality
concerns") means the reviewer saw more than one problem. Section 4 lists the
other guideline risks found in this codebase, because the next submission will
be read with extra scrutiny.

The audit found three groups of causes:

1. **Template and clone signals inside the binary** — fixed in this change.
2. **Account and listing level signals** — must be fixed in App Store Connect
   and in how the app is submitted. Code cannot fix these.
3. **Concept signals** — the listing and onboarding describe a "professional
   networking + dating" app, which is a crowded, well-established concept, while
   the app's actual differentiators (verified-first membership, curated access,
   real-world experiences) are barely visible. This needs product decisions.

---

## 2. Findings fixed in this change

| # | Finding | Why it reads as "template / clone" | Fix applied |
|---|---------|------------------------------------|-------------|
| 1 | iOS launch screen was the React Native template: the text "sLife" and "Powered by React Native" on a white screen. | It is the first screen every reviewer sees and is identical to thousands of scaffolded apps. | Replaced `ios/sLife/LaunchScreen.storyboard` with a branded dark launch screen using the S-Life mark (new `Images.xcassets/LaunchLogo.imageset`). |
| 2 | Four fictional member profiles (Marcus Chen, Elena Vasquez, Richard Albright, Amelia Hart) with `example.com` links and four stock portrait photos were bundled in the app. | Placeholder people and stock photos are the signature of a purchased template. | Deleted the mock profiles and the `person-*.jpg`, `hero-skyline.jpg`, `paywall-bg.jpg` and legacy `Logo.png` files. `mockData.js` became `profileLabels.js` holding only the availability labels the real UI uses. |
| 3 | `ProfileDetailsScreen` rendered one of those mock profiles. It was registered in the navigator but nothing navigated to it. | Dead screen built on fake data. | Removed the screen and its route. Real member profiles continue to use `ProfileScreen`. |
| 4 | Two paywall screens shipped: `SubscriptionScreen.js` (1,145 lines, unused) and `SubscriptionScreenFixed.js` (the live one). | Duplicate, dead code inflates the bundle and looks copy-pasted. | Deleted the dead file; renamed the live one to `SubscriptionScreen.js`. |
| 5 | `registerData.js` contained interest tags for an insurance product (Underwriting, Claims, Reinsurance, Cyber Risk). It was unused. | Leftover from a different app built on the same base. | Deleted. |
| 6 | Source comments referenced other apps from the same shop ("ClayMaster pattern", "ZoomGo"). | Evidence that the codebase is a reused base. Comments are stripped from the release bundle, but they should not be in this repository. | Rewritten as neutral comments. |
| 7 | The repository README was the untouched React Native template README and `@react-native/new-app-screen` (the template's demo screen package) was still a dependency. | Template leftovers. | README rewritten for S-Life; package removed from `package.json` and the lockfile. |
| 8 | `LoginScreen` contained hard-coded test credentials for debug builds. | Credentials in source, and reviewers sometimes inspect bundles. | Removed. |
| 9 | Brand name was spelled five ways: `sLife`, `S-Life`, `S-life`, `SLife`, and the Xcode display name `sltLife` (which overrides Info.plist and is what the Home Screen showed). | Inconsistent naming looks careless and does not match the Play Store listing. | In-app copy unified to **S-Life**; Apple Pay merchant name, push channel, default package name and profile fallback updated; Xcode display name set to `sLife` to match Info.plist, Android and the Play listing. |
| 10 | `Info.plist` declared an empty `NSLocationWhenInUseUsageDescription` (no location feature exists) and background modes `audio` and `fetch` that nothing uses. | Empty purpose strings and unused background modes are known rejection triggers (2.5.4, 5.1.1). | Removed the location key and the two unused modes; kept `remote-notification`. Added `ITSAppUsesNonExemptEncryption = false` (the app only uses HTTPS). Rewrote the camera and photo purpose strings in the brand voice. |
| 11 | "Terms" and "Privacy Policy" on the sign-up screen were not links. There was no About/Legal section anywhere in the app. | Apps with account creation must link a working privacy policy in-app (5.1.1). A brand with no legal or contact surface looks like a template. | Added `src/constants/brand.js` with the official theslife.com links. Sign-up Terms/Privacy now open them. Settings gained an "About S-Life" section (Website, Terms of Use, Privacy Policy, Contact) and the footer shows the brand tagline. |
| 12 | Splash tagline ("Where Influence Connects") differed from the brand tagline on theslife.com. | App and website should tell one story. | Splash now shows "Connect Beyond Business" from `brand.js`. Change it there if the product owner prefers the old line. |
| 13 | Six loose `iTunesArtwork*` PNGs (including "… 2.png" duplicates) sat in the asset catalog root, outside any image set. | Sloppy catalog, duplicate assets. | Removed. The AppIcon set is untouched. |

Nothing in the list changes an API call, a Redux slice, React Query keys,
Stripe, Pusher, Firebase or notification handling.

---

## 3. Findings that must be fixed outside the code

These are the most likely real drivers of a 4.3(a) verdict for a React Native
app, because the native binary of every RN app looks alike. Apple compares the
JavaScript bundle, the assets, the listing text and screenshots, and the
developer account.

### 3.1 Submit from the client's own Apple Developer account

The Xcode project was moved in October from team `F685S338YJ` to team
`7R96TJN443`. If the account that submitted S-Life also hosts other client apps
built on the same base (same component library, query layer, screen structure),
Apple's similarity check will keep firing no matter how the UI looks.

Recommendation: publish S-Life from an Apple Developer Program membership owned
by the S-Life company (the privacy policy names S-Life, 3730 Kirby Dr Ste 1200,
Houston, TX). If the app record must stay, use App Store Connect "Transfer App"
after approval; if it is still rejected, create the record under the client
account.

### 3.2 Make the App Store Connect listing unique and on-brand

- Name stays as submitted. Add a subtitle that is specific, for example
  "Verified professional circle".
- Description: write it for S-Life, not for "a professional networking app".
  Lead with the brand positioning from theslife.com ("Most platforms sell
  matches. S-Life sells access."), verified-first membership, curated matches,
  private messaging for members, and the S-Life experiences (private events,
  networking dinners, executive gatherings).
- Keywords: avoid stuffing generic terms such as "dating", "networking app",
  "LinkedIn". Use brand and feature terms.
- Screenshots: capture this app with a fully set up account (profile complete,
  verified badge, real matches, conversations). Do not reuse screenshot frames
  or captions from other apps produced by the agency.
- Promotional text and "What's New": mention the branded experience, not
  "bug fixes".

### 3.3 Fix the public URLs before resubmitting

| Listing field | Use | Do not use |
|---------------|-----|------------|
| Privacy Policy URL | `https://www.theslife.com/your-privacy-policy` (the real policy) | `https://www.theslife.com/privacy` — that page currently says "This demo implementation … Replace this placeholder policy with counsel-approved production language before launch." A reviewer who opens it will treat the whole app as a demo. Remove or fix that page. |
| Support URL | `https://www.theslife.com/contact` | A page on `demoappprojects.com`. |
| Marketing URL | `https://www.theslife.com` | — |
| Terms (EULA) | `https://www.theslife.com/company-terms` | — |

### 3.4 Build the reviewed binary correctly

- Archive a **Release** build. Only Release points at `app.theslife.com`;
  Debug points at `pro-fixer.demoappprojects.com`, a demo host under another
  product's name.
- The checked-in Xcode project is currently in the development configuration
  (bundle id `com.sh.app.slifeconnect.dev`, dev `GoogleService-Info.plist` in
  `ios/`). Switch back to the production bundle identifier and the production
  `ios/sLife/GoogleService-Info.plist` for the store archive. The bundle id
  itself was not changed by this work.
- Bump `CURRENT_PROJECT_VERSION` so the build number is new.

### 3.5 Give the reviewer context

In App Review Information:

- Provide a demo account whose profile is complete, verified and subscribed,
  so every tab shows real content. Empty states read as "template".
- Notes: "S-Life is the official app of S-Life (theslife.com), a members-only
  professional community based in Houston, TX. Members apply, are verified by
  the S-Life team, then receive curated matches, can discover members by
  industry and role, send connection requests and message their connections."

Reply to the rejection in Resolution Center (draft in section 6) and, if the
team believes the match is a false positive after these changes, use the
Appeal option and name the specific unique features.

---

## 4. Other review risks found during the audit

These were not cited this time, but the "Extended Review" note means they will
be checked next time.

### 4.1 Stripe paywall for in-app features (Guideline 3.1.1) and a remote review switch (Guideline 2.3.1) — high risk

The membership is sold with Stripe PaymentSheet inside the app and unlocks
digital features inside the app (messaging, advanced filters, full profiles).
Apple requires In-App Purchase for that. The code also contains a remote flag,
`subscription_enabled` from `GET /config`, whose comments say it hides all
purchase UI "for App Store review builds". Showing reviewers a different app
than users get is the fastest route to account-level action, and it matches the
"safety, security, or quality" wording in the rejection.

Recommendation (separate project, not done here): implement the iOS membership
as an auto-renewable subscription through StoreKit and remove the review-time
toggle. Stripe can remain for the web product. Until then, do not rely on the
flag to pass review.

### 4.2 Dating positioning (Guideline 4.3(b))

Onboarding slides and the website describe "network or date people on their
level", but the app has no dating-specific feature. Apple lists dating among
the saturated categories it rejects by default. Decision for the product owner:
either position the app as verified professional networking with experiences
(and soften the dating copy in onboarding and the listing), or build real
dating functionality. Onboarding copy was **not** changed in this work.

### 4.3 Test suite

`npm test` fails before and after this change with a Jest transform error from
`react-native-gesture-handler` (ESM not transformed). It is a tooling issue,
unrelated to the review, and was left alone.

### 4.4 Building with Xcode 27 (iOS 27 SDK) — the app does not launch

When built on this Mac with Xcode 27, the app is terminated at launch with
`SIGTRAP` in `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`.
The iOS 27 SDK requires apps to adopt the UIScene lifecycle, and
`ios/sLife/AppDelegate.swift` still creates its own `UIWindow` in
`didFinishLaunchingWithOptions`. The crash report is in
`~/Library/Logs/DiagnosticReports/sLife-2026-11-17-233852.ips`.

This predates the remediation work (no native code was changed) and does not
affect archives built with an older Xcode. It is now fixed on this branch:
`ios/sLife/SceneDelegate.swift` owns the window and attaches the React Native
root view, `AppDelegate.swift` keeps Firebase and push registration, and
`Info.plist` carries a `UIApplicationSceneManifest` with a single scene
configuration. The app launches on the iOS 27 simulator with Xcode 27.

Xcode 27 also refused to build the Pods project because several third-party
pods (RNPermissions, RNSVG, react-native-image-picker, AsyncStorage, nanopb,
PromisesObjC, GoogleUtilities, GoogleDataTransport) declare deployment targets
between iOS 9.0 and 13.0. `ios/Podfile` now raises every pod target to the app
minimum in `post_install`; run `pod install` (with `LANG=en_US.UTF-8` set if
CocoaPods crashes on `unicode_normalize`) after pulling the branch.

---

## 5. Unique functionality worth adding (product decisions)

A 4.3(a) response is strongest when the reply can point at features a template
cannot have. Candidates that fit the existing backend and brand:

1. **Experiences tab** — S-Life's core differentiator on the website is private
   events, networking dinners and executive gatherings, and the membership
   packages already promise "Event & webinar access". An Experiences list with
   RSVP would be the single most distinctive feature. Needs backend endpoints.
2. **Verification journey** — the app already requires document verification;
   show the status timeline (submitted, under review, verified) and what a
   Verified or Elite badge means. Mostly UI over existing profile data.
3. **"Why this match"** — match cards already receive `score` and `same_role`;
   show the shared industry, goals and role next to the score.
4. **Member intro video** — the old mock data assumed one; if the backend
   supports it, it is a real differentiator for a verified network.

---

## 6. Draft Resolution Center reply

> Thank you for the review. S-Life is the official app of S-Life
> (theslife.com), a members-only professional community based in Houston, TX.
> It is not a template or a repackaged app; it is built for S-Life's own
> backend and membership process.
>
> In this build we have:
> - replaced the generic launch screen with S-Life branding and removed all
>   placeholder content and unused screens;
> - unified the brand name and linked the real Terms, Privacy Policy and
>   Contact pages in-app;
> - updated the listing description, subtitle, keywords and screenshots to
>   describe S-Life specifically.
>
> What makes S-Life distinct: every member applies and is verified by the
> S-Life team before gaining access; members receive curated matches based on
> industry, role and networking goals; the directory supports advanced
> professional filters; and members can message only within their verified
> network. [Add: S-Life Experiences — private events and dinners — once the
> feature ships.]
>
> A demo account with a complete, verified profile is provided in App Review
> Information. We would be grateful for a re-review.

---

## 7. Pre-submission checklist

- [ ] Xcode project switched to the production bundle id, production
      `GoogleService-Info.plist`, release signing team.
- [ ] Release archive (points at `app.theslife.com`), new build number.
- [ ] Launch the archived build once: launch screen shows the S-Life mark on a
      dark background, no "Powered by React Native".
- [ ] App Store Connect: subtitle, description, keywords, screenshots and
      preview rewritten for S-Life; privacy URL is `/your-privacy-policy`;
      support URL is `/contact`.
- [ ] `theslife.com/privacy` placeholder page fixed or removed.
- [ ] Demo reviewer account is complete, verified and subscribed.
- [ ] Resolution Center reply posted with the list of changes.
- [ ] Decision taken on 4.1 (StoreKit) and 4.2 (dating copy).
- [ ] Submission made from the S-Life company developer account.

---

## 8. Files changed in this work

- `ios/sLife/LaunchScreen.storyboard`, `ios/sLife/Images.xcassets/LaunchLogo.imageset/*`,
  `ios/sLife/Images.xcassets/Contents.json` — branded launch screen.
- `ios/sLife/Images.xcassets/iTunesArtwork*.png` — removed loose duplicates.
- `ios/sLife/Info.plist` — purpose strings, background modes, encryption flag.
- `ios/sLife.xcodeproj/project.pbxproj` — display name `sltLife` → `sLife`.
- `src/constants/brand.js` (new), `src/constants/index.js` — brand links.
- `src/screens/Settings/SettingsScreen.js`, `src/screens/Auth/SignupScreen.js`,
  `src/screens/SplashScreen.js` — About section, working legal links, tagline.
- `src/screens/Auth/LoginScreen.js` — dev credentials removed.
- `src/screens/Subscription/SubscriptionScreen.js` — renamed from the "Fixed"
  file; dead duplicate deleted.
- `src/screens/Profile/ProfileDetailsScreen.js`, `src/constants/registerData.js`,
  `src/constants/mockData.js` (→ `profileLabels.js`), unused images — removed.
- `src/screens/index.js`, `src/navigation/StackNavigator.js`,
  `src/components/slife/FullProfileView.js`, `src/assets/images/index.js` —
  imports updated.
- Brand copy: `OnboardingScreen.js`, `ProfileScreen.js`, `notificationHelper.js`,
  `pushService.js`, `subscriptionHelpers.js`.
- Comment clean-up: `validations/index.js`, `validations/customValidations.js`,
  `utils/index.js`, `utils/storage.js`, `query/partials/responseManager.js`,
  `screens/Auth/VerifyScreen.js`, `components/slife/EducationsEditor.js`,
  `components/slife/ProfilePhotoSheet.js`, `helpers/pickMedia.js`.
- `README.md`, `package.json`, `package-lock.json`.

---

## 10. UI revamp (branch `ui-revamp`, 2026-11-19)

The owner asked for the UI itself to be revamped so the app is visibly its own
product. Branch `ui-revamp` (cut from `app-store-4.3a-remediation`) carries a
"premium dark members' club" redesign of every screen with **no change to
logic, API calls, navigation routes, bundle id, app name or icon**:

- Design tokens in `src/globalStyle/Theme.js`: layered surfaces, hairline
  borders, gold tier accent, `TYPE` roles, `SPACE`/`LAYOUT`, `SHADOW`,
  Source Serif 4 correctly mapped for display headlines.
- Shared primitives in `src/components/slife/`: `Surface`, `IconButton`,
  `Badge`, `SegmentedControl`, `ListRow`, `EmptyState`, `SectionHeader`,
  `Divider`, `BottomSheet`; restyled `Button` (sizes), `TextField`, `Chip`,
  `Avatar`, `TopBar`, `PremiumGate`; wizard chrome in `src/components/wizard/`.
- Floating pill tab bar (`src/navigation/FloatingTabBar.js`) that respects
  the bottom safe area and keeps the PRO / unread badges.
- All 22 screens restyled. The only behaviour addition is that tapping the
  scrim behind the Filters sheet closes it (same `goBack` as its Close button).
- Checks: ESLint 0 errors, release bundle builds, Debug simulator build
  succeeds, logic-preservation greps (route names, query keys, protected
  folders) unchanged versus the remediation branch.

For the resubmission, point the App Store Connect screenshots at this build.

## 9. Verification performed (2026-11-17)

| Check | Result |
|-------|--------|
| `ibtool` compile of the new `LaunchScreen.storyboard` | No errors, warnings or notices. |
| `actool` compile of `Images.xcassets` | `LaunchLogo` and `AppIcon` present in the compiled `Assets.car`. |
| `plutil -lint ios/sLife/Info.plist` | OK. Built app reports display name `sLife`, background modes `remote-notification` only, `ITSAppUsesNonExemptEncryption = false`. |
| ESLint on the whole project | No errors or warnings. |
| Release JavaScript bundle (`react-native bundle --dev false`) | Builds; every import resolves. Bundled images are only `SLifeLogo.png` and the four onboarding photos. No "Marcus Chen", `example.com`, "Powered by React Native", `mailinator`, `sltLife` or "ClayMaster" strings remain in the bundle. |
| `xcodebuild` Debug build for the iOS Simulator | Succeeded. Note: on Xcode 27 the Pods project needs `IPHONEOS_DEPLOYMENT_TARGET=15.1` passed on the command line (pre-existing, unrelated to this change). |
| Simulator install and launch | App installs; the Home Screen label reads `sLife` (it read `sltLife` before). After the UIScene change (4.4) was merged, the app launches on the iOS 27 simulator and the launch screen was captured: #0A0A0A background, the S-Life mark centred, red accent line at the bottom, no "Powered by React Native". Note for anyone repeating this: build with normal simulator signing. An unsigned build (`CODE_SIGNING_ALLOWED=NO`) makes SplashBoard reject the storyboard ("Security error -67056 … bad launch image") and show a black screen instead. |
| `npm test` | Fails before and after (see 4.3). |
