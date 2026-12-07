import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
//------------------
import { Typography } from '../../atomComponents';
import Button from '../customButtons/Button';
import BottomSheet from './BottomSheet';
import Icon from './Icon';
import { COLORS, RADIUS } from '../../globalStyle/Theme';

/**
 * Profile photo options sheet.
 * Avatar press → sheet → Choose from gallery (fullScreen) / Remove.
 */
const ProfilePhotoSheet = ({
  visible,
  onClose,
  onChooseGallery,
  onRemove,
  canRemove = false,
}) => {
  return (
    <BottomSheet
      visible={!!visible}
      onClose={onClose}
      overline="Profile photo"
      title="Update photo"
      footer={
        <Button
          type="ghost"
          label="Cancel"
          onPress={onClose}
          textColor={COLORS.mute}
        />
      }
    >
      <Pressable
        style={({ pressed }) => [styles.option, pressed && styles.pressed]}
        onPress={onChooseGallery}
        accessibilityRole="button"
        accessibilityLabel="Choose from gallery"
      >
        <View style={styles.optionIcon}>
          <Icon.Camera size={18} color={COLORS.primary} />
        </View>
        <Typography
          role="titleM"
          color={COLORS.foreground}
          style={styles.label}
        >
          Choose from gallery
        </Typography>
        <Icon.Chevron size={18} color={COLORS.mute} />
      </Pressable>

      {canRemove ? (
        <Pressable
          style={({ pressed }) => [
            styles.option,
            styles.optionDanger,
            pressed && styles.pressed,
          ]}
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel="Remove selected photo"
        >
          <View style={[styles.optionIcon, styles.optionIconDanger]}>
            <Icon.Close size={18} color={COLORS.destructive} />
          </View>
          <Typography
            role="titleM"
            color={COLORS.destructive}
            style={styles.label}
          >
            Remove selected photo
          </Typography>
        </Pressable>
      ) : null}
    </BottomSheet>
  );
};

export default ProfilePhotoSheet;

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    marginBottom: 10,
  },
  optionDanger: {
    borderColor: COLORS.destructiveSoft,
    backgroundColor: COLORS.destructiveSoft,
  },
  pressed: {
    opacity: 0.75,
  },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconDanger: {
    backgroundColor: COLORS.destructiveSoft,
    borderColor: COLORS.destructive,
  },
  label: { flex: 1 },
});
