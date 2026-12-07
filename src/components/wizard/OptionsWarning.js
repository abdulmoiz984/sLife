import React from 'react';
import { StyleSheet } from 'react-native';
import { Typography } from '../../atomComponents';
import { Surface } from '../slife';
import { COLORS, RADIUS } from '../../globalStyle/Theme';

/** Inline warning shown when the server returns empty option lists. */
const OptionsWarning = ({ message, style }) => (
  <Surface
    variant="danger"
    padding={12}
    radius={RADIUS.md}
    shadow={false}
    style={[styles.box, style]}
  >
    <Typography role="caption" color={COLORS.destructive} LineHeight={18}>
      {message}
    </Typography>
  </Surface>
);

export default OptionsWarning;

const styles = StyleSheet.create({
  box: {
    marginBottom: 16,
  },
});
