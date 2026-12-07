import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import RegisterProgressBar from '../auth/RegisterProgressBar';
import { Overline } from '../slife';
import { COLORS, LAYOUT } from '../../globalStyle/Theme';

/**
 * Stateless header for the profile wizard: nav row, progress bar,
 * "Step n of m" kicker, serif step title and helper copy.
 */
const WizardHeader = ({
  step,
  total,
  title,
  subtitle,
  left,
  center,
  right,
  showProgress = true,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <View style={styles.slot}>{left || null}</View>
        <View style={styles.center}>{center || null}</View>
        <View style={[styles.slot, styles.slotRight]}>{right || null}</View>
      </View>
      {showProgress && <RegisterProgressBar step={step + 1} total={total} />}
      <Overline style={styles.kicker}>
        Step {step + 1} of {total}
      </Overline>
      <Typography role="displayM" color={COLORS.foreground} mT={4}>
        {title}
      </Typography>
      {!!subtitle && (
        <Typography role="bodyS" color={COLORS.body} mT={8}>
          {subtitle}
        </Typography>
      )}
    </View>
  );
};

export default WizardHeader;

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: LAYOUT.screenX,
    paddingTop: 6,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    minHeight: 40,
  },
  slot: {
    width: 72,
    alignItems: 'flex-start',
  },
  slotRight: {
    alignItems: 'flex-end',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  kicker: {
    marginTop: 14,
  },
});
