import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, LAYOUT } from '../../globalStyle/Theme';
import Icon from './Icon';
import IconButton from './IconButton';
import Overline from './Overline';

/**
 * Screen header. Transparent by default so the screen background shows
 * through; `divider` adds a hairline, `glass` makes it readable over images.
 */
const TopBar = ({
  title,
  onBack,
  right,
  overline,
  divider = false,
  glass = false,
  titleRole = 'displayM',
  style,
}) => {
  return (
    <View
      style={[
        styles.bar,
        divider && styles.divider,
        glass && styles.glass,
        style,
      ]}
    >
      {onBack ? (
        <IconButton
          icon={Icon.ArrowLeft}
          variant={glass ? 'glass' : 'ghost'}
          iconSize={22}
          onPress={onBack}
          accessibilityLabel="Back"
          style={styles.back}
        />
      ) : null}
      <View style={styles.titles}>
        {!!overline && <Overline>{overline}</Overline>}
        {!!title && (
          <Typography
            role={titleRole}
            color={COLORS.foreground}
            numberOfLines={1}
            mT={overline ? 2 : 0}
          >
            {title}
          </Typography>
        )}
      </View>
      <View style={styles.right}>{right || null}</View>
    </View>
  );
};

export default TopBar;

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: LAYOUT.topBarHeight,
    paddingHorizontal: LAYOUT.screenX,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  glass: {
    backgroundColor: COLORS.glass,
  },
  back: {
    marginLeft: -8,
    marginRight: 6,
  },
  titles: {
    flex: 1,
    minWidth: 0,
  },
  right: {
    marginLeft: 8,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
