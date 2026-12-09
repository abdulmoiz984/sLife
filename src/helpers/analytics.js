/**
 * Install / engagement tracking with AppsFlyer.
 *
 * - App install + app launch are recorded automatically by start() below
 *   (first start = install, every foreground = session).
 * - In-app events go through the track* helpers.
 *
 * AppsFlyer is started from JS by startAnalytics(), after the iOS App Tracking
 * Transparency prompt, as AppsFlyer SDK 7 requires.
 */
import { Platform } from 'react-native';
import AppsFlyer from 'react-native-appsflyer';
import { PERMISSIONS, RESULTS, request } from 'react-native-permissions';
//----
import { storage } from '../api/api';
import { TRACKING, isConfigured } from '../constants/tracking';

const TAG = 'analytics ~';

export const EVENTS = {
  REGISTRATION: 'af_complete_registration',
  PROFILE_COMPLETED: 'profile_completed',
  EVENT_RSVP: 'event_rsvp',
};

const PROFILE_COMPLETED_KEY = '@analytics_profile_completed_';

// Resolves once AppsFlyer has started (true) or will never start (false), so
// events fired before start() are sent afterwards instead of being dropped.
let resolveAppsFlyerReady;
const appsFlyerReady = new Promise(resolve => {
  resolveAppsFlyerReady = resolve;
});
let started = false;

const appsFlyerConfigured = () =>
  isConfigured(TRACKING.APPSFLYER_DEV_KEY) &&
  (Platform.OS !== 'ios' || isConfigured(TRACKING.APPSFLYER_APPLE_APP_ID));

/**
 * iOS App Tracking Transparency prompt. Only shows the first time; later calls
 * return the stored answer. No-op on Android.
 */
export async function requestTrackingPermission() {
  if (Platform.OS !== 'ios') return true;
  try {
    const status = await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
    return status === RESULTS.GRANTED;
  } catch (err) {
    console.log(TAG, 'ATT request failed:', err);
    return false;
  }
}

/**
 * Call once at app start, after any other launch-time permission prompt has
 * been answered (iOS won't show two system prompts at once).
 */
export async function startAnalytics() {
  if (started) return;
  started = true;

  await requestTrackingPermission();

  if (!appsFlyerConfigured()) {
    console.log(TAG, 'AppsFlyer keys not set; AppsFlyer is off.');
    resolveAppsFlyerReady(false);
    return;
  }

  try {
    // Per AppsFlyer SDK 7: init, register listeners synchronously, and call
    // start() only from the session-ready callback.
    const initDone = AppsFlyer.init({
      devKey: TRACKING.APPSFLYER_DEV_KEY,
      appId: Platform.OS === 'ios' ? TRACKING.APPSFLYER_APPLE_APP_ID : null,
    });
    AppsFlyer.enableDebug({ enabled: __DEV__ }).catch(() => {});
    AppsFlyer.registerSessionReadyListener(() => {
      AppsFlyer.start()
        .then(() => resolveAppsFlyerReady(true))
        .catch(err => {
          console.log(TAG, 'AppsFlyer start failed:', err);
          resolveAppsFlyerReady(false);
        });
    }).catch(err => console.log(TAG, 'AppsFlyer listener failed:', err));
    await initDone;
  } catch (err) {
    console.log(TAG, 'AppsFlyer init failed:', err);
    resolveAppsFlyerReady(false);
  }
}

/** Ties events to the S-Life user id in AppsFlyer (Customer User ID). */
export function setAnalyticsUser(userId) {
  if (userId == null) return;
  const id = String(userId);
  appsFlyerReady.then(ready => {
    if (!ready) return;
    AppsFlyer.setCustomerUserId({ customerId: id }).catch(err =>
      console.log(TAG, 'AppsFlyer setCustomerUserId failed:', err),
    );
  });
}

function track(eventName, eventValues = {}) {
  appsFlyerReady.then(ready => {
    if (!ready) return;
    AppsFlyer.logEvent({ eventName, eventValues }).catch(err =>
      console.log(TAG, `AppsFlyer ${eventName} failed:`, err),
    );
  });
}

/** New account created (POST /register succeeded). */
export function trackRegistration(method = 'email') {
  track(EVENTS.REGISTRATION, { af_registration_method: method });
}

/** Profile wizard submitted for verification. Sent once per user per device. */
export function trackProfileCompleted(userId) {
  const key = PROFILE_COMPLETED_KEY + (userId ?? 'unknown');
  try {
    if (storage.getBoolean(key)) return;
    storage.set(key, true);
  } catch (_) {
    // storage failure shouldn't block tracking
  }
  track(EVENTS.PROFILE_COMPLETED);
}

/**
 * Event registration / RSVP. Not called anywhere yet: S-Life has no events
 * feature. Call it from the RSVP success handler once that ships.
 */
export function trackEventRsvp({ eventId, eventName } = {}) {
  track(EVENTS.EVENT_RSVP, {
    ...(eventId != null && { event_id: String(eventId) }),
    ...(eventName && { event_name: eventName }),
  });
}
