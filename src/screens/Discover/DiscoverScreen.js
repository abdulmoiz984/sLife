import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
//------------------
import { SafeAreaWrapper, Typography } from '../../atomComponents';
import { Button, TextField } from '../../components';
import {
  Avatar,
  Chip,
  ConnectRequestModal,
  EmptyState,
  Icon,
  IconButton,
  SegmentedControl,
  Surface,
  TopBar,
} from '../../components/slife';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { getMembers } from '../../api/memberService';
import { connectionCtaLabel, mapMemberCard } from '../../helpers/memberMapper';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { useTabBarInset } from '../../navigation/tabBarMetrics';

const VIEW_OPTIONS = [
  { id: 'list', icon: Icon.List },
  { id: 'grid', icon: Icon.Grid },
];

const DiscoverScreen = ({ navigation, route }) => {
  const tabInset = useTabBarInset();
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [view, setView] = useState('list');
  const [requestFor, setRequestFor] = useState(null);
  const { isSubscribed } = useSubscriptionMe();
  const routeFilters = useMemo(
    () => route?.params?.filters || {},
    [route?.params?.filters],
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const queryParams = useMemo(() => {
    const params = { per_page: 20, page: 1 };
    if (debouncedQ) params.q = debouncedQ;
    if (routeFilters.industry) params.industry = routeFilters.industry;
    if (routeFilters.professional_role) {
      params.professional_role = routeFilters.professional_role;
    }
    if (routeFilters.organization_size) {
      params.organization_size = routeFilters.organization_size;
    }
    if (routeFilters.location) params.location = routeFilters.location;
    return params;
  }, [debouncedQ, routeFilters]);

  const hasAdvancedFilters = !!(
    routeFilters.industry ||
    routeFilters.professional_role ||
    routeFilters.organization_size ||
    routeFilters.location
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    useCustomQuery({
      queryKey: ['members', queryParams],
      queryFn: () => getMembers(queryParams),
    });

  useEffect(() => {
    if (!isError) return;
    if (error?.response?.data?.code === 'SUBSCRIPTION_REQUIRED') {
      // Prevent an immediate redirect loop if the user backs out of paywall.
      navigation.setParams({ filters: undefined });
    }
  }, [isError, error, navigation]);

  const members = (data?.members || []).map(mapMemberCard).filter(Boolean);
  const total = data?.meta?.total ?? members.length;

  const openProfile = person => {
    navigation.getParent()?.navigate('ProfileScreen', {
      id: person.id,
      preview: person,
    });
  };

  const openAdvancedFilters = () => {
    navigation.getParent()?.navigate('FiltersScreen', {
      filters: routeFilters,
    });
  };

  const connectLabel = person => connectionCtaLabel(person.connection);

  const onConnectPress = person => {
    const status = person.connection?.status;
    if (status === 'pending' || status === 'accepted') {
      openProfile(person);
      return;
    }
    setRequestFor(person);
  };

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar
        overline="The Directory"
        title="Discover Professionals"
        right={
          <View style={styles.filterAction}>
            {!isSubscribed && <Icon.Lock size={14} color={COLORS.primary} />}
            <IconButton
              icon={Icon.Filter}
              variant="filled"
              accessibilityLabel="Advanced filters"
              onPress={openAdvancedFilters}
            />
          </View>
        }
      />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: tabInset }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextField
          placeholder="Search by name, title or industry"
          value={q}
          onChangeText={setQ}
          mB={16}
          leftIcon={<Icon.Search size={18} color={COLORS.mute} />}
        />
        {hasAdvancedFilters && (
          <Surface
            variant="tinted"
            padding={12}
            radius={RADIUS.md}
            style={styles.filterNote}
          >
            <Typography role="caption" color={COLORS.body} LineHeight={18}>
              Advanced filters applied. These require subscription access on the
              server.
            </Typography>
            <Pressable
              onPress={() => navigation.setParams({ filters: undefined })}
              style={styles.clearFilters}
            >
              <Typography role="label" color={COLORS.primary}>
                Clear filters
              </Typography>
            </Pressable>
          </Surface>
        )}
        <View style={styles.metaRow}>
          <Typography role="label" color={COLORS.textTertiary}>
            {isLoading ? 'Loading…' : `${total} professionals`}
          </Typography>
          <SegmentedControl
            size="sm"
            options={VIEW_OPTIONS}
            value={view}
            onChange={setView}
            style={styles.seg}
          />
        </View>

        {(isLoading || isFetching) && (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        )}

        {!isLoading && isError && (
          <EmptyState
            compact
            tone="danger"
            icon={Icon.Close}
            title="Could not load members"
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
        )}

        {!isLoading && !isError && members.length === 0 && (
          <EmptyState
            compact
            icon={Icon.Search}
            title="No members found"
            body="Try a different name, title or industry."
          />
        )}

        {view === 'list' ? (
          members.map(p => (
            <Surface key={p.id} variant="raised" style={styles.listCard}>
              <Pressable onPress={() => openProfile(p)}>
                <Avatar src={p.avatar} size={56} tier={p.tier} />
              </Pressable>
              <Pressable style={styles.listCopy} onPress={() => openProfile(p)}>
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
                  {p.headline || p.industry || 'Professional'}
                </Typography>
                <Typography role="micro" color={COLORS.mute} mT={4}>
                  {[p.location, p.company].filter(Boolean).join(' · ') || '—'}
                </Typography>
              </Pressable>
              {!isSubscribed && (
                <View style={styles.profileLock}>
                  <Icon.Lock size={13} color={COLORS.primary} />
                </View>
              )}
              <View style={styles.connectBtn}>
                <Button
                  size="sm"
                  label={connectLabel(p)}
                  disabled={
                    p.connection?.status === 'accepted' ||
                    p.connection?.status === 'pending'
                  }
                  onPress={() => onConnectPress(p)}
                />
              </View>
            </Surface>
          ))
        ) : (
          <View style={styles.grid}>
            {members.map(p => (
              <Surface
                key={p.id}
                variant="raised"
                onPress={() => openProfile(p)}
                style={styles.gridCard}
              >
                {!isSubscribed && (
                  <View style={styles.gridLock}>
                    <Icon.Lock size={12} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.gridInner}>
                  <Avatar src={p.avatar} size={72} tier={p.tier} />
                  <Typography
                    role="titleS"
                    color={COLORS.foreground}
                    numberOfLines={1}
                    mT={12}
                    textAlign="center"
                  >
                    {p.name}
                  </Typography>
                  <Typography
                    role="micro"
                    color={COLORS.body}
                    numberOfLines={2}
                    textAlign="center"
                    mT={2}
                  >
                    {p.headline || 'Professional'}
                  </Typography>
                  {!!p.industry && (
                    <Chip
                      size="sm"
                      label={p.industry}
                      style={styles.industryChip}
                      numberOfLines={1}
                    />
                  )}
                </View>
              </Surface>
            ))}
          </View>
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

export default DiscoverScreen;

const styles = StyleSheet.create({
  filterAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileLock: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLock: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  body: { padding: 20, paddingTop: 8, paddingBottom: 40 },
  filterNote: {
    marginBottom: 16,
  },
  clearFilters: { marginTop: 8 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  seg: { width: 104 },
  loader: { marginVertical: 24 },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  listCopy: { flex: 1, minWidth: 0 },
  connectBtn: { width: 104 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridCard: {
    width: '47.5%',
  },
  gridInner: {
    alignItems: 'center',
  },
  industryChip: {
    alignSelf: 'stretch',
    marginRight: 0,
    marginBottom: 0,
    marginTop: 10,
  },
});
