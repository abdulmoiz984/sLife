import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  confirmPayment,
  initPaymentSheet,
  initStripe,
  presentPaymentSheet,
} from '@stripe/stripe-react-native';
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { Button } from '../../components';
import {
  Badge,
  EmptyState,
  Icon,
  IconButton,
  Overline,
  SectionHeader,
  Surface,
  TopBar,
} from '../../components/slife';
import { COLORS, GRADIENTS, RADIUS } from '../../globalStyle/Theme';
import { queryClient } from '../../api/api';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { useSubscriptionEnabled } from '../../hooks/useSubscriptionEnabled';
import { refreshAppConfig } from '../../helpers/appConfig';
import {
  activateTrial,
  cancelSubscription,
  changeSubscriptionPlan,
  createBillingPortal,
  createPaymentSheet,
  getPackages,
  resumeSubscription,
} from '../../api/subscriptionService';
import {
  PACKAGES_KEY,
  PORTAL_RETURN_URL,
  STRIPE_RETURN_URL,
  SUBSCRIPTION_ME_KEY,
  formatMessageAllowance,
  getPlanChangeConfirmCopy,
  getPlanChangeCtaLabel,
  getMonthlyEquivalentPrice,
  getPlanChangeType,
  getStripePublishableKey,
  invalidateSubscriptionQueries,
  mapPackage,
  openPortalUrl,
  saveStripePublishableKey,
  subscribeCtaLabel,
  unwrapPackages,
  waitForSubscriptionActive,
} from '../../helpers/subscriptionHelpers';
import { showMessage } from '../../utils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 64, 340);
const CARD_GAP = 12;
const SNAP_INTERVAL = CARD_WIDTH + CARD_GAP;

const currencySymbol = currency =>
  !currency || String(currency).toUpperCase() === 'USD' ? '$' : `${currency} `;

const formatMoney = (amount, currency) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  return `${currencySymbol(currency)}${n.toFixed(2).replace(/\.00$/, '')}`;
};

/** Price without the "/mo" or "/yr" suffix. */
const priceOnly = pkg => {
  if (!pkg) return '—';
  if (pkg.formattedPrice) {
    return String(pkg.formattedPrice).replace(/\s*\/\s*(mo|yr)$/i, '');
  }
  return pkg.price != null ? formatMoney(pkg.price, pkg.currency) : '—';
};

const formatDate = value => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatTime = value => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const sameDay = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return sameDay ? `today at ${time}` : `${formatDate(value)} at ${time}`;
};

/** Checked bullet list shared by plan cards and the current-plan card. */
const BulletList = ({ items, style }) => (
  <View style={[styles.bullets, style]}>
    {items.map((item, idx) => (
      <View key={`${item}-${idx}`} style={styles.descRow}>
        <View style={styles.descCheck}>
          <Icon.Check size={11} color={COLORS.primary} strokeWidth={2.5} />
        </View>
        <Typography role="bodyS" color={COLORS.body} style={styles.descText}>
          {item}
        </Typography>
      </View>
    ))}
  </View>
);

const Radio = ({ selected }) => (
  <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
    {selected ? <View style={styles.radioInner} /> : null}
  </View>
);

class SubscriptionErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.log('SubscriptionScreen render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <SafeAreaWrapper edges={['top', 'bottom']} bgColor={COLORS.background}>
        <View style={styles.errorPage}>
          <EmptyState
            tone="danger"
            icon={Icon.CreditCard}
            title="Subscription & Billing"
            body={
              this.state.error?.message ||
              'Unable to display subscription details.'
            }
            action={
              <Button
                label="Go back"
                onPress={() => this.props.navigation.goBack()}
              />
            }
          />
        </View>
      </SafeAreaWrapper>
    );
  }
}

