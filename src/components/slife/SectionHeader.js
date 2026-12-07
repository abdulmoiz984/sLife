import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';
import Overline from './Overline';

const TITLE_ROLE = { lg: 'displayM', md: 'displayS', sm: 'label' };

/**
 * Section heading: optional overline, a serif title and an optional action
 * on the right. `size`: lg (22) · md (18) · sm (uppercase label).
 */
const SectionHeader = ({
  overline,
  title,
  action,
  size = 'md',
  mB = 14,
  style,
}) => {
  const small = size === 'sm';
  return (
    <View style={[styles.row, { marginBottom: mB }, style]}>
      <View style={styles.titles}>
        {!!overline && !small && <Overline>{overline}</Overline>}
        {!!title && (
          <Typography
            role={TITLE_ROLE[size] || 'displayS'}
            color={small ? COLORS.textTertiary : COLORS.foreground}
            mT={overline && !small ? 4 : 0}
            numberOfLines={2}
          >
            {title}
          </Typography>
        )}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
};

export default SectionHeader;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  titles: {
    flex: 1,
    minWidth: 0,
  },
  action: {
    flexShrink: 0,
  },
});
