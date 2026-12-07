import React from 'react';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';

const SectionLabel = ({ children, style, mB = 12 }) => {
  return (
    <Typography role="label" color={COLORS.textTertiary} mB={mB} style={style}>
      {children}
    </Typography>
  );
};

export default SectionLabel;
