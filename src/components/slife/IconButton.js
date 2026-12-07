import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { COLORS } from '../../globalStyle/Theme';
import Badge from './Badge';

const VARIANTS = {
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  outline: {
    backgroundColor: 'transparent',
    borderColor: COLORS.hairlineStrong,
  },
  filled: {
    backgroundColor: COLORS.surfaceRaised,
    borderColor: COLORS.hairline,
  },
  glass: { backgroundColor: COLORS.glass, borderColor: COLORS.hairlineStrong },
  primary: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
};

const TONES = {
  default: COLORS.foreground,
  primary: COLORS.primary,
  danger: COLORS.destructive,
  muted: COLORS.mute,
  gold: COLORS.gold,
};

/**
 * Round icon-only button. `icon` is an `Icon.*` component reference; pass
 * `children` for anything else. `badge` renders a count (or a dot when `true`).
 */
const IconButton = ({
  icon: IconComponent,
  children,
  size = 40,
  iconSize,
  variant = 'ghost',
  tone = 'default',
  color,
  onPress,
  onLongPress,
  disabled = false,
  badge,
  badgeTone = 'primary',
  accessibilityLabel,
  hitSlop = 8,
  strokeWidth,
  style,
}) => {
  const v = VARIANTS[variant] || VARIANTS.ghost;
  const iconColor =
    color ||
    (variant === 'primary' ? COLORS.primaryForeground : TONES[tone]) ||
    COLORS.foreground;
  const resolvedIconSize = iconSize ?? Math.round(size * 0.52);
  const badgeLabel =
    typeof badge === 'number' ? (badge > 99 ? '99+' : String(badge)) : badge;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled || !onPress}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.btn,
        { width: size, height: size, borderRadius: size / 2 },
        v,
        disabled && styles.disabled,
        pressed && onPress && styles.pressed,
        style,
      ]}
    >
      {IconComponent ? (
        <IconComponent
          size={resolvedIconSize}
          color={iconColor}
          strokeWidth={strokeWidth}
        />
      ) : (
        children
      )}
      {badge === true && (
        <View style={[styles.dot, { backgroundColor: TONES[badgeTone] }]} />
      )}
      {badge != null && badge !== true && badge !== false && badge !== 0 && (
        <Badge
          tone={badgeTone}
          variant="solid"
          size="sm"
          label={badgeLabel}
          style={styles.badge}
        />
      )}
    </Pressable>
  );
};

export default IconButton;

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.4,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    borderColor: COLORS.background,
    borderWidth: 2,
    minHeight: 20,
  },
  dot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
});
