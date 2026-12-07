import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../../globalStyle/Theme';

const Divider = ({ inset = 0, vertical = false, strong = false, style }) => (
  <View
    style={[
      vertical ? styles.vertical : styles.horizontal,
      { backgroundColor: strong ? COLORS.hairlineStrong : COLORS.hairline },
      vertical ? { marginVertical: inset } : { marginLeft: inset },
      style,
    ]}
  />
);

export default Divider;

const styles = StyleSheet.create({
  horizontal: {
    height: 1,
    alignSelf: 'stretch',
  },
  vertical: {
    width: 1,
    alignSelf: 'stretch',
  },
});
