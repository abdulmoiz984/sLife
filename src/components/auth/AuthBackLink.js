import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';
import { Icon } from '../slife';

const AuthBackLink = ({ onPress, label = 'Back' }) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
    >
      <Icon.ArrowLeft size={16} color={COLORS.textTertiary} />
      <Typography role="label" color={COLORS.textTertiary}>
        {label}
      </Typography>
    </Pressable>
  );
};

export default AuthBackLink;

const styles = StyleSheet.create({
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: -4,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.6,
  },
});
