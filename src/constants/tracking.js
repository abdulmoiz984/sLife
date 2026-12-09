/**
 * AppsFlyer install / attribution keys. AppsFlyer stays off while a value is
 * empty or starts with `REPLACE_WITH_`. See docs/analytics-tracking.md.
 */
export const TRACKING = {
  // AppsFlyer dashboard → App settings → Dev key (same key for iOS and Android).
  APPSFLYER_DEV_KEY: 'daRmLapVqDJyqv27stG3RV',
  // Numeric Apple ID from App Store Connect (digits only, without the "id" prefix).
  APPSFLYER_APPLE_APP_ID: '6827700470',
};

export const isConfigured = value =>
  typeof value === 'string' && value.length > 0 && !value.startsWith('REPLACE_WITH_');
