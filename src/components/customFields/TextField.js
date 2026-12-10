import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import Sizer from '../../helpers/Sizer';
import { COLORS, getFontStyle, RADIUS, SHADOW } from '../../globalStyle/Theme';
import Typography from '../../atomComponents/Typography';
import InputLabel from './InputLabel';

const TextField = ({
  label,
  value = '',
  onChangeText,
  onBlur,
  onFocus,
  placeholder = '',
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  containerStyle = {},
  inputStyle = {},
  mT = 0,
  mB = 16,
  error = '',
  isRequired = false,
  multiline = false,
  leftIcon = null,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(secureTextEntry);

  return (
    <View
      style={[
        { marginTop: Sizer.vSize(mT), marginBottom: Sizer.vSize(mB) },
        containerStyle,
      ]}
    >
      {!!label && (
        <InputLabel title={label} isRequired={isRequired} mT={0} mB={8} />
      )}
      <View
        style={[
          styles.inputWrap,
          multiline && styles.areaWrap,
          isFocused && styles.inputWrapFocused,
          !!error && styles.inputWrapError,
        ]}
      >
        {!!leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={e => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          onFocus={e => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          placeholder={placeholder}
          placeholderTextColor={COLORS.mute}
          secureTextEntry={hidePassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          selectionColor={COLORS.primary}
          style={[styles.input, multiline && styles.area, inputStyle]}
          {...props}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setHidePassword(!hidePassword)}
            hitSlop={8}
            style={styles.toggleBtn}
          >
            <Typography role="label" color={COLORS.primary}>
              {hidePassword ? 'Show' : 'Hide'}
            </Typography>
          </Pressable>
        )}
      </View>
      {!!error && (
        <Typography role="caption" color={COLORS.destructive} mT={6}>
          {error}
        </Typography>
      )}
    </View>
  );
};

export default TextField;

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.input,
    paddingHorizontal: 16,
    minHeight: 54,
    // The focus glow's shadow is always set and only its opacity changes on
    // focus: adding shadow props to a focused input's container on iOS
    // (Fabric) makes the TextInput lose focus right after it gains it.
    ...SHADOW.glowPrimary,
    shadowOpacity: 0,
  },
  areaWrap: {
    alignItems: 'flex-start',
    minHeight: 120,
    paddingVertical: 12,
  },
  inputWrapFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceRaised,
    shadowOpacity: SHADOW.glowPrimary.shadowOpacity ?? 0,
  },
  inputWrapError: {
    borderColor: COLORS.destructive,
    backgroundColor: COLORS.destructiveSoft,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    ...getFontStyle('interRegular400'),
    color: COLORS.foreground,
    paddingVertical: 14,
  },
  area: {
    minHeight: 92,
  },
  toggleBtn: {
    paddingLeft: Sizer.hSize(8),
  },
});
