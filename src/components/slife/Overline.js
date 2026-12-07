import React from 'react';
import { Typography } from '../../atomComponents';
import { COLORS } from '../../globalStyle/Theme';

/** Small red kicker above titles. Pass `color` for the gold premium variant. */
const Overline = ({
  children,
  style,
  textAlign = 'left',
  color = COLORS.primary,
  ...props
}) => {
  return (
    <Typography
      role="overline"
      color={color}
      textAlign={textAlign}
      style={style}
      {...props}
    >
      {children}
    </Typography>
  );
};

export default Overline;
