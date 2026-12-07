import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import Badge from './Badge';
import Icon from './Icon';

const UploadTile = ({ label, done, onPress, required, fileName, subtitle }) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        done && styles.tileDone,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconBox, done && styles.iconBoxDone]}>
        <Icon.Doc size={20} color={done ? COLORS.primary : COLORS.body} />
      </View>
      <View style={styles.copy}>
        <Typography role="titleS" color={COLORS.foreground}>
          {label}
        </Typography>
        <Typography role="caption" color={COLORS.mute} mT={3} numberOfLines={1}>
          {done ? fileName || 'File selected' : subtitle || 'Tap to upload'}
        </Typography>
      </View>
      <Badge
        size="sm"
        tone={done ? 'primary' : required ? 'warning' : 'neutral'}
        label={done ? 'Added' : required ? 'Required' : 'Optional'}
      />
    </Pressable>
  );
};

export default UploadTile;

const styles = StyleSheet.create({
  tile: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.card,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  tileDone: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryTint,
  },
  pressed: {
    opacity: 0.8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxDone: {
    borderColor: COLORS.primaryBorder,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
});
