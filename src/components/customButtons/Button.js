import React, { useRef } from 'react';
import {
  Animated,
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native';
import Sizer from '../../helpers/Sizer';
import {
  COLORS,
  getFontStyle,
  RADIUS,
  SHADOW,
  TYPE,
} from '../../globalStyle/Theme';

const SIZES = {
  sm: { height: 40, fontSize: 12, paddingHorizontal: 14, minWidth: 80 },
  md: { height: 52, fontSize: 14, paddingHorizontal: 20, minWidth: 96 },
  lg: { height: 56, fontSize: 14, paddingHorizontal: 24, minWidth: 112 },
};

/**
 * Primary action component.
 *
 * `type`: primary (solid red, glow) · secondary (red tint + red border) ·
 * outline (hairline border, white text) · ghost (text only) ·
 * destructive (red-rose border). `size`: sm 40 · md 52 · lg 56.
 */
function Button({
  label = 'Custom Button',
  btnStyle = {},
  textStyle = {},
  loader = false,
  disabled = false,
  upperCase = true,
  full = true,
  onPress = () => {},
  icon = null,
  rightIcon = null,
  type = 'primary',
  size = 'md',
  mb = 0,
  mt = 0,
  iconGap = 8,
  fontSize,
  fFamily = TYPE.button.fFamily,
  textColor = null,
  loadColor = null,
  customTextColor,
  outerStyle,
  ...props
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const metrics = SIZES[size] || SIZES.md;

  let backgroundColor = COLORS.primary;
  let borderColor = COLORS.primary;
  let borderWidth = 0;
  let textClr = COLORS.primaryForeground;
  let glow = SHADOW.glowPrimary;

  if (type === 'secondary') {
    backgroundColor = COLORS.primaryTint;
    borderColor = COLORS.primary;
    borderWidth = 1;
    textClr = customTextColor || COLORS.primary;
    glow = null;
  } else if (type === 'ghost') {
    backgroundColor = 'transparent';
    borderColor = 'transparent';
    borderWidth = 0;
    textClr = customTextColor || COLORS.foreground;
    glow = null;
  } else if (type === 'destructive') {
    backgroundColor = 'transparent';
    borderColor = COLORS.destructive;
    borderWidth = 1;
    textClr = COLORS.destructive;
    glow = null;
  } else if (type === 'outline') {
    backgroundColor = 'transparent';
    borderColor = COLORS.hairlineStrong;
    borderWidth = 1;
    textClr = customTextColor || COLORS.foreground;
    glow = null;
  }

  if (disabled) {
    backgroundColor = type === 'primary' ? COLORS.border : 'transparent';
    textClr = COLORS.mute;
    borderColor = COLORS.border;
    glow = null;
  }

  const color = textColor || textClr;
  const loaderColor = loadColor || textClr;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <TouchableOpacity
      style={[
        full ? styles.touchable : styles.touchableAuto,
        { marginBottom: Sizer.vSize(mb), marginTop: Sizer.vSize(mt) },
      ]}
      activeOpacity={0.88}
      disabled={loader || disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: loader || disabled }}
      {...props}
    >
      <Animated.View
        style={[
          styles.button,
          {
            height: metrics.height,
            paddingHorizontal: metrics.paddingHorizontal,
          },
          !full && [styles.buttonAuto, { minWidth: metrics.minWidth }],
          { backgroundColor, borderColor, borderWidth },
          glow,
          outerStyle,
          btnStyle,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {loader ? (
          <ActivityIndicator size="small" color={loaderColor} />
        ) : (
          <View style={[styles.labelRow, { gap: Sizer.hSize(iconGap) }]}>
            {!!icon && icon}
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[
                styles.text,
                getFontStyle(fFamily),
                {
                  color,
                  fontSize: fontSize ?? metrics.fontSize,
                  letterSpacing: TYPE.button.letterSpacing,
                  textTransform: upperCase ? 'uppercase' : 'none',
                },
                textStyle,
              ]}
            >
              {label}
            </Text>
            {!!rightIcon && rightIcon}
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '100%',
    alignSelf: 'stretch',
  },
  touchableAuto: {
    alignSelf: 'flex-start',
  },
  button: {
    width: '100%',
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonAuto: {
    width: undefined,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
    color: COLORS.primaryForeground,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});

export default Button;