const SubscriptionContent = ({ navigation }) => {
  const [busy, setBusy] = useState(false);
  const [pendingWebhook, setPendingWebhook] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const carouselRef = useRef(null);

  const {
    subscription,
    isSubscribed,
    isLoading: statusLoading,
    refetch: refetchStatus,
  } = useSubscriptionMe();

  const {
    data: packagesResponse,
    isLoading: packagesLoading,
    isError: packagesError,
    refetch: refetchPackages,
  } = useCustomQuery({
    queryKey: PACKAGES_KEY,
    queryFn: getPackages,
  });

  const packages = useMemo(() => {
    return unwrapPackages(packagesResponse)
      .map(mapPackage)
      .filter(Boolean);
  }, [packagesResponse]);

  const currentPackageId = subscription?.package?.id ?? null;

  const selectedPackage = useMemo(() => {
    if (selectedPackageId != null) {
      const found = packages.find(item => item.id === selectedPackageId);
      if (found && (!isSubscribed || found.id !== currentPackageId)) {
        return found;
      }
    }
    // Subscribed users must explicitly pick a plan to change to.
    if (isSubscribed) return null;
    return packages.find(item => item.isCheckoutReady) || packages[0] || null;
  }, [packages, selectedPackageId, isSubscribed, currentPackageId]);

  const displayPackage = useMemo(() => {
    if (!isSubscribed) return selectedPackage;
    const subPkg = subscription?.package;
    const matchedPkg = subPkg?.id
      ? packages.find(item => item.id === subPkg.id)
      : packages[0];
    if (subPkg && matchedPkg) {
      return {
        ...matchedPkg,
        ...subPkg,
        description:
          subPkg.description?.length > 0
            ? subPkg.description
            : matchedPkg.description,
        dailyMessageLimit:
          subPkg.dailyMessageLimit ?? matchedPkg.dailyMessageLimit,
        messageLimitLabel:
          subPkg.messageLimitLabel || matchedPkg.messageLimitLabel,
      };
    }
    return subPkg || matchedPkg || null;
  }, [isSubscribed, subscription, packages, selectedPackage]);

  const messageAllowanceText = useMemo(
    () => formatMessageAllowance(subscription, displayPackage),
    [subscription, displayPackage],
  );

  const otherPackages = useMemo(
    () => (isSubscribed ? packages.filter(item => item.id !== currentPackageId) : []),
    [isSubscribed, packages, currentPackageId],
  );

  const allowance = useMemo(() => {
    const ma = subscription?.messageAllowance;
    if (!ma) return null;
    if (ma.unlimited || ma.limit != null) return ma;
    return null;
  }, [subscription]);

  const allowancePercent = useMemo(() => {
    if (!allowance || allowance.unlimited || !allowance.limit) return 0;
    const used =
      allowance.remaining != null
        ? allowance.limit - allowance.remaining
        : allowance.used;
    return Math.min(100, Math.max(0, Math.round((used / allowance.limit) * 100)));
  }, [allowance]);

  const statusLine = useMemo(() => {
    if (!subscription) return null;
    if (subscription.onGracePeriod) {
      const date = formatDate(subscription.endsAt);
      return date ? `Access ends ${date}` : 'Cancels at period end';
    }
    if (subscription.onTrial) {
      const date = formatDate(subscription.trialEndsAt);
      return date ? `Free trial ends ${date}` : 'Free trial active';
    }
    return 'Renews automatically';
  }, [subscription]);

  const statusTone = subscription?.onGracePeriod
    ? 'warning'
    : subscription?.onTrial
      ? 'info'
      : 'success';

  const loading = statusLoading || packagesLoading;

  const { mutateAsync: runCancel, isPending: cancelling } = useCustomMutation({
    mutationFn: cancelSubscription,
  });
  const { mutateAsync: runResume, isPending: resuming } = useCustomMutation({
    mutationFn: resumeSubscription,
  });
  const { mutateAsync: runPortal, isPending: openingPortal } = useCustomMutation({
    mutationFn: () => createBillingPortal(PORTAL_RETURN_URL),
  });
  const { mutateAsync: runChangePlan, isPending: changingPlan } =
    useCustomMutation({
      mutationFn: changeSubscriptionPlan,
    });

  const refreshStatus = async () => {
    await Promise.allSettled([
      invalidateSubscriptionQueries(),
      refetchStatus(),
      refetchPackages(),
    ]);
  };

  const handleSelectPackage = (pkg, index) => {
    if (!pkg.isCheckoutReady) return;
    if (isSubscribed) {
      if (pkg.id === currentPackageId) return;
      // Tap again to deselect in the plan-change list.
      setSelectedPackageId(prev => (prev === pkg.id ? null : pkg.id));
      return;
    }
    setSelectedPackageId(pkg.id);
    carouselRef.current?.scrollTo({
      x: index * SNAP_INTERVAL,
      animated: true,
    });
  };

  const onMomentumScrollEnd = e => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SNAP_INTERVAL);
    const candidate = packages[index];
    if (
      candidate &&
      candidate.isCheckoutReady &&
      (!isSubscribed || candidate.id !== currentPackageId)
    ) {
      setSelectedPackageId(candidate.id);
    }
  };

  const subscribe = async () => {
    if (!selectedPackage?.id || !selectedPackage.isCheckoutReady || busy) return;

    setBusy(true);
    setPendingWebhook(false);
    try {
      const response = await createPaymentSheet(selectedPackage.id);
      const sheet = response?.payment_sheet;
      if (!sheet?.intent_client_secret || !sheet?.publishable_key) {
        throw new Error(response?.message || 'Unable to initialize payment.');
      }

      const merchantId = sheet.merchant_identifier || 'merchant.com.slife';
      saveStripePublishableKey(sheet.publishable_key);

      await initStripe({
        publishableKey: sheet.publishable_key,
        merchantIdentifier: merchantId,
        urlScheme: 'slife',
      });

      const clientSecret =
        sheet.intent_type === 'payment'
          ? { paymentIntentClientSecret: sheet.intent_client_secret }
          : { setupIntentClientSecret: sheet.intent_client_secret };

      const sheetParams = {
        merchantDisplayName: 'S-Life',
        customerId: sheet.customer_id,
        customerSessionClientSecret: sheet.customer_session_client_secret,
        returnURL: STRIPE_RETURN_URL,
        allowsDelayedPaymentMethods: false,
        applePay: {
          merchantCountryCode: 'US',
        },
        ...clientSecret,
      };

      let { error: setupError } = await initPaymentSheet(sheetParams);
      if (setupError && setupError.message?.includes('merchantIdentifier')) {
        delete sheetParams.applePay;
        const fallback = await initPaymentSheet(sheetParams);
        setupError = fallback.error;
      }
      if (setupError) throw new Error(setupError.message);

      const { error: paymentError } = await presentPaymentSheet();
      if (paymentError?.code === 'Canceled') return;
      if (paymentError) throw new Error(paymentError.message);

      if (sheet.requires_subscription_activation && sheet.setup_intent_id) {
        await activateTrial(selectedPackage.id, sheet.setup_intent_id);
      }

      const active = await waitForSubscriptionActive();
      if (!active?.isSubscribed) setPendingWebhook(true);
      await refreshStatus();
    } catch (error) {
      showMessage({
        type: 'danger',
        message:
          error?.response?.data?.message ||
          error?.response?.data?.errors?.package_id?.[0] ||
          error?.message ||
          'Checkout failed. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  const executeChangePlan = async targetPkg => {
    if (!targetPkg?.id || busy || changingPlan) return;
    setBusy(true);
    try {
      const response = await runChangePlan(targetPkg.id);

      if (response?.requires_action && response?.payment_intent_client_secret) {
        // Server-provided key only: change-plan response, else the key saved
        // from this device's last POST /subscriptions/payment-sheet.
        const pubKey =
          response?.publishable_key ||
          response?.payment_sheet?.publishable_key ||
          subscription?.raw?.publishable_key ||
          getStripePublishableKey();
        if (!pubKey) {
          throw new Error(
            'Your plan was changed, but your bank needs extra verification. Open Payment methods & invoices to complete the payment.',
          );
        }
        saveStripePublishableKey(pubKey);
        await initStripe({
          publishableKey: pubKey,
          merchantIdentifier: 'merchant.com.slife',
          urlScheme: 'slife',
        });
        const { error: confirmError } = await confirmPayment(
          response.payment_intent_client_secret,
        );
        if (confirmError) {
          throw new Error(
            confirmError.message ||
            'Additional payment confirmation could not be completed.',
          );
        }
      } else if (response?.subscription) {
        queryClient.setQueryData(SUBSCRIPTION_ME_KEY, response);
      }

      setSelectedPackageId(null);
      await refreshStatus();
      showMessage({
        type: 'success',
        message: response?.message || 'Subscription plan updated.',
      });
    } catch (error) {
      await refreshStatus();
      showMessage({
        type: 'danger',
        message:
          error?.response?.data?.errors?.package_id?.[0] ||
          error?.response?.data?.errors?.subscription?.[0] ||
          error?.response?.data?.message ||
          error?.message ||
          'Could not change subscription plan. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  const confirmChangePlan = () => {
    if (
      !selectedPackage?.id ||
      !selectedPackage.isCheckoutReady ||
      selectedPackage.id === currentPackageId ||
      busy ||
      changingPlan
    ) {
      return;
    }
    const changeType = getPlanChangeType(displayPackage, selectedPackage);
    const title = getPlanChangeCtaLabel(displayPackage, selectedPackage);
    const copy = getPlanChangeConfirmCopy(changeType);
    const actionLabel =
      changeType === 'upgrade'
        ? 'Upgrade'
        : changeType === 'downgrade'
          ? 'Downgrade'
          : 'Switch plan';

    Alert.alert(title, copy, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: actionLabel,
        onPress: () => executeChangePlan(selectedPackage),
      },
    ]);
  };

  const manageBilling = async () => {
    try {
      const response = await runPortal();
      const url =
        response?.portal_url ||
        response?.url ||
        response?.data?.portal_url;
      if (!url) throw new Error('Billing portal unavailable.');
      await openPortalUrl(url);
    } catch (error) {
      showMessage({
        type: 'danger',
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Could not open billing.',
      });
    }
  };

  const resume = async () => {
    try {
      await runResume();
      await refreshStatus();
    } catch (error) {
      showMessage({
        type: 'danger',
        message: error?.response?.data?.message || 'Could not resume subscription.',
      });
    }
  };

  const cancel = () => {
    Alert.alert(
      'Cancel subscription',
      'You will keep access until the end of the current billing period.',
      [
        { text: 'Keep plan', style: 'cancel' },
        {
          text: 'Cancel plan',
          style: 'destructive',
          onPress: async () => {
            try {
              await runCancel();
              await refreshStatus();
            } catch (error) {
              showMessage({
                type: 'danger',
                message:
                  error?.response?.data?.message ||
                  'Could not cancel subscription.',
              });
            }
          },
        },
      ],
    );
  };

  const canChangePlan =
    !!selectedPackage?.id &&
    selectedPackage.isCheckoutReady &&
    selectedPackage.id !== currentPackageId &&
    !busy &&
    !changingPlan;

  const badge = subscription?.onGracePeriod
    ? 'Cancelling'
    : subscription?.onTrial
      ? 'On trial'
      : 'Subscribed';

  return (
    <SafeAreaWrapper edges={['top', 'bottom']} bgColor={COLORS.background}>
      <TopBar
        overline="Membership"
        title="Subscription & Billing"
        right={
          <IconButton
            icon={Icon.Close}
            variant="filled"
            accessibilityLabel="Close"
            onPress={() => navigation.goBack()}
          />
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Overline color={COLORS.gold}>S-Life Premium</Overline>
        <Typography role="displayXL" color={COLORS.foreground} mT={8}>
          {isSubscribed ? 'Your membership' : 'Unlock full access'}
        </Typography>
        <Typography role="body" color={COLORS.body} mT={10} style={styles.lead}>
          {isSubscribed
            ? 'Manage your plan, billing and daily message allowance.'
            : 'Swipe and choose the plan that fits your networking goals.'}
        </Typography>

        {isSubscribed ? (
          <>
            {subscription?.onGracePeriod ? (
              <Surface variant="warning" style={styles.noticeBanner}>
                <Typography role="titleM" color={COLORS.foreground}>
                  Your plan is set to end
                </Typography>
                <Typography role="caption" color={COLORS.body} mT={6}>
                  You keep full access until{' '}
                  {formatDate(subscription.endsAt) || 'the end of this billing period'}.
                  Resume anytime before then to keep your membership.
                </Typography>
                <View style={styles.noticeAction}>
                  <Button
                    type="secondary"
                    size="sm"
                    full={false}
                    label="Resume subscription"
                    disabled={resuming}
                    loader={resuming}
                    onPress={resume}
                  />
                </View>
              </Surface>
            ) : null}

            {/* Current plan */}
            <Surface
              variant="raised"
              padding={false}
              radius={RADIUS.xl}
              style={styles.currentCard}>
              <LinearGradient
                pointerEvents="none"
                colors={GRADIENTS.premium}
                style={styles.currentBand}
              />
              <View style={styles.currentInner}>
                <View style={styles.currentHeader}>
                  <View style={styles.flex1}>
                    <Overline color={COLORS.gold}>Current plan</Overline>
                    <Typography
                      role="displayM"
                      color={COLORS.foreground}
                      numberOfLines={1}
                      mT={4}>
                      {displayPackage?.name || 'S-Life Membership'}
                    </Typography>
                  </View>
                  <Badge tone={statusTone} variant="soft" dot label={badge} />
                </View>

                <View style={styles.currentPriceRow}>
                  <Typography role="numeral" color={COLORS.foreground}>
                    {priceOnly(displayPackage)}
                  </Typography>
                  <Typography role="caption" color={COLORS.mute}>
                    {displayPackage?.billingCycle === 'yearly' ? '/ year' : '/ month'}
                  </Typography>
                </View>

                {statusLine ? (
                  <Typography role="caption" color={COLORS.body} mT={4}>
                    {statusLine}
                  </Typography>
                ) : null}

                {allowance ? (
                  <Surface variant="sunken" padding={14} radius={RADIUS.lg} style={styles.allowanceBox}>
                    <View style={styles.allowanceHeader}>
                      <Typography role="label" color={COLORS.textTertiary}>
                        Daily messages
                      </Typography>
                      <Typography role="numeralS" color={COLORS.foreground}>
                        {allowance.unlimited
                          ? 'Unlimited'
                          : allowance.remaining != null
                            ? `${allowance.remaining} of ${allowance.limit} left`
                            : `${allowance.limit} per day`}
                      </Typography>
                    </View>
                    {!allowance.unlimited && allowance.limit > 0 ? (
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${allowancePercent}%` },
                            allowancePercent >= 90 && styles.progressFillWarn,
                          ]}
                        />
                      </View>
                    ) : null}
                    {allowance.resetsAt ? (
                      <Typography role="micro" color={COLORS.mute} mT={8}>
                        Resets {formatTime(allowance.resetsAt)}
                      </Typography>
                    ) : null}
                  </Surface>
                ) : messageAllowanceText ? (
                  <Surface variant="sunken" padding={14} radius={RADIUS.lg} style={styles.allowanceBox}>
                    <Typography role="caption" color={COLORS.body}>
                      {messageAllowanceText}
                    </Typography>
                  </Surface>
                ) : null}

                {subscription?.paymentMethod?.lastFour ? (
                  <View style={styles.paymentRow}>
                    <Icon.CreditCard size={18} color={COLORS.body} />
                    <Badge
                      size="sm"
                      tone="neutral"
                      label={String(subscription.paymentMethod.type || 'card')}
                    />
                    <Typography role="bodyS" color={COLORS.foreground}>
                      •••• {subscription.paymentMethod.lastFour}
                    </Typography>
                  </View>
                ) : null}

                {displayPackage?.description?.length > 0 ? (
                  <BulletList
                    items={displayPackage.description}
                    style={styles.currentBullets}
                  />
                ) : null}
              </View>
            </Surface>

            {/* Change plan */}
            {otherPackages.length > 0 ? (
              <View style={styles.section}>
                <SectionHeader size="md" title="Change plan" mB={6} />
                <Typography role="caption" color={COLORS.mute} mB={14}>
                  Changes apply immediately. Stripe prorates the difference.
                </Typography>

                {otherPackages.map(item => {
                  const isSelected = selectedPackage?.id === item.id;
                  const unavailable = !item.isCheckoutReady;
                  const changeType = getPlanChangeType(displayPackage, item);
                  const delta =
                    getMonthlyEquivalentPrice(item) -
                    getMonthlyEquivalentPrice(displayPackage);
                  const deltaText = unavailable
                    ? 'Currently unavailable'
                    : changeType === 'upgrade'
                      ? `+${formatMoney(delta, item.currency)} / mo`
                      : changeType === 'downgrade'
                        ? `Save ${formatMoney(Math.abs(delta), item.currency)} / mo`
                        : 'Same monthly price';

                  return (
                    <Surface
                      key={item.id}
                      variant="raised"
                      disabled={unavailable}
                      onPress={() => handleSelectPackage(item)}
                      style={[
                        styles.planRow,
                        isSelected && styles.planRowSelected,
                        unavailable && styles.disabledCard,
                      ]}>
                      <View style={styles.planRowTop}>
                        <Radio selected={isSelected} />

                        <View style={styles.flex1}>
                          <View style={styles.planNameRow}>
                            <Typography
                              role="titleM"
                              color={COLORS.foreground}
                              numberOfLines={1}
                              style={styles.planName}>
                              {item.name}
                            </Typography>
                            {!unavailable ? (
                              <Badge
                                size="sm"
                                tone={
                                  changeType === 'upgrade'
                                    ? 'primary'
                                    : changeType === 'downgrade'
                                      ? 'success'
                                      : 'neutral'
                                }
                                icon={
                                  changeType === 'upgrade' ? (
                                    <Icon.ArrowUp size={10} color={COLORS.primary} strokeWidth={2.5} />
                                  ) : changeType === 'downgrade' ? (
                                    <Icon.ArrowDown size={10} color={COLORS.success} strokeWidth={2.5} />
                                  ) : null
                                }
                                label={
                                  changeType === 'upgrade'
                                    ? 'Upgrade'
                                    : changeType === 'downgrade'
                                      ? 'Downgrade'
                                      : 'Switch'
                                }
                              />
                            ) : null}
                          </View>
                          <Typography
                            role="caption"
                            color={
                              changeType === 'downgrade' && !unavailable
                                ? COLORS.success
                                : COLORS.mute
                            }
                            mT={3}>
                            {deltaText}
                          </Typography>
                          {item.messageLimitLabel ? (
                            <Typography role="micro" color={COLORS.mute} mT={3}>
                              {item.messageLimitLabel}
                            </Typography>
                          ) : null}
                        </View>

                        <View style={styles.planPriceCol}>
                          <Typography role="numeralS" color={COLORS.foreground} size={16}>
                            {priceOnly(item)}
                          </Typography>
                          <Typography role="micro" color={COLORS.mute}>
                            {item.billingCycle === 'yearly' ? 'per year' : 'per month'}
                          </Typography>
                        </View>
                      </View>

                      {isSelected && item.description?.length > 0 ? (
                        <BulletList
                          items={item.description}
                          style={styles.planBullets}
                        />
                      ) : null}
                    </Surface>
                  );
                })}
              </View>
            ) : null}

            {/* Actions */}
            {otherPackages.length > 0 ? (
              <Button
                size="lg"
                label={
                  selectedPackage
                    ? getPlanChangeCtaLabel(displayPackage, selectedPackage)
                    : 'Select a plan to change'
                }
                disabled={!canChangePlan}
                loader={busy || changingPlan}
                onPress={confirmChangePlan}
                mt={8}
              />
            ) : null}

            <Button
              type={otherPackages.length > 0 ? 'outline' : 'primary'}
              size="lg"
              label="Payment methods & invoices"
              icon={
                <Icon.CreditCard
                  size={16}
                  color={
                    otherPackages.length > 0
                      ? COLORS.foreground
                      : COLORS.primaryForeground
                  }
                />
              }
              disabled={openingPortal}
              loader={openingPortal}
              onPress={manageBilling}
              mt={12}
            />

            {!subscription?.onGracePeriod ? (
              <View style={styles.linkRow}>
                <Button
                  type="ghost"
                  size="sm"
                  full={false}
                  label={cancelling ? 'Cancelling…' : 'Cancel subscription'}
                  textColor={COLORS.destructive}
                  disabled={cancelling}
                  onPress={cancel}
                />
              </View>
            ) : null}
          </>
        ) : (
          <>
            {/* Paywall carousel */}
            <View style={styles.carouselContainer}>
              <ScrollView
                ref={carouselRef}
                horizontal
                pagingEnabled={false}
                snapToInterval={SNAP_INTERVAL}
                snapToAlignment="start"
                decelerationRate="fast"
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselScrollContent}
                onMomentumScrollEnd={onMomentumScrollEnd}>
                {packages.map((item, index) => {
                  const isSelected = selectedPackage?.id === item.id;
                  const hasTrial = item.trialDays > 0;
                  return (
                    <Surface
                      key={item.id}
                      variant="raised"
                      radius={RADIUS.xl}
                      sheen={isSelected}
                      disabled={!item.isCheckoutReady}
                      onPress={() => handleSelectPackage(item, index)}
                      style={[
                        styles.carouselCard,
                        isSelected && styles.selectedCard,
                        !item.isCheckoutReady && styles.disabledCard,
                      ]}>
                      <View style={styles.selectableCardHeader}>
                        <View style={styles.radioAndTitle}>
                          <Radio selected={isSelected} />
                          <Typography
                            role="titleM"
                            color={COLORS.foreground}
                            numberOfLines={1}
                            style={styles.selectableCardName}>
                            {item.name}
                          </Typography>
                        </View>
                        {hasTrial ? (
                          <Badge tone="gold" size="sm" label={`${item.trialDays}-day trial`} />
                        ) : !item.isCheckoutReady ? (
                          <Badge tone="neutral" size="sm" label="Unavailable" />
                        ) : null}
                      </View>

                      <View style={styles.priceRow}>
                        <Typography role="numeral" color={COLORS.foreground}>
                          {priceOnly(item)}
                        </Typography>
                        <Typography role="caption" color={COLORS.mute}>
                          {item.billingCycle === 'yearly' ? ' / year' : ' / month'}
                        </Typography>
                      </View>

                      {item.messageLimitLabel ? (
                        <Typography role="caption" color={COLORS.body} mT={6}>
                          {item.messageLimitLabel}
                        </Typography>
                      ) : null}

                      {item.description?.length > 0 ? (
                        <BulletList items={item.description} style={styles.packageBullets} />
                      ) : null}
                    </Surface>
                  );
                })}
              </ScrollView>

              {packages.length > 1 ? (
                <View style={styles.paginationDots}>
                  {packages.map((item, index) => (
                    <Pressable
                      key={item.id}
                      hitSlop={8}
                      onPress={() => handleSelectPackage(item, index)}
                      style={[
                        styles.dot,
                        selectedPackage?.id === item.id && styles.activeDot,
                      ]}
                    />
                  ))}
                </View>
              ) : null}

              {!packages.length && loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color={COLORS.primary} />
                  <Typography role="caption" color={COLORS.mute}>
                    Loading packages…
                  </Typography>
                </View>
              ) : null}

              {!packages.length && packagesError ? (
                <Typography role="caption" color={COLORS.destructive} mT={12}>
                  Package details could not be loaded. Tap Refresh status.
                </Typography>
              ) : null}
            </View>

            {pendingWebhook ? (
              <Typography role="caption" color={COLORS.warning} mB={12}>
                Payment received. Activation is pending; refresh again shortly.
              </Typography>
            ) : null}

            <Button
              size="lg"
              label={selectedPackage ? subscribeCtaLabel(selectedPackage) : 'Select a package'}
              disabled={!selectedPackage?.id || !selectedPackage.isCheckoutReady || busy}
              loader={busy}
              onPress={subscribe}
            />
            <Typography role="micro" color={COLORS.mute} textAlign="center" mT={12}>
              Accepts Credit/Debit Cards, Apple Pay & Cash App
            </Typography>
          </>
        )}

        <View style={styles.refreshRow}>
          <Button
            type="ghost"
            size="sm"
            full={false}
            label="Refresh status"
            textColor={COLORS.mute}
            icon={<Icon.Refresh size={14} color={COLORS.mute} />}
            onPress={refreshStatus}
          />
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
};

const SubscriptionUnavailable = ({ navigation }) => (
  <SafeAreaWrapper edges={['top', 'bottom']} bgColor={COLORS.background}>
    <View style={styles.errorPage}>
      <EmptyState
        icon={Icon.Lock}
        title="Membership unavailable"
        body="Membership is temporarily unavailable. Please check back later."
        action={<Button label="Go back" onPress={() => navigation.goBack()} />}
      />
    </View>
  </SafeAreaWrapper>
);

const SubscriptionScreen = props => {
  const { subscriptionEnabled } = useSubscriptionEnabled();

  // Re-check GET /config every time the screen opens.
  useEffect(() => {
    refreshAppConfig();
  }, []);

  if (!subscriptionEnabled) {
    return <SubscriptionUnavailable navigation={props.navigation} />;
  }

  return (
    <SubscriptionErrorBoundary navigation={props.navigation}>
      <SubscriptionContent {...props} />
    </SubscriptionErrorBoundary>
  );
};

export default SubscriptionScreen;

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  lead: {
    maxWidth: 340,
  },
  errorPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  flex1: {
    flex: 1,
    minWidth: 0,
  },
  noticeBanner: {
    marginTop: 24,
  },
  noticeAction: {
    marginTop: 14,
  },
  currentCard: {
    marginTop: 24,
    overflow: 'hidden',
    borderColor: COLORS.goldBorder,
  },
  currentBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
  },
  currentInner: {
    padding: 20,
  },
  currentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  currentPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 18,
  },
  allowanceBox: {
    marginTop: 18,
  },
  allowanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  progressTrack: {
    height: 6,
    marginTop: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.hairlineStrong,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
  },
  progressFillWarn: {
    backgroundColor: COLORS.warning,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },
  bullets: {
    gap: 10,
  },
  currentBullets: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  descRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  descCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  descText: {
    flex: 1,
    minWidth: 0,
  },
  section: {
    marginTop: 28,
  },
  planRow: {
    marginBottom: 12,
  },
  planRowSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryTint,
  },
  disabledCard: {
    opacity: 0.55,
  },
  planRowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  planNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  planName: {
    flexShrink: 1,
  },
  planPriceCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  planBullets: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  linkRow: {
    alignItems: 'center',
    marginTop: 8,
  },
  carouselContainer: {
    marginTop: 24,
    marginBottom: 20,
  },
  carouselScrollContent: {
    paddingRight: 24,
    paddingVertical: 6,
  },
  carouselCard: {
    width: CARD_WIDTH,
    marginRight: CARD_GAP,
    padding: 20,
  },
  selectedCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceOverlay,
  },
  selectableCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  radioAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  selectableCardName: {
    flexShrink: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 18,
  },
  packageBullets: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  paginationDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.hairlineStrong,
  },
  activeDot: {
    width: 22,
    backgroundColor: COLORS.primary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 24,
  },
  refreshRow: {
    alignItems: 'center',
    marginTop: 20,
  },
});
