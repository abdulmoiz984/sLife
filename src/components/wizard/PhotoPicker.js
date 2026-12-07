import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { Icon } from '../slife';
import { COLORS, RADIUS, SHADOW } from '../../globalStyle/Theme';

const SIZE = 116;

/**
 * Circular profile photo picker used by the wizard. Purely presentational:
 * the screen owns the picked asset and the sheet.
 */
const PhotoPicker = ({
  uri,
  onPress,
  label = 'Add photo',
  changeLabel = 'Change photo',
}) => {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={uri ? changeLabel : label}
        style={({ pressed }) => [styles.circle, pressed && styles.pressed]}
      >
        {uri ? (
          <Image source={{ uri }} style={styles.image} />
        ) : (
          <View style={styles.empty}>
            <Icon.Camera size={24} color={COLORS.primary} />
            <Typography role="label" color={COLORS.primary} mT={6}>
              {label}
            </Typography>
          </View>
        )}
        {!!uri && (
          <View style={styles.badge} pointerEvents="none">
            <Icon.Camera size={14} color={COLORS.primaryForeground} />
          </View>
        )}
      </Pressable>
      {!!uri && (
        <Pressable onPress={onPress} hitSlop={8} style={styles.change}>
          <Typography role="label" color={COLORS.primary} textAlign="center">
            {changeLabel}
          </Typography>
        </Pressable>
      )}
    </View>
  );
};

export default PhotoPicker;

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  empty: {
    width: SIZE - 10,
    height: SIZE - 10,
    borderRadius: (SIZE - 10) / 2,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: SIZE - 4,
    height: SIZE - 4,
    borderRadius: (SIZE - 4) / 2,
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.glowPrimary,
  },
  change: {
    marginTop: 10,
    paddingVertical: 4,
  },
});
