import React, { useCallback, useEffect, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
//------------------
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { Button } from '../../components';
import {
  EmptyState,
  FullProfileView,
  Icon,
  IconButton,
  Overline,
  Surface,
} from '../../components/slife';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import { mapOwnProfile } from '../../helpers/memberMapper';
import { useCustomQuery } from '../../query/useCustomQuery';
import { getProfile } from '../../api/profileService';
import { setProfile } from '../../redux/slices/appSlice';
import { useTabBarInset } from '../../navigation/tabBarMetrics';

const membershipCopy = person => {
  const badge = person?.verificationBadgeLabel || person?.tier;
  if (person?.tier === 'Elite') {
    return `You are ${
      badge || 'Elite Verified'
    }. Your profile is open to every kind of professional.`;
  }
  if (person?.tier === 'Verified') {
    return `You are ${
      badge || 'Verified'
    }. Keep your profile complete to unlock more matches.`;
  }
  if (person?.raw?.verification_submitted_at || person?.profileCompleted) {
    return 'Your profile is submitted. Verification is pending review.';
  }
  return 'Complete your profile and submit for verification to get a badge.';
};

const MeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const tabInset = useTabBarInset();
  const user = useSelector(state => state.app.user);
  const cachedProfile = useSelector(state => state.app.profile);

  const { data, isLoading, isError, refetch, isFetching } = useCustomQuery({
    queryKey: ['profile', 'me'],
    queryFn: getProfile,
    placeholderData: cachedProfile
      ? { success: true, profile: cachedProfile }
      : undefined,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (data?.profile) {
      dispatch(setProfile(data.profile));
    }
  }, [data?.profile, dispatch]);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const person = useMemo(
    () => mapOwnProfile(data?.profile || cachedProfile, user),
    [data?.profile, cachedProfile, user],
  );

  if (isLoading && !person) {
    return (
      <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      </SafeAreaWrapper>
    );
  }

  if (isError || !person) {
    return (
      <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
        <View style={styles.center}>
          <EmptyState
            tone="danger"
            icon={Icon.User}
            title="Could not load your profile"
            action={
              <Button
                type="outline"
                size="sm"
                full={false}
                label="Retry"
                onPress={() => refetch()}
              />
            }
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  const elite = person.tier === 'Elite';

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <FullProfileView
        person={person}
        showCompletion
        contentBottomInset={tabInset}
        headerActions={
          <IconButton
            icon={Icon.Settings}
            variant="glass"
            accessibilityLabel="Settings"
            onPress={() => navigation.getParent()?.navigate('SettingsScreen')}
            style={styles.settingsBtn}
          />
        }
        actions={
          <View style={styles.actions}>
            {isFetching && !isLoading ? (
              <ActivityIndicator
                color={COLORS.mute}
                style={styles.refreshSpinner}
              />
            ) : null}
            <Surface
              variant={elite ? 'gold' : 'tinted'}
              radius={RADIUS.lg}
              shadow={false}
              style={styles.memberCard}
            >
              <View
                style={[styles.shieldIconBox, elite && styles.shieldIconGold]}
              >
                {elite ? (
                  <Icon.Crown size={16} color={COLORS.gold} strokeWidth={2} />
                ) : (
                  <Icon.Check
                    size={16}
                    color={COLORS.primary}
                    strokeWidth={2.5}
                  />
                )}
              </View>
              <View style={styles.memberCopy}>
                <Overline color={elite ? COLORS.gold : COLORS.primary}>
                  Membership status
                </Overline>
                <Typography role="caption" color={COLORS.foreground} mT={4}>
                  {membershipCopy(person)}
                </Typography>
              </View>
            </Surface>

            <View style={styles.btnRow}>
              <View style={styles.btnCol}>
                <Button
                  label="Edit profile"
                  onPress={() =>
                    navigation.getParent()?.navigate('ProfileSetupScreen')
                  }
                />
              </View>
              <View style={styles.btnCol}>
                <Button
                  type="outline"
                  label="Education"
                  textColor={COLORS.foreground}
                  onPress={() =>
                    navigation.getParent()?.navigate('EducationsScreen')
                  }
                />
              </View>
            </View>
          </View>
        }
      />
    </SafeAreaWrapper>
  );
};

export default MeScreen;

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  settingsBtn: {
    position: 'absolute',
    top: 16,
    right: 20,
    zIndex: 10,
  },
  actions: { gap: 12 },
  refreshSpinner: { marginBottom: 8 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  shieldIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldIconGold: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.goldBorder,
  },
  memberCopy: { flex: 1 },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  btnCol: {
    flex: 1,
  },
});
