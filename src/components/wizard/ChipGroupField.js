import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { Chip, SectionLabel } from '../slife';
import { COLORS } from '../../globalStyle/Theme';

/**
 * Labelled chip group. Single select when `value` is given, multi select
 * when `values` is given. `onSelect(optionValue)` is whatever the screen
 * passes — toggling stays in the screen.
 */
const ChipGroupField = ({
  label,
  hint,
  options = [],
  value,
  values,
  onSelect,
  mB = 8,
  emptyText,
}) => {
  const isActive = opt =>
    Array.isArray(values) ? values.includes(opt.value) : value === opt.value;

  return (
    <View style={[styles.wrap, { marginBottom: mB }]}>
      {!!label && <SectionLabel mB={hint ? 2 : 10}>{label}</SectionLabel>}
      {!!hint && (
        <Typography role="caption" color={COLORS.mute} mB={10}>
          {hint}
        </Typography>
      )}
      {options.length === 0 && !!emptyText ? (
        <Typography role="caption" color={COLORS.mute} mB={8}>
          {emptyText}
        </Typography>
      ) : (
        <View style={styles.chips}>
          {options.map(item => (
            <Chip
              key={item.value}
              label={item.label}
              active={isActive(item)}
              onPress={() => onSelect?.(item.value)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default ChipGroupField;

const styles = StyleSheet.create({
  wrap: {},
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
