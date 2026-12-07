import { Dimensions, Platform, StatusBar } from 'react-native';
import Sizer from '../helpers/Sizer';

/**
 * S-Life design tokens — "premium dark members' club".
 *
 * Colour rules
 *  - Red (`primary`) is the action and brand colour: primary CTAs, the active
 *    tab, focus rings, selected states, unread markers, overlines.
 *  - Gold is reserved for tier and premium meaning: the Elite ring and badge,
 *    the PRO tab badge, the premium eyebrow on the paywall. Never combine red
 *    and gold on one element.
 *  - Blue (`verified`) is used only for the "Verified" tier.
 *  - Components and screens must take every colour, radius and shadow from this
 *    file. No rgba / hex literals elsewhere.
 */

const COLORS = {
  // Surfaces, darkest to lightest
  mainBg: '#0A0A0A',
  background: '#0A0A0A',
  surfaceSunken: '#0E0E0E',
  surface: '#141414',
  surfaceRaised: '#1C1C1C',
  elevated: '#1C1C1C',
  surfaceOverlay: '#242424',
  glass: 'rgba(20, 20, 20, 0.82)',
  card: '#141414',
  cardForeground: '#FFFFFF',

  // Hairlines and borders
  border: '#262626',
  borderStrong: '#333333',
  hairline: 'rgba(255, 255, 255, 0.08)',
  hairlineStrong: 'rgba(255, 255, 255, 0.14)',
  hairlineSoft: 'rgba(255, 255, 255, 0.05)',
  input: '#141414',

  // Text
  foreground: '#FFFFFF',
  body: '#B8B8B8',
  mute: '#7C7C7C',
  textTertiary: '#8C8C8C',
  textDisabled: '#4A4A4A',
  muted: '#141414',
  mutedForeground: '#B8B8B8',
  secondary: '#141414',
  secondaryForeground: '#FFFFFF',

  // Brand red
  primary: '#F10000',
  primary1: '#C40000',
  primaryPressed: '#C40000',
  primaryForeground: '#FFFFFF',
  primaryTint: 'rgba(241, 0, 0, 0.08)',
  primarySoft: 'rgba(241, 0, 0, 0.12)',
  primaryMuted: 'rgba(241, 0, 0, 0.15)',
  primaryBorder: 'rgba(241, 0, 0, 0.45)',
  primaryGlow: 'rgba(241, 0, 0, 0.35)',

  // Gold — tier and premium only
  gold: '#D4AF6A',
  goldSoft: 'rgba(212, 175, 106, 0.14)',
  goldBorder: 'rgba(212, 175, 106, 0.45)',
  goldForeground: '#1A1407',
  accentGold: '#D4AF6A',
  accentGoldForeground: '#1A1407',
  accentGoldMuted: 'rgba(212, 175, 106, 0.3)',

  // Status
  destructive: '#E5484D',
  destructiveSoft: 'rgba(229, 72, 77, 0.12)',
  success: '#3DDC84',
  successSoft: 'rgba(61, 220, 132, 0.12)',
  verified: '#4A9EFF',
  infoSoft: 'rgba(74, 158, 255, 0.12)',
  warning: '#EA580C',
  warningSoft: 'rgba(234, 88, 12, 0.12)',
  actionSky: '#4A9EFF',
  actionEmerald: '#3DDC84',
  actionOrange: '#EA580C',
  rose: '#F43F5E',
  violet: '#7C3AED',

  // Scrims and overlays
  scrim: 'rgba(0, 0, 0, 0.6)',
  scrimSoft: 'rgba(0, 0, 0, 0.4)',
  cardOverlay: 'rgba(10, 10, 10, 0.95)',

  // Legacy greys
  white100: '#FFFFFF',
  black100: '#000000',
  black700: '#0A0A0A',
  grey100: '#262626',
  grey200: '#1C1C1C',
};

const RADIUS = {
  none: 0,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
  // Semantic aliases
  input: 14,
  button: 14,
  card: 18,
  sheet: 24,
  pill: 999,
};

const SPACE = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 48,
};

const LAYOUT = {
  screenX: 20,
  screenXWide: 24,
  cardPad: 16,
  cardPadLg: 20,
  sectionGap: 32,
  stackGap: 12,
  rowGap: 8,
  topBarHeight: 60,
};

const GRADIENTS = {
  splash: ['#1A1A1A', '#000000', '#0A0A0A'],
  scrim: ['rgba(0,0,0,0.5)', 'rgba(0,0,0,0.4)', '#000000'],
  cover: ['rgba(0,0,0,0.4)', '#0A0A0A'],
  paywall: ['rgba(10,10,10,0.7)', 'rgba(10,10,10,0.6)', '#0A0A0A'],
  heroCover: ['rgba(10,10,10,0)', 'rgba(10,10,10,0.65)', '#0A0A0A'],
  onboarding: [
    'rgba(10,10,10,0.25)',
    'rgba(10,10,10,0)',
    'rgba(10,10,10,0.88)',
    '#0A0A0A',
  ],
  cardSheen: ['rgba(255,255,255,0.035)', 'rgba(255,255,255,0)'],
  premium: ['#17120A', '#0A0A0A'],
  redEdge: ['rgba(241,0,0,0.22)', 'rgba(241,0,0,0)'],
  tabBar: ['rgba(30,30,30,0.98)', 'rgba(20,20,20,0.98)'],
};

/**
 * Inter (body), Space Grotesk (labels, numerals) and Source Serif 4 (display).
 * iOS uses PostScript names; Android uses the bundled file name.
 */
