import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS } from '../../globalStyle/Theme';

const TONES = {
  primary: {
    solid: COLORS.primary,
    solidText: COLORS.primaryForeground,
    soft: COLORS.primaryTint,
    softBorder: COLORS.primaryBorder,
    text: COLORS.primary,
  },
  gold: {
    solid: COLORS.gold,
    solidText: COLORS.goldForeground,
    soft: COLORS.goldSoft,
    softBorder: COLORS.goldBorder,
    text: COLORS.gold,
  },
  neutral: {
    solid: COLORS.surfaceOverlay,
    solidText: COLORS.foreground,
    soft: COLORS.surfaceRaised,
    softBorder: COLORS.hairlineStrong,
    text: COLORS.body,
  },
  success: {
    solid: COLORS.success,
    solidText: COLORS.black100,
    soft: COLORS.successSoft,
    softBorder: COLORS.successSoft,
    text: COLORS.success,
  },
  warning: {
    solid: COLORS.warning,
    solidText: COLORS.foreground,
    soft: COLORS.warningSoft,
    softBorder: COLORS.warningSoft,
    text: COLORS.warning,
  },
  danger: {
    solid: COLORS.destructive,
    solidText: COLORS.foreground,
    soft: COLORS.destructiveSoft,
    softBorder: COLORS.destructiveSoft,
    text: COLORS.destructive,
  },
  info: {
    solid: COLORS.verified,
    solidText: COLORS.foreground,
    soft: COLORS.infoSoft,
    softBorder: COLORS.infoSoft,
    text: COLORS.verified,
  },
};

/**
 * Small status / count pill.
 * tone: primary · gold · neutral · success · warning · danger · info
 * variant: solid · soft · outline — size: sm · md
 */
const Badge = ({
  label,
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  dot = false,
  icon = null,
  style,
  textStyle,
}) => {
  const t = TONES[tone] || TONES.neutral;
  const small = size === 'sm';

  let backgroundColor = t.soft;
  let borderColor = t.softBorder;
  let color = t.text;
  if (variant === 'solid') {
    backgroundColor = t.solid;
    borderColor = t.solid;
    color = t.solidText;
  } else if (variant === 'outline') {
    backgroundColor = 'transparent';
    borderColor = t.text;
    color = t.text;
  }

  return (
    <View
      style={[
        styles.pill,
        small ? styles.pillSm : styles.pillMd,
        { backgroundColor, borderColor },
        style,
      ]}
    >
      {dot && <View style={[styles.dot, { backgroundColor: color }]} />}
      {!!icon && <View style={styles.icon}>{icon}</View>}
      {label != null && label !== '' && (
        <Typography
          role="label"
          size={small ? 10 : 11}
          LineHeight={small ? 12 : 14}
          color={color}
          numberOfLines={1}
          style={textStyle}
        >
          {label}
        </Typography>
      )}
    </View>
  );
};

export default Badge;

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    gap: 5,
  },
  pillMd: {
    minHeight: 24,
    paddingHorizontal: 9,
  },
  pillSm: {
    minHeight: 19,
    paddingHorizontal: 7,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  icon: {
    marginRight: -1,
  },
});
