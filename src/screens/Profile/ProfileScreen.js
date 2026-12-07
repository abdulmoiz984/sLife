import React, { useMemo, useState } from 'react';
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
//------------------
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { Button, ScreenOverlayLoader } from '../../components';
import {
  Avatar,
  Chip,
  ConnectRequestModal,
  EmptyState,
  Icon,
  IconButton,
  ReportMemberModal,
  SectionHeader,
  Surface,
  VerifiedBadge,
} from '../../components/slife';
import { COLORS, GRADIENTS } from '../../globalStyle/Theme';
import { onboardBoardroom } from '../../assets/images';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import { getMember } from '../../api/memberService';
import {
  cancelConnection,
  removeConnection,
} from '../../api/connectionService';
import {
  connectionCtaLabel,
  mapMemberDetail,
} from '../../helpers/memberMapper';
import { invalidateConnectionQueries } from '../../helpers/connectionHelpers';
import { showMessage } from '../../utils';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { navigateToChat } from '../../navigation/NavigationService';
import PremiumGate from '../../components/subscription/PremiumGate';

const ProfileScreen = ({ navigation, route }) => {
  const memberId = route.params?.id;
  const preview = route.params?.preview || {};
  const [showConnect, setShowConnect] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const { isSubscribed, isLoading: subscriptionLoading } = useSubscriptionMe();

  const { data, isLoading, isError, error, refetch } = useCustomQuery({
    queryKey: ['member', memberId],
    queryFn: () => getMember(memberId),
    enabled: !!memberId && isSubscribed,
  });

  const person = useMemo(() => mapMemberDetail(data?.member), [data?.member]);

  const connection = person?.connection;
  const cta = connectionCtaLabel(connection);
  const connected = connection?.status === 'accepted';
  const pending = connection?.status === 'pending';
  const outgoingPending = pending && connection?.direction === 'outgoing';

  const { mutateAsync: cancelReq, isPending: cancelling } = useCustomMutation({
    mutationFn: cancelConnection,
  });
  const { mutateAsync: disconnect, isPending: removing } = useCustomMutation({
    mutationFn: removeConnection,
  });

  const onPrimaryCta = () => {
    if (connected && connection?.id) {
      Alert.alert('Remove connection', `Disconnect from ${person.name}?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await disconnect(connection.id);
              showMessage({
                type: 'success',
                message: res?.message || 'Connection removed.',
              });
              await invalidateConnectionQueries(memberId);
            } catch (err) {
              showMessage({
                type: 'danger',
                message:
                  err?.response?.data?.message ||
                  'Could not remove connection.',
              });
            }
          },
        },
      ]);
      return;
    }
    if (outgoingPending && connection?.id) {
      Alert.alert('Withdraw request', 'Cancel this connection request?', [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await cancelReq(connection.id);
              showMessage({
                type: 'success',
                message: res?.message || 'Request cancelled.',
              });
              await invalidateConnectionQueries(memberId);
            } catch (err) {
              showMessage({
                type: 'danger',
                message:
                  err?.response?.data?.message || 'Could not cancel request.',
              });
            }
          },
        },
      ]);
      return;
    }
    if (pending && connection?.direction === 'incoming') {
      navigation.navigate('RequestsScreen');
      return;
    }
    setShowConnect(true);
  };

  if (!memberId) {
    return (
      <SafeAreaWrapper bgColor={COLORS.background}>
        <View style={styles.empty}>
          <EmptyState
            icon={Icon.User}
            title="Profile unavailable"
            action={
              <Button
                type="outline"
                size="sm"
                full={false}
                label="Back"
                onPress={() => navigation.goBack()}
              />
            }
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  if (subscriptionLoading || (isSubscribed && isLoading)) {
    return (
      <SafeAreaWrapper bgColor={COLORS.background}>
        <View style={styles.empty}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      </SafeAreaWrapper>
    );
  }

  if (!isSubscribed) {
    return (
      <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lockedScroll}
        >
          <View style={styles.lockedTop}>
            <IconButton
              icon={Icon.ArrowLeft}
              variant="outline"
              accessibilityLabel="Back"
              onPress={() => navigation.goBack()}
              style={styles.lockedBack}
            />
            <Avatar src={preview.avatar} size={92} tier={preview.tier} />
            <Typography
              role="displayL"
              color={COLORS.foreground}
              textAlign="center"
              mT={14}
            >
              {preview.name || 'Member profile'}
            </Typography>
            <Typography
              role="bodyS"
              color={COLORS.body}
              textAlign="center"
              mT={5}
            >
              {preview.headline || preview.industry || 'S-Life professional'}
            </Typography>
            {!!preview.location && (
              <Typography
                role="caption"
                color={COLORS.mute}
                textAlign="center"
                mT={6}
              >
                {preview.location}
              </Typography>
            )}
          </View>
          <PremiumGate
            compact
            eyebrow="Full profile locked"
            title="Unlock the complete professional profile"
            description="Subscribe to view experience, organization, interests, networking goals, and direct messaging."
            cta="Unlock full profile"
            onUnlock={() => navigation.navigate('SubscriptionScreen')}
          />
        </ScrollView>
      </SafeAreaWrapper>
    );
  }

  if (isError || !person) {
    const message = error?.response?.data?.message || 'Profile unavailable';
    return (
      <SafeAreaWrapper bgColor={COLORS.background}>
        <View style={styles.empty}>
          <EmptyState
            tone="danger"
            icon={Icon.User}
            title={message}
            body="This member could not be loaded right now."
            action={
              <View style={styles.emptyActions}>
                <Button label="Retry" onPress={() => refetch()} />
                <Button
                  type="outline"
                  label="Back to Discover"
                  onPress={() => navigation.goBack()}
                  mt={12}
                />
              </View>
            }
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View>
          <View style={styles.coverWrap}>
            <Image
              source={onboardBoardroom}
              style={styles.cover}
              resizeMode="cover"
            />
            <LinearGradient
              colors={GRADIENTS.heroCover}
              style={StyleSheet.absoluteFill}
            />
            <IconButton
              icon={Icon.ArrowLeft}
              variant="glass"
              accessibilityLabel="Back"
              onPress={() => navigation.goBack()}
              style={[styles.iconBtn, styles.leftBtn]}
            />
            <IconButton
              icon={Icon.DotsV}
              variant="glass"
              accessibilityLabel="More"
              onPress={() =>
                Alert.alert(person.name, undefined, [
                  {
                    text: 'Report member',
                    style: 'destructive',
                    onPress: () => setShowReport(true),
                  },
                  { text: 'Cancel', style: 'cancel' },
                ])
              }
              style={[styles.iconBtn, styles.rightBtn]}
            />
          </View>
          <View style={styles.avatarWrap}>
            <Avatar src={person.avatar} size={96} tier={person.tier} />
          </View>
        </View>

        <View style={styles.intro}>
          <Typography role="displayL" color={COLORS.foreground}>
            {person.name}
          </Typography>
          {!!person.headline && (
            <Typography role="body" color={COLORS.body} mT={4}>
              {person.headline}
            </Typography>
          )}
          <View style={styles.badge}>
            <VerifiedBadge tier={person.tier} />
          </View>
          <Surface variant="flat" padding={14} style={styles.meta}>
            {(person.company || person.roleLabel) && (
              <View style={styles.metaItem}>
                <Icon.Building size={16} color={COLORS.primary} />
                <Typography
                  role="bodyS"
                  color={COLORS.foreground}
                  style={styles.metaText}
                >
                  {[person.roleLabel || person.headline, person.company]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
              </View>
            )}
            {!!person.location && (
              <View style={styles.metaItem}>
                <Icon.Pin size={16} color={COLORS.primary} />
                <Typography role="bodyS" color={COLORS.body}>
                  {person.location}
                </Typography>
              </View>
            )}
            {person.yearsExperience != null && (
              <View style={styles.metaItem}>
                <Icon.Sparkle size={16} color={COLORS.primary} />
                <Typography role="bodyS" color={COLORS.body}>
                  {person.yearsExperience} years experience
                </Typography>
              </View>
            )}
          </Surface>

          <View style={styles.ctaRow}>
            <View style={styles.col}>
              <Button
                label={
                  connected ? 'Disconnect' : outgoingPending ? 'Withdraw' : cta
                }
                type={connected || outgoingPending ? 'outline' : 'primary'}
                loader={cancelling || removing}
                onPress={onPrimaryCta}
              />
            </View>
            <View style={styles.col}>
              <Button
                type="outline"
                label="Message"
                disabled={!connected}
                icon={
                  !connected ? (
                    <Icon.Lock size={16} color={COLORS.mute} />
                  ) : (
                    <Icon.Message size={16} color={COLORS.foreground} />
                  )
                }
                onPress={() => navigateToChat({ userId: person.id })}
              />
            </View>
          </View>
        </View>

        {!!person.bio && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="About" mB={12} />
            <Typography role="body" color={COLORS.body}>
              {person.bio}
            </Typography>
          </View>
        )}

        {person.interests?.length > 0 && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="Interests" mB={12} />
            <View style={styles.chips}>
              {person.interests.map(i => (
                <Chip key={i} label={i} />
              ))}
            </View>
          </View>
        )}

        {person.networkingGoals?.length > 0 && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="Networking goals" mB={12} />
            <View style={styles.chips}>
              {person.networkingGoals.map(g => (
                <Chip key={g} label={g} active />
              ))}
            </View>
          </View>
        )}

        {person.education?.length > 0 && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="Education" mB={12} />
            {person.education.map((e, idx) => (
              <Surface
                key={`${e.school}-${idx}`}
                variant="raised"
                padding={14}
                style={styles.eduCard}
              >
                <Typography role="titleS" color={COLORS.foreground}>
                  {e.school}
                </Typography>
                <Typography role="caption" color={COLORS.body} mT={4}>
                  {[e.degree, e.field].filter(Boolean).join(' · ')}
                </Typography>
                {!!e.period && (
                  <Typography role="micro" color={COLORS.mute} mT={4}>
                    {e.period}
                  </Typography>
                )}
              </Surface>
            ))}
          </View>
        )}

        {(person.linkedin || person.website) && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="Links" mB={12} />
            {!!person.linkedin && (
              <Typography role="caption" color={COLORS.primary} mB={8}>
                {person.linkedin}
              </Typography>
            )}
            {!!person.website && (
              <Typography role="caption" color={COLORS.primary}>
                {person.website}
              </Typography>
            )}
          </View>
        )}

        {connected && (person.email || person.phone) && (
          <View style={styles.section}>
            <SectionHeader size="sm" title="Contact" mB={12} />
            {!!person.email && (
              <Typography role="bodyS" color={COLORS.body}>
                {person.email}
              </Typography>
            )}
            {!!person.phone && (
              <Typography role="bodyS" color={COLORS.body} mT={4}>
                {person.phone}
              </Typography>
            )}
          </View>
        )}
      </ScrollView>

      <ConnectRequestModal
        visible={showConnect}
        target={person}
        onClose={() => setShowConnect(false)}
      />
      <ReportMemberModal
        visible={showReport}
        target={person}
        onClose={() => setShowReport(false)}
      />
      <ScreenOverlayLoader visible={cancelling || removing} />
    </SafeAreaWrapper>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  lockedScroll: {
    paddingBottom: 32,
  },
  lockedTop: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  lockedBack: {
    position: 'absolute',
    left: 20,
    top: 12,
  },
  scroll: {
    paddingBottom: 40,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyActions: {
    width: '100%',
    maxWidth: 280,
  },
  coverWrap: {
    height: 200,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.surface,
  },
  cover: {
    width: '100%',
    height: '100%',
    opacity: 0.5,
  },
  iconBtn: {
    position: 'absolute',
    top: 12,
    zIndex: 2,
  },
  leftBtn: { left: 20 },
  rightBtn: { right: 20 },
  avatarWrap: {
    paddingHorizontal: 20,
    marginTop: -48,
    zIndex: 3,
  },
  intro: {
    paddingHorizontal: 20,
    marginTop: 12,
  },
  badge: {
    marginTop: 10,
    flexDirection: 'row',
  },
  meta: {
    marginTop: 16,
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    flexShrink: 1,
  },
  ctaRow: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  eduCard: {
    marginBottom: 10,
  },
});
