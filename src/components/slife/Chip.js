import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS } from '../../globalStyle/Theme';

/**
 * Selectable pill. `active` renders a red outline on a red tint (not a solid
 * fill) so dense interest grids stay calm.
 */
const Chip = ({
  label,
  active = false,
  onPress,
  style,
  textAlign = 'center',
  numberOfLines,
  size = 'md',
}) => {
  const small = size === 'sm';
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.chip,
        small ? styles.chipSm : styles.chipMd,
        active ? styles.active : styles.idle,
        pressed && onPress && styles.pressed,
        style,
      ]}
    >
      <Typography
        fixed
        size={small ? 11 : 12}
        fFamily={active ? 'interSemiBold600' : 'interMedium500'}
        color={active ? COLORS.foreground : COLORS.body}
        textTransform="uppercase"
        textAlign={textAlign}
        numberOfLines={numberOfLines}
        letterSpacing={0.6}
        LineHeight={16}
        style={styles.label}
      >
        {label}
      </Typography>
    </Pressable>
  );
};

export default Chip;

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  chipMd: {
    minHeight: 34,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSm: {
    minHeight: 28,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  idle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  active: {
    backgroundColor: COLORS.primaryTint,
    borderColor: COLORS.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    includeFontPadding: false,
  },
});
