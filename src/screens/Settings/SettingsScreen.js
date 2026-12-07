import React, { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { useDispatch } from 'react-redux';
//------------------
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { AppLogo, ScreenOverlayLoader } from '../../components';
import {
  Badge,
  Icon,
  ListRow,
  Overline,
  SectionHeader,
  Surface,
  TopBar,
} from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { BRAND } from '../../constants';
import { logout, deleteAccount } from '../../api/authService';
import { handleLogout } from '../../redux/slices/appSlice';
import { queryClient } from '../../api/api';
import { showMessage } from '../../utils';
import { unregisterCurrentPushToken } from '../../api/pushService';
import { disconnectEcho } from '../../helpers/echoClient';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { subscriptionSettingsHint } from '../../helpers/subscriptionHelpers';
import { useSubscriptionEnabled } from '../../hooks/useSubscriptionEnabled';

const SettingsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [loggingOut, setLoggingOut] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const busy = loggingOut || deleting;
  const { subscription } = useSubscriptionMe();
  const { subscriptionEnabled } = useSubscriptionEnabled();

  const sections = useMemo(
    () => [
      {
        label: 'Account',
        items: [
          { label: 'Edit Profile', to: 'ProfileSetupScreen', icon: Icon.User },
          { label: 'Education', to: 'EducationsScreen', icon: Icon.Doc },
        ],
      },
      // Hidden entirely when GET /config → subscription_enabled is false.
      ...(subscriptionEnabled
        ? [
            {
              label: 'Membership',
              items: [
                {
                  label: 'Subscription & Billing',
                  hint: subscriptionSettingsHint(subscription),
                  to: 'SubscriptionScreen',
                  icon: Icon.CreditCard,
                },
              ],
            },
          ]
        : []),
      {
        label: `About ${BRAND.name}`,
        items: [
          { label: 'Website', url: BRAND.websiteUrl, icon: Icon.Globe },
          { label: 'Terms of Use', url: BRAND.termsUrl, icon: Icon.Doc },
          { label: 'Privacy Policy', url: BRAND.privacyUrl, icon: Icon.Shield },
          {
            label: `Contact ${BRAND.name}`,
            url: BRAND.contactUrl,
            icon: Icon.Message,
          },
        ],
      },
      {
        label: '',
        items: [
          { label: 'Log Out', danger: true, action: 'logout' },
          { label: 'Delete Account', danger: true, action: 'delete' },
        ],
      },
    ],
    [subscription, subscriptionEnabled],
  );

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      try {
        await unregisterCurrentPushToken();
      } catch (err) {
        console.log('🚀 ~ push unregister err:', err?.response?.data || err);
      }
      await logout();
    } catch (err) {
      console.log('🚀 ~ logout err:', err?.response?.data || err);
    } finally {
      clearSessionAndExit('Logged out successfully.');
      setLoggingOut(false);
    }
  };

  /** Clear local auth token / cached user / realtime, then go to login. */
  const clearSessionAndExit = message => {
    queryClient.clear();
    disconnectEcho();
    dispatch(handleLogout());
    showMessage({ type: 'success', message });
    navigation.reset({ index: 0, routes: [{ name: 'LoginScreen' }] });
  };

  // DELETE /account — backend revokes Sanctum + push tokens and cancels any
  // active subscription, so no separate logout / push-unregister call needed.
  const performDeleteAccount = async () => {
    if (busy) return;
    setDeleting(true);
    try {
      const res = await deleteAccount();
      setDeleting(false);
      clearSessionAndExit(res?.message || 'Account deleted successfully.');
    } catch (err) {
      console.log('🚀 ~ delete account err:', err?.response?.data || err);
      setDeleting(false);
      // 401 is handled globally in api.js (token invalid → login).
      if (err?.response?.status !== 401) {
        showMessage({
          type: 'danger',
          message:
            err?.response?.data?.message ||
            'Could not delete your account. Please try again.',
        });
      }
    }
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This will delete your S-Life account, sign you out on all devices and cancel any active subscription.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: performDeleteAccount },
      ],
      { cancelable: true },
    );
  };

  const onItem = item => {
    if (item.action === 'logout') {
      performLogout();
      return;
    }
    if (item.action === 'delete') {
      confirmDeleteAccount();
      return;
    }
    if (item.url) {
      Linking.openURL(item.url).catch(() =>
        showMessage({ type: 'danger', message: 'Could not open this link.' }),
      );
      return;
    }
    if (!item.to) return;
    navigation.navigate(item.to);
  };

  const rowLabel = it => {
    if (it.action === 'logout' && loggingOut) return 'Logging out…';
    if (it.action === 'delete' && deleting) return 'Deleting account…';
    return it.label;
  };

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar
        overline="Configuration"
        title="Settings"
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((s, i) => (
          <View key={i} style={styles.section}>
            {!!s.label && <SectionHeader size="sm" title={s.label} mB={8} />}
            <Surface variant="outline" padding={false} style={styles.list}>
              {s.items.map((it, index) => {
                const IconComponent = it.icon;
                return (
                  <ListRow
                    key={it.label}
                    divider={index < s.items.length - 1}
                    title={rowLabel(it)}
                    danger={it.danger}
                    disabled={!!it.action && busy}
                    onPress={() => onItem(it)}
                    leading={
                      IconComponent ? (
                        <View style={styles.rowIcon}>
                          <IconComponent size={17} color={COLORS.body} />
                        </View>
                      ) : null
                    }
                    trailing={
                      <>
                        {!!it.hint && (
                          <Badge size="sm" tone="neutral" label={it.hint} />
                        )}
                        {!it.danger && (
                          <Icon.Chevron size={16} color={COLORS.mute} />
                        )}
                      </>
                    }
                  />
                );
              })}
            </Surface>
          </View>
        ))}
        <View style={styles.footer}>
          <AppLogo size={28} />
          <Overline color={COLORS.textTertiary} textAlign="center" mT={10}>
            {BRAND.name} · {BRAND.tagline}
          </Overline>
          <Typography
            role="micro"
            color={COLORS.mute}
            textAlign="center"
            mT={6}
          >
            Version 1.0
          </Typography>
        </View>
      </ScrollView>
      <ScreenOverlayLoader visible={busy} />
    </SafeAreaWrapper>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  section: { marginTop: 20 },
  list: { overflow: 'hidden' },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: 36,
    marginBottom: 16,
  },
});
