import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { COLORS, SHADOW } from '../../globalStyle/Theme';
import Icon from './Icon';

const resolveSource = src => {
  if (!src) return null;
  if (typeof src === 'string') return { uri: src };
  if (src?.uri || typeof src === 'number') return src;
  return null;
};

/**
 * Member avatar. The ring encodes the tier: Standard = hairline,
 * Verified = red, Elite = gold with a dark gap and a soft glow.
 */
const Avatar = ({ src, size = 48, tier = 'Standard', style }) => {
  const elite = tier === 'Elite';
  const verified = tier === 'Verified';
  const source = resolveSource(src);

  const ringWidth = elite || verified ? 2 : 1;
  const gap = elite ? 2 : 0;
  const inner = size - ringWidth * 2 - gap * 2;

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ringWidth,
          padding: gap,
          borderColor: elite
            ? COLORS.gold
            : verified
            ? COLORS.primary
            : COLORS.hairlineStrong,
        },
        elite && SHADOW.glowGold,
        style,
      ]}
    >
      <View
        style={[
          styles.clip,
          { width: inner, height: inner, borderRadius: inner / 2 },
        ]}
      >
        {source ? (
          <Image source={source} style={styles.image} />
        ) : (
          <View style={styles.fallback}>
            <Icon.User size={Math.max(16, size * 0.4)} color={COLORS.mute} />
          </View>
        )}
      </View>
    </View>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  ring: {
    flexShrink: 0,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clip: {
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceRaised,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
