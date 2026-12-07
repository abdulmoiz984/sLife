import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Typography } from '../../atomComponents';
import Button from '../customButtons/Button';
import { Badge, Icon, Overline, ShimmerBlock, Surface } from '../slife';
import { COLORS, GRADIENTS, RADIUS } from '../../globalStyle/Theme';
import { useSubscriptionEnabled } from '../../hooks/useSubscriptionEnabled';
import { SUBSCRIPTION_UNAVAILABLE_MESSAGE } from '../../helpers/appConfig';

/**
 * In-context premium preview. It never receives or renders protected data;
 * shimmer blocks only demonstrate the shape of the feature being unlocked.
 *
 * When GET /config → subscription_enabled is false, all purchase copy and the
 * unlock CTA are hidden.
 */
const PremiumGate = ({
  title,
  description,
  eyebrow = 'Premium feature',
  cta = 'Unlock with Premium',
  onUnlock,
  compact = false,
}) => {
  const { subscriptionEnabled } = useSubscriptionEnabled();

  return (
    <View style={[styles.wrap, compact && styles.compactWrap]}>
      <Surface variant="raised" padding={false} style={styles.card}>
        <LinearGradient
          pointerEvents="none"
          colors={GRADIENTS.premium}
          style={styles.band}
        />
        <View style={styles.preview} pointerEvents="none">
          <ShimmerBlock height={compact ? 44 : 64} borderRadius={RADIUS.md} />
          <ShimmerBlock height={10} width="70%" style={styles.previewLine} />
          <ShimmerBlock height={10} width="46%" />
          <View style={styles.previewVeil}>
            <View style={styles.lock}>
              <Icon.Lock size={22} color={COLORS.gold} />
            </View>
          </View>
        </View>

        <View style={styles.copy}>
          <Badge
            tone={subscriptionEnabled ? 'gold' : 'neutral'}
            variant="soft"
            icon={
              <Icon.Lock
                size={11}
                color={subscriptionEnabled ? COLORS.gold : COLORS.body}
              />
            }
            label={subscriptionEnabled ? eyebrow : 'Not available'}
            style={styles.badge}
          />
          <Typography
            role={compact ? 'displayM' : 'displayL'}
            color={COLORS.foreground}
            textAlign="center"
            mT={14}
          >
            {subscriptionEnabled ? title : 'This feature is unavailable'}
          </Typography>
          <Typography
            role="bodyS"
            color={COLORS.body}
            textAlign="center"
            mT={10}
            style={styles.description}
          >
            {subscriptionEnabled
              ? description
              : `${SUBSCRIPTION_UNAVAILABLE_MESSAGE} Please check back later.`}
          </Typography>

          {subscriptionEnabled ? (
            <>
              <View style={styles.cta}>
                <Button label={cta} onPress={onUnlock} />
              </View>
              <Overline
                color={COLORS.textTertiary}
                textAlign="center"
                style={styles.note}
              >
                Trial and grace-period access included
              </Overline>
            </>
          ) : null}
        </View>
      </Surface>
    </View>
  );
};

export default PremiumGate;

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  compactWrap: {
    paddingTop: 16,
  },
  card: {
    overflow: 'hidden',
    borderRadius: RADIUS.xl,
    borderColor: COLORS.goldBorder,
  },
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  preview: {
    margin: 16,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.lg,
    padding: 14,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  previewLine: {
    marginTop: 12,
    marginBottom: 8,
  },
  previewVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.scrimSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lock: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
  },
  badge: {
    alignSelf: 'center',
  },
  description: {
    maxWidth: 320,
  },
  cta: {
    width: '100%',
    marginTop: 22,
  },
  note: {
    marginTop: 12,
  },
});
