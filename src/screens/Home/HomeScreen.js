import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
//------------------
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { Button, AppLogo } from '../../components';
import {
  Avatar,
  Badge,
  ConnectRequestModal,
  EmptyState,
  Icon,
  IconButton,
  SectionHeader,
  Surface,
} from '../../components/slife';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { getMemberMatches, getMembers } from '../../api/memberService';
import { connectionCtaLabel, mapMemberCard } from '../../helpers/memberMapper';
import { showMessage } from '../../utils';
import { getNotifications } from '../../api/notificationService';
import { NOTIFICATIONS_QUERY_KEY } from '../../helpers/notificationHelpers';
import { useTabBarInset } from '../../navigation/tabBarMetrics';
import { BRAND } from '../../constants';

const HomeScreen = ({ navigation }) => {
  const tabInset = useTabBarInset();
  const [requestFor, setRequestFor] = useState(null);
  const { data: matchesRes, isLoading: matchesLoading } = useCustomQuery({
    queryKey: ['memberMatches', { limit: 8 }],
    queryFn: () => getMemberMatches({ limit: 8 }),
  });

  const {
    data: membersRes,
    isLoading: membersLoading,
    refetch: refetchMembers,
  } = useCustomQuery({
    queryKey: ['members', { per_page: 20, page: 1 }],
    queryFn: () => getMembers({ per_page: 20, page: 1 }),
  });

  const { data: notificationsRes } = useCustomQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => getNotifications({ per_page: 1 }),
  });
  const unreadNotifications = notificationsRes?.meta?.unread_count ?? 0;

  const matches = useMemo(
    () =>
      (matchesRes?.matches || [])
        .map(row => {
          const card = mapMemberCard(row.member);
          if (!card) return null;
          return { ...card, score: row.score, sameRole: row.same_role };
        })
        .filter(Boolean),
    [matchesRes],
  );

  const members = useMemo(
    () => (membersRes?.members || []).map(mapMemberCard).filter(Boolean),
    [membersRes],
  );

  const openProfile = person => {
    navigation.getParent()?.navigate('ProfileScreen', {
      id: person.id,
      preview: person,
    });
  };

  const onConnectPress = person => {
    if (person.connection?.status === 'pending') {
      showMessage({ type: 'default', message: 'Connection request pending.' });
      return;
    }
    if (person.connection?.status === 'accepted') {
      openProfile(person);
      return;
    }
    setRequestFor(person);
  };

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <AppLogo size={30} />
          <Typography role="displayS" color={COLORS.foreground}>
            {BRAND.name}
          </Typography>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon={Icon.Search}
            variant="filled"
            accessibilityLabel="Discover"
            onPress={() => navigation.navigate('DiscoverTab')}
          />
          <IconButton
            icon={Icon.Bell}
            variant="filled"
            accessibilityLabel="Notifications"
            badge={unreadNotifications > 0 ? unreadNotifications : undefined}
            onPress={() =>
              navigation.getParent()?.navigate('NotificationsScreen')
            }
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: tabInset }]}
      >
        <SectionHeader
          size="lg"
          overline="Recommended for you"
          title="Curated Matches"
          style={styles.sectionHead}
          action={
            <Pressable
              onPress={() => navigation.navigate('DiscoverTab')}
              hitSlop={8}
            >
              <Typography role="label" color={COLORS.primary}>
                See all
              </Typography>
            </Pressable>
          }
        />

        {matchesLoading ? (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        ) : matches.length === 0 ? (
          <Surface variant="flat" style={styles.emptyCard}>
            <Typography role="bodyS" color={COLORS.mute}>
              No recommended matches yet. Complete your professional role and
              interests in onboarding to improve matching.
            </Typography>
          </Surface>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {matches.map(p => (
              <Surface
                key={p.id}
                variant="raised"
                radius={RADIUS.xl}
                sheen
                onPress={() => openProfile(p)}
                style={styles.matchCard}
              >
                <View style={styles.matchInner}>
                  <Avatar src={p.avatar} size={56} tier={p.tier} />
                  <View style={styles.matchCopy}>
                    <Typography
                      role="titleM"
                      color={COLORS.foreground}
                      numberOfLines={1}
                    >
                      {p.name}
                    </Typography>
                    <Typography
                      role="caption"
                      color={COLORS.body}
                      numberOfLines={1}
                      mT={2}
                    >
                      {p.headline || 'Professional'}
                    </Typography>
                  </View>
                </View>
                {p.score != null && (
                  <View style={styles.matchFooter}>
                    <Badge
                      tone="gold"
                      variant="soft"
                      size="sm"
                      icon={<Icon.Sparkle size={11} color={COLORS.gold} />}
                      label={`Match ${p.score}`}
                    />
                    {p.sameRole ? (
                      <Badge size="sm" tone="neutral" label="Same role" />
                    ) : null}
                  </View>
                )}
              </Surface>
            ))}
          </ScrollView>
        )}

        <SectionHeader
          size="lg"
          overline="The Circle"
          title="Members you should know"
          style={styles.feedHead}
        />

        {membersLoading ? (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        ) : members.length === 0 ? (
          <EmptyState
            compact
            icon={Icon.Users}
            title="No members yet"
            body="New members appear here as they are verified."
            action={
              <Button
                type="outline"
                size="sm"
                full={false}
                label="Refresh"
                onPress={() => refetchMembers()}
              />
            }
          />
        ) : (
          members.map(p => {
            const label = connectionCtaLabel(p.connection);
            const pendingOrConnected =
              p.connection?.status === 'pending' ||
              p.connection?.status === 'accepted';
            return (
              <Surface key={p.id} variant="raised" style={styles.feedCard}>
                <Pressable
                  style={styles.matchInner}
                  onPress={() => openProfile(p)}
                >
                  <Avatar src={p.avatar} size={56} tier={p.tier} />
                  <View style={styles.matchCopy}>
                    <Typography
                      role="titleM"
                      color={COLORS.foreground}
                      numberOfLines={1}
                    >
                      {p.name}
                    </Typography>
                    <Typography
                      role="caption"
                      color={COLORS.body}
                      numberOfLines={1}
                      mT={2}
                    >
                      {p.headline || p.location || 'Professional'}
                    </Typography>
                  </View>
                </Pressable>
                <View style={styles.ctaRow}>
                  <View style={styles.ctaCol}>
                    <Button
                      type="outline"
                      label="View Profile"
                      onPress={() => openProfile(p)}
                    />
                  </View>
                  <View style={styles.ctaCol}>
                    <Button
                      label={label === 'Connect' ? 'Send request' : label}
                      disabled={pendingOrConnected}
                      onPress={() => onConnectPress(p)}
                    />
                  </View>
                </View>
              </Surface>
            );
          })
        )}
      </ScrollView>

      <ConnectRequestModal
        visible={!!requestFor}
        target={requestFor}
        onClose={() => setRequestFor(null)}
      />
    </SafeAreaWrapper>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scroll: { paddingBottom: 32 },
  sectionHead: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  feedHead: {
    paddingHorizontal: 20,
    marginTop: 28,
  },
  loader: { marginVertical: 20 },
  emptyCard: {
    marginHorizontal: 20,
    marginBottom: 8,
  },
  carousel: {
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 12,
    paddingTop: 4,
  },
  matchCard: {
    width: 260,
  },
  matchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchCopy: { flex: 1, minWidth: 0 },
  matchFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  feedCard: {
    marginHorizontal: 20,
    marginBottom: 12,
  },
  ctaRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  ctaCol: { flex: 1 },
});
