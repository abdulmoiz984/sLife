import React from 'react';
import { Platform, StyleSheet, Text } from 'react-native';
import { COLORS, TYPE, getFontStyle } from '../globalStyle/Theme';
import Sizer from '../helpers/Sizer';

/**
 * Text primitive.
 *
 * `role` applies a preset from `TYPE` (family, size, line height, tracking,
 * transform) and implies `fixed`. Any explicit prop still wins over the preset.
 */
const Typography = ({
  role,
  color = COLORS.foreground,
  size,
  /** When true, uses exact pt sizes (no device scaling) — prefer for auth / forms */
  fixed = false,
  pT = 0,
  pB = 0,
  pR = 0,
  pL = 0,
  mT = 0,
  mB = 0,
  mL = 0,
  mR = 0,
  fFamily,
  textAlign = 'left',
  textTransform,
  letterSpacing,
  numberOfLines,
  ellipsizeMode,
  LineHeight,
  children,
  style,
  onPress,
  ...props
}) => {
  const preset = role ? TYPE[role] : null;
  const isFixed = fixed || !!preset;
  const family = fFamily || preset?.fFamily || 'interRegular400';
  const resolvedSize = size ?? preset?.size ?? 14;
  const resolvedLineHeight = LineHeight ?? preset?.lineHeight;
  const resolvedTracking = letterSpacing ?? preset?.letterSpacing;
  const resolvedTransform = textTransform ?? preset?.textTransform;

  const fontSize = isFixed ? resolvedSize : Sizer.fS(resolvedSize);
  const space = (value, scaled) => (isFixed ? value : scaled(value));

  const styleObj = {
    color,
    fontSize,
    ...getFontStyle(family),
    textAlign,
    ...(pT ? { paddingTop: space(pT, Sizer.hSize) } : null),
    ...(pB ? { paddingBottom: space(pB, Sizer.hSize) } : null),
    ...(pL ? { paddingLeft: space(pL, Sizer.vSize) } : null),
    ...(pR ? { paddingRight: space(pR, Sizer.vSize) } : null),
    ...(mT ? { marginTop: space(mT, Sizer.hSize) } : null),
    ...(mB ? { marginBottom: space(mB, Sizer.hSize) } : null),
    ...(mL ? { marginLeft: space(mL, Sizer.vSize) } : null),
    ...(mR ? { marginRight: space(mR, Sizer.vSize) } : null),
    ...(resolvedTransform ? { textTransform: resolvedTransform } : null),
    ...(resolvedTracking != null ? { letterSpacing: resolvedTracking } : null),
    ...(resolvedLineHeight
      ? {
          lineHeight: isFixed
            ? resolvedLineHeight
            : Sizer.hSize(resolvedLineHeight),
        }
      : null),
    ...(preset && Platform.OS === 'android'
      ? { includeFontPadding: false }
      : null),
    ...StyleSheet.flatten(style),
  };

  return (
    <Text
      style={styleObj}
      numberOfLines={numberOfLines}
      ellipsizeMode={ellipsizeMode}
      onPress={onPress}
      {...props}
    >
      {children}
    </Text>
  );
};

export default React.memo(Typography);
