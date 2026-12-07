import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS, SHADOW } from '../../globalStyle/Theme';
import Overline from './Overline';

/**
 * Presentational bottom sheet: scrim, handle, optional header and footer.
 * Callers keep their own state; this only draws the chrome.
 */
const BottomSheet = ({
  visible,
  onClose,
  overline,
  title,
  subtitle,
  children,
  footer,
  maxHeight = '90%',
  minHeight,
  keyboardAvoiding = false,
  sheetStyle,
  bodyStyle,
  headerRight,
}) => {
  const insets = useSafeAreaInsets();
  const Wrapper = keyboardAvoiding ? KeyboardAvoidingView : View;
  const wrapperProps = keyboardAvoiding
    ? { behavior: Platform.OS === 'ios' ? 'padding' : undefined }
    : {};

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Wrapper style={styles.root} {...wrapperProps}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <View
          style={[
            styles.sheet,
            {
              maxHeight,
              minHeight,
              paddingBottom: Math.max(insets.bottom, 16),
            },
            sheetStyle,
          ]}
        >
          <View style={styles.handle} />
          {(overline || title || headerRight) && (
            <View style={styles.header}>
              <View style={styles.headerTitles}>
                {!!overline && <Overline>{overline}</Overline>}
                {!!title && (
                  <Typography
                    role="displayM"
                    color={COLORS.foreground}
                    mT={overline ? 4 : 0}
                  >
                    {title}
                  </Typography>
                )}
                {!!subtitle && (
                  <Typography role="bodyS" color={COLORS.body} mT={6}>
                    {subtitle}
                  </Typography>
                )}
              </View>
              {headerRight ? <View>{headerRight}</View> : null}
            </View>
          )}
          <View style={[styles.body, bodyStyle]}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </Wrapper>
    </Modal>
  );
};

export default BottomSheet;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.scrim,
  },
  sheet: {
    backgroundColor: COLORS.surfaceOverlay,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.hairlineStrong,
    paddingTop: 10,
    ...SHADOW.float,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.hairlineStrong,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  headerTitles: {
    flex: 1,
    minWidth: 0,
  },
  body: {
    paddingHorizontal: 20,
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
});