const FONTS = {
  interRegular400: Platform.select({
    ios: 'Inter-Regular',
    android: 'Inter_400Regular',
  }),
  interMedium500: Platform.select({
    ios: 'Inter-Medium',
    android: 'Inter_500Medium',
  }),
  interSemiBold600: Platform.select({
    ios: 'Inter-SemiBold',
    android: 'Inter_600SemiBold',
  }),
  interBold700: Platform.select({
    ios: 'Inter-Bold',
    android: 'Inter_700Bold',
  }),
  spaceGroteskRegular400: Platform.select({
    ios: 'SpaceGrotesk-Regular',
    android: 'SpaceGrotesk_400Regular',
  }),
  spaceGroteskMedium500: Platform.select({
    ios: 'SpaceGrotesk-Medium',
    android: 'SpaceGrotesk_500Medium',
  }),
  spaceGroteskSemiBold600: Platform.select({
    ios: 'SpaceGrotesk-SemiBold',
    android: 'SpaceGrotesk_600SemiBold',
  }),
  spaceGroteskBold700: Platform.select({
    ios: 'SpaceGrotesk-Bold',
    android: 'SpaceGrotesk_700Bold',
  }),
  sourceSerifSemiBold600: Platform.select({
    ios: 'SourceSerif4-SemiBold',
    android: 'SourceSerif4_600SemiBold',
  }),
  sourceSerifBold700: Platform.select({
    ios: 'SourceSerif4-Bold',
    android: 'SourceSerif4_700Bold',
  }),
  sourceSerifItalic: Platform.select({
    ios: 'SourceSerif4-Italic',
    android: 'SourceSerif4_400Regular_Italic',
  }),
};

const getFontStyle = (familyKey = 'interRegular400') => {
  const fontFamily = FONTS[familyKey] || FONTS.interRegular400;
  return { fontFamily };
};

/**
 * Type roles. Consumed through `<Typography role="…">`; every role is pt-exact.
 */
const TYPE = {
  displayXL: {
    fFamily: 'sourceSerifBold700',
    size: 34,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  displayL: {
    fFamily: 'sourceSerifSemiBold600',
    size: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  displayM: {
    fFamily: 'sourceSerifSemiBold600',
    size: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  displayS: {
    fFamily: 'sourceSerifSemiBold600',
    size: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  titleM: { fFamily: 'interSemiBold600', size: 15, lineHeight: 20 },
  titleS: { fFamily: 'interSemiBold600', size: 14, lineHeight: 18 },
  body: { fFamily: 'interRegular400', size: 15, lineHeight: 22 },
  bodyS: { fFamily: 'interRegular400', size: 14, lineHeight: 20 },
  caption: { fFamily: 'interRegular400', size: 12, lineHeight: 16 },
  micro: { fFamily: 'interMedium500', size: 11, lineHeight: 14 },
  overline: {
    fFamily: 'spaceGroteskSemiBold600',
    size: 11,
    lineHeight: 14,
    letterSpacing: 0.88,
    textTransform: 'uppercase',
  },
  label: {
    fFamily: 'spaceGroteskMedium500',
    size: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  numeral: {
    fFamily: 'spaceGroteskBold700',
    size: 28,
    lineHeight: 32,
    letterSpacing: -0.3,
  },
  numeralS: { fFamily: 'spaceGroteskSemiBold600', size: 13, lineHeight: 16 },
  button: {
    fFamily: 'interSemiBold600',
    size: 14,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
};

/**
 * Shadows for dark UI. Put the shadow on an outer view and clip an inner one;
 * Android elevation needs an opaque background.
 */
const SHADOW = {
  card: Platform.select({
    ios: {
      shadowColor: COLORS.black100,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
    },
    android: { elevation: 6 },
  }),
  float: Platform.select({
    ios: {
      shadowColor: COLORS.black100,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.5,
      shadowRadius: 24,
    },
    android: { elevation: 12 },
  }),
  glowPrimary: Platform.select({
    ios: {
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.45,
      shadowRadius: 14,
    },
    android: {},
  }),
  glowGold: Platform.select({
    ios: {
      shadowColor: COLORS.gold,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.45,
      shadowRadius: 14,
    },
    android: {},
  }),
};

const WINDOW = {
  height: Dimensions.get('window').height,
  width: Dimensions.get('window').width,
  fixPadding: 20,
};

const GLOBALSTYLE = {
  wrap: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  paddingHor: {
    paddingHorizontal: Sizer.hSize(20),
  },
  marginHor: {
    marginHorizontal: Sizer.hSize(20),
  },
  screenPad: {
    paddingHorizontal: LAYOUT.screenX,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgWithOpacity: (opacity = 0.3) => `rgba(0, 0, 0, ${opacity})`,
  overline: {
    ...getFontStyle('spaceGroteskSemiBold600'),
    fontSize: 11,
    letterSpacing: 0.88,
    textTransform: 'uppercase',
    color: COLORS.primary,
  },
};

const statusBarHeight =
  Platform.OS === 'ios'
    ? Sizer.hSize(70)
    : StatusBar.currentHeight >= 34
    ? Sizer.hSize(10)
    : Sizer.hSize(60);

export {
  COLORS,
  WINDOW,
  FONTS,
  TYPE,
  getFontStyle,
  RADIUS,
  SPACE,
  LAYOUT,
  GRADIENTS,
  SHADOW,
  GLOBALSTYLE,
  statusBarHeight,
};
