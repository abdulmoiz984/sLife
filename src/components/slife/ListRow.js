import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';

/**
 * Generic list row: leading node, title + subtitle, trailing node, optional
 * footer under the text. Used by Settings, Connections, Messages,
 * Notifications and Requests.
 */
const ListRow = ({
  leading,
  title,
  subtitle,
  subtitleLines = 1,
  meta,
  trailing,
  footer,
  onPress,
  onLongPress,
  disabled = false,
  unread = false,
  divider = true,
  danger = false,
  titleRole = 'titleM',
  style,
  contentStyle,
}) => {
  const interactive = !!(onPress || onLongPress);
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled || !interactive}
      style={({ pressed }) => [
        styles.row,
        unread && styles.unread,
        divider && styles.divider,
        pressed && interactive && styles.pressed,
        style,
      ]}
    >
      {unread && <View style={styles.unreadDot} />}
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={[styles.content, contentStyle]}>
        <View style={styles.titleRow}>
          <Typography
            role={titleRole}
            color={danger ? COLORS.destructive : COLORS.foreground}
            numberOfLines={1}
            style={styles.title}
          >
            {title}
          </Typography>
          {!!meta && (
            <Typography role="micro" color={COLORS.mute} style={styles.meta}>
              {meta}
            </Typography>
          )}
        </View>
        {!!subtitle && (
          <Typography
            role="caption"
            color={unread ? COLORS.body : COLORS.mute}
            numberOfLines={subtitleLines}
            mT={3}
          >
            {subtitle}
          </Typography>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </Pressable>
  );
};

export default ListRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    position: 'relative',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  unread: {
    backgroundColor: COLORS.primaryTint,
  },
  unreadDot: {
    position: 'absolute',
    left: 6,
    top: '50%',
    marginTop: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  pressed: {
    backgroundColor: COLORS.surfaceRaised,
  },
  leading: {
    flexShrink: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  meta: {
    flexShrink: 0,
  },
  footer: {
    marginTop: 10,
  },
  trailing: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
