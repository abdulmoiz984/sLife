import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { COLORS, RADIUS, SHADOW } from '../globalStyle/Theme';
import AppLoader from '../atomComponents/AppLoader';

/**
 * Full-screen dim overlay with a centered spinner card.
 * Content behind stays visible; touches are blocked while `visible`.
 */
const ScreenOverlayLoader = ({ visible = false, color }) => {
  const spinnerColor = color || COLORS.primary;

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View style={styles.overlay} pointerEvents="auto">
        <View style={styles.spinnerCard}>
          <AppLoader compact size="large" color={spinnerColor} />
        </View>
      </View>
    </Modal>
  );
};

export default ScreenOverlayLoader;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.scrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerCard: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.card,
  },
});
