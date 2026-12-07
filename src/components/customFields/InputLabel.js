import React from 'react';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';

const InputLabel = ({
  title = '',
  isRequired = false,
  mT = 0,
  mB = 8,
  ...props
}) => {
  return (
    <Typography
      role="label"
      mT={mT}
      mB={mB}
      color={COLORS.textTertiary}
      {...props}
    >
      {title}
      {isRequired && (
        <Typography role="label" color={COLORS.destructive}>
          {' '}
          *
        </Typography>
      )}
    </Typography>
  );
};

export default InputLabel;
