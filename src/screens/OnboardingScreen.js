import React, { useState } from 'react';
import {
  View,
  Image,
  Pressable,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography } from '../atomComponents';
import { Button } from '../components';
import { Overline } from '../components/slife';
import { COLORS, GRADIENTS, RADIUS } from '../globalStyle/Theme';
import {
  onboardBoardroom,
  onboardHandshake,
  onboardCharts,
  onboardLounge,
} from '../assets/images';
import { storage } from '../api/api';
import { BRAND, KEYS } from '../constants';

const SLIDES = [
  {
    img: onboardBoardroom,
    title: 'Welcome to S-Life',
    body: "It's built for the professional looking to network or date people on their level.",
  },
  {
    img: onboardHandshake,
    title: 'Connect with Leaders',
    body: 'Attend business networking events to engage with peers and possibly meet and date the person of your dreams.',
  },
  {
    img: onboardCharts,
    title: 'Grow your Career',
    body: 'Meet driven people who share your goals and values, find your partner, and open doors to elevate your career or business.',
  },
  {
    img: onboardLounge,
    title: 'Private. Professional. Powerful.',
    body: 'Your business circle, elevated.',
  },
];

const OnboardingScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  const last = i === SLIDES.length - 1;

  const goLogin = () => {
    storage.set(KEYS.IS_ONBOARD, '1');
    navigation.replace('LoginScreen');
  };

  return (
    <View style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <Image
        key={`bg-${i}`}
        source={slide.img}
        style={styles.bg}
        resizeMode="cover"
      />

      <LinearGradient
        pointerEvents="none"
        colors={GRADIENTS.onboarding}
        locations={[0, 0.3, 0.72, 1]}
        style={styles.scrim}
      />

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={[styles.topRow, { top: insets.top + 16 }]}>
          <Overline color={COLORS.gold}>{BRAND.name}</Overline>
          <Pressable
            onPress={goLogin}
            hitSlop={12}
            style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
          >
            <Typography role="label" color={COLORS.foreground}>
              Skip
            </Typography>
          </Pressable>
        </View>

        <View
          style={[
            styles.copy,
            { paddingBottom: Math.max(insets.bottom, 16) + 24 },
          ]}
        >
          <Overline>
            {String(i + 1).padStart(2, '0')} /{' '}
            {String(SLIDES.length).padStart(2, '0')}
          </Overline>
          <Typography
            role="displayXL"
            color={COLORS.foreground}
            mT={10}
            style={styles.title}
          >
            {slide.title}
          </Typography>

          <Typography
            role="body"
            color={COLORS.body}
            mT={14}
            style={styles.body}
          >
            {slide.body}
          </Typography>

          <View style={styles.dots}>
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  idx === i ? styles.dotActive : styles.dotIdle,
                ]}
              />
            ))}
          </View>

          <View style={styles.actions}>
            {i > 0 ? (
              <Button
                full={false}
                type="outline"
                label="Back"
                onPress={() => setI(i - 1)}
              />
            ) : null}
            <View style={[styles.nextBtn, i > 0 && styles.nextBtnWithBack]}>
              <Button
                label={last ? 'Get started' : 'Next'}
                onPress={() => (last ? goLogin() : setI(i + 1))}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.black100,
  },
  bg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    ...Platform.select({
      android: { elevation: 10 },
      default: {},
    }),
  },
  topRow: {
    position: 'absolute',
    left: 24,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 11,
  },
  skip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
  },
  pressed: {
    opacity: 0.7,
  },
  copy: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
  },
  title: {
    maxWidth: 340,
  },
  body: {
    maxWidth: 340,
  },
  dots: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: RADIUS.pill,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.primary,
  },
  dotIdle: {
    width: 6,
    backgroundColor: COLORS.hairlineStrong,
  },
  actions: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextBtn: {
    flex: 1,
  },
  nextBtnWithBack: {
    marginLeft: 12,
  },
});
