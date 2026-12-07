import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS } from '../../globalStyle/Theme';

/**
 * Centered empty / error block. `inverted` flips it for inverted FlatLists.
 */
const EmptyState = ({
  icon: IconComponent,
  title,
  body,
  action,
  compact = false,
  inverted = false,
  tone = 'neutral',
  style,
}) => {
  const danger = tone === 'danger';
  return (
    <View
      style={[
        styles.wrap,
        compact && styles.compact,
        inverted && styles.inverted,
        style,
      ]}
    >
      {IconComponent ? (
        <View style={[styles.iconBox, danger && styles.iconBoxDanger]}>
          <IconComponent
            size={22}
            color={danger ? COLORS.destructive : COLORS.body}
          />
        </View>
      ) : null}
      {!!title && (
        <Typography
          role="displayS"
          color={COLORS.foreground}
          textAlign="center"
          mT={IconComponent ? 14 : 0}
        >
          {title}
        </Typography>
      )}
      {!!body && (
        <Typography
          role="bodyS"
          color={COLORS.mute}
          textAlign="center"
          mT={title ? 6 : 0}
          style={styles.body}
        >
          {body}
        </Typography>
      )}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
};

export default EmptyState;

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  compact: {
    paddingVertical: 24,
  },
  inverted: {
    transform: [{ scaleY: -1 }],
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxDanger: {
    backgroundColor: COLORS.destructiveSoft,
    borderColor: COLORS.destructive,
  },
  body: {
    maxWidth: 300,
  },
  action: {
    marginTop: 18,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
});
