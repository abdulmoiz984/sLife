import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  COLORS,
  GRADIENTS,
  LAYOUT,
  RADIUS,
  SHADOW,
} from '../../globalStyle/Theme';

const VARIANTS = {
  raised: {
    backgroundColor: COLORS.surfaceRaised,
    borderColor: COLORS.hairline,
  },
  flat: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  sunken: {
    backgroundColor: COLORS.surfaceSunken,
    borderColor: COLORS.hairlineSoft,
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: COLORS.hairlineStrong,
  },
  tinted: {
    backgroundColor: COLORS.primaryTint,
    borderColor: COLORS.primaryBorder,
  },
  gold: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.goldBorder,
  },
  danger: {
    backgroundColor: COLORS.destructiveSoft,
    borderColor: COLORS.destructive,
  },
  warning: {
    backgroundColor: COLORS.warningSoft,
    borderColor: COLORS.warning,
  },
};

/**
 * Style keys that size or place the card inside its parent. When the card is
 * pressable they must live on the Pressable wrapper (the real flex child),
 * otherwise a width like `47%` or a `marginBottom` would be measured against
 * the wrapper's own auto size and the card collapses.
 */
const LAYOUT_KEYS = new Set([
  'width',
  'minWidth',
  'maxWidth',
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'marginStart',
  'marginEnd',
  'position',
  'top',
  'left',
  'right',
  'bottom',
  'zIndex',
]);

const splitLayoutStyle = style => {
  const flat = StyleSheet.flatten(style) || {};
  const outer = {};
  const inner = {};
  Object.keys(flat).forEach(key => {
    if (LAYOUT_KEYS.has(key)) {
      outer[key] = flat[key];
    } else {
      inner[key] = flat[key];
    }
  });
  return { outer, inner };
};

/**
 * Card / panel container. Pass `onPress` to make it tappable.
 * variant: raised · flat · sunken · outline · tinted · gold · danger · warning
 */
const Surface = ({
  variant = 'raised',
  padding = LAYOUT.cardPad,
  radius = RADIUS.card,
  onPress,
  onLongPress,
  disabled = false,
  sheen = false,
  shadow,
  style,
  children,
  ...rest
}) => {
  const variantStyle = VARIANTS[variant] || VARIANTS.raised;
  const withShadow = shadow ?? variant === 'raised';
  const pad = padding === false ? 0 : padding;
  const interactive = !!(onPress || onLongPress);
  const { outer, inner } = interactive
    ? splitLayoutStyle(style)
    : { outer: null, inner: style };

  const body = (
    <View
      style={[
        styles.base,
        variantStyle,
        { borderRadius: radius, padding: pad },
        withShadow && SHADOW.card,
        interactive && styles.fill,
        inner,
      ]}
      {...rest}
    >
      {sheen && (
        <LinearGradient
          pointerEvents="none"
          colors={GRADIENTS.cardSheen}
          style={[
            styles.sheen,
            { borderTopLeftRadius: radius, borderTopRightRadius: radius },
          ]}
        />
      )}
      {children}
    </View>
  );

  if (interactive) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={disabled}
        style={({ pressed }) => [outer, pressed && styles.pressed]}
      >
        {body}
      </Pressable>
    );
  }
  return body;
};

export default Surface;

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    position: 'relative',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 72,
  },
  pressed: {
    opacity: 0.85,
  },
  fill: {
    flexGrow: 1,
  },
});
