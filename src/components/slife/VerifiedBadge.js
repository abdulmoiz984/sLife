import React from 'react';
import { COLORS } from '../../globalStyle/Theme';
import Badge from './Badge';
import Icon from './Icon';

const VerifiedBadge = ({ tier, style }) => {
  if (!tier || tier === 'Standard') return null;
  const elite = tier === 'Elite';
  return (
    <Badge
      tone={elite ? 'gold' : 'info'}
      variant="soft"
      size="sm"
      label={elite ? 'Elite Verified' : 'Verified'}
      icon={
        <Icon.Shield
          size={11}
          color={elite ? COLORS.gold : COLORS.verified}
          strokeWidth={2.5}
        />
      }
      style={style}
    />
  );
};

export default VerifiedBadge;
