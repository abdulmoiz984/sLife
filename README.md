# S-Life — mobile app

S-Life is a members-only professional networking app: verified professionals
build a profile, get curated matches, discover members by industry and role,
send connection requests, and message their connections. Membership is sold as
a subscription managed by the S-Life backend.

Platforms: iOS (`ios/`) and Android (`android/`). Built with React Native.

## Project layout

| Path | What lives there |
|------|------------------|
| `App.js`, `index.js` | App root, providers, push-notification bootstrap |
| `src/navigation` | Root stack, auth flow, bottom tabs |
| `src/screens` | Auth, onboarding, profile setup, Home, Discover, Network, Messages, Notifications, Profile, Settings, Subscription |
| `src/components`, `src/atomComponents` | Shared UI (brand mark, buttons, fields, S-Life design components) |
| `src/api` | Axios client, endpoint map, per-module services |
| `src/query`, `src/hooks`, `src/helpers` | React Query wrappers, subscription / chat / notification helpers |
| `src/constants` | Storage keys, Pusher client config, brand links, profile labels |
| `src/globalStyle/Theme.js` | Design tokens: colours, radii, spacing, type roles, shadows, gradients, font families |
| `src/components/slife` | Design primitives (Surface, Badge, IconButton, SegmentedControl, ListRow, EmptyState, SectionHeader, BottomSheet) and S-Life components |
| `src/navigation/FloatingTabBar.js` | Floating pill tab bar; `useTabBarInset()` gives tab screens their bottom padding |
| `*.md`, `docs/` | Backend integration notes and release documentation |

## Environments

`src/api/endpoints.js` selects the API base URL from `__DEV__`:

- Debug builds use the staging backend.
- Release builds use the production backend.

Firebase config files, bundle identifiers and signing are per environment. Before
a store build, confirm the production bundle identifier, the production
`GoogleService-Info.plist` and the release signing team in Xcode.

## Running locally

```sh
npm install
npm start
```

iOS (first run, and after native dependency changes):

```sh
bundle install
cd ios && bundle exec pod install && cd ..
npm run ios
```

Android:

```sh
npm run android:fresh
```

## Checks

```sh
npm run lint
npm test
```

## Store release notes

- iOS App Review history and the remediation checklist for the Guideline 4.3(a)
  rejection live in `docs/app-store-4.3a-remediation.md`. Read it before every
  App Store submission.
- Subscription, chat and push integration contracts are documented in the
  `mobile-*.md` files at the repository root.
