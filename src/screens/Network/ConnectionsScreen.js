import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
//------------------
import { SafeAreaWrapper } from '../../atomComponents';
import { Button, TextField, ScreenOverlayLoader } from '../../components';
import {
  Avatar,
  Badge,
  EmptyState,
  Icon,
  IconButton,
  ListRow,
  SegmentedControl,
  Surface,
  TopBar,
} from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import { getConnections, removeConnection } from '../../api/connectionService';
import {
  invalidateConnectionQueries,
  mapConnectionRow,
} from '../../helpers/connectionHelpers';
import { showMessage } from '../../utils';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { navigateToChat } from '../../navigation/NavigationService';
import { useTabBarInset } from '../../navigation/tabBarMetrics';

const SORT_OPTIONS = [
  { id: 'recent', label: 'Recently connected' },
  { id: 'alpha', label: 'A – Z' },
];

const ConnectionsScreen = ({ navigation }) => {
  const tabInset = useTabBarInset();
  const [sort, setSort] = useState('recent');
  const [q, setQ] = useState('');
  const { isSubscribed } = useSubscriptionMe();

  const { data, isLoading, isFetching, refetch } = useCustomQuery({
    queryKey: ['connections', { filter: 'accepted' }],
    queryFn: () => getConnections({ filter: 'accepted', per_page: 50 }),
  });

  const { data: incomingRes } = useCustomQuery({
    queryKey: ['connections', { filter: 'pending_incoming' }],
    queryFn: () => getConnections({ filter: 'pending_incoming', per_page: 1 }),
  });

  const incomingCount = incomingRes?.meta?.total ?? 0;

  const rows = useMemo(() => {
    let list = (data?.connections || [])
      .map(mapConnectionRow)
      .filter(row => row?.other);
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        row =>
          row.other.name.toLowerCase().includes(needle) ||
          row.other.headline.toLowerCase().includes(needle),
      );
    }
    if (sort === 'alpha') {
      list = [...list].sort((a, b) => a.other.name.localeCompare(b.other.name));
    }
    return list;
  }, [data, q, sort]);

  const { mutateAsync: disconnect, isPending: removing } = useCustomMutation({
    mutationFn: removeConnection,
    onSuccess: async (response, id) => {
      showMessage({
        type: 'success',
        message: response?.message || 'Connection removed.',
      });
      await invalidateConnectionQueries();
    },
  });

  const confirmDisconnect = row => {
    Alert.alert('Remove connection', `Disconnect from ${row.other.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await disconnect(row.id);
          } catch (err) {
            showMessage({
              type: 'danger',
              message:
                err?.response?.data?.message || 'Could not remove connection.',
            });
          }
        },
      },
    ]);
  };

  const openProfile = person => {
    navigation.getParent()?.navigate('ProfileScreen', {
      id: person.id,
      preview: person,
    });
  };

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar
        overline="Your Circle"
        title="Connections"
        right={
          <Pressable
            onPress={() => navigation.getParent()?.navigate('RequestsScreen')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Requests"
          >
            <Badge
              tone="primary"
              variant={incomingCount ? 'solid' : 'soft'}
              label={`Requests${incomingCount ? ` · ${incomingCount}` : ''}`}
            />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: tabInset }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextField
          placeholder="Search your connections"
          value={q}
          onChangeText={setQ}
          mB={16}
          leftIcon={<Icon.Search size={18} color={COLORS.mute} />}
        />
        <SegmentedControl
          size="sm"
          options={SORT_OPTIONS}
          value={sort}
          onChange={setSort}
          style={styles.seg}
        />

        {(isLoading || isFetching) && (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        )}

        {!isLoading && rows.length === 0 && (
          <EmptyState
            icon={Icon.Users}
            title="No connections yet"
            body="Discover professionals and send a request to start building your circle."
            action={
              <Button
                type="outline"
                size="sm"
                full={false}
                label="Go to Discover"
                onPress={() => navigation.navigate('DiscoverTab')}
              />
            }
          />
        )}

        {rows.length > 0 && (
          <Surface variant="outline" padding={false} style={styles.list}>
            {rows.map((row, index) => (
              <ListRow
                key={row.id}
                divider={index < rows.length - 1}
                leading={
                  <Pressable onPress={() => openProfile(row.other)}>
                    <Avatar
                      src={row.other.avatar}
                      size={48}
                      tier={row.other.tier}
                    />
                  </Pressable>
                }
                title={row.other.name}
                subtitle={row.other.headline || 'Connected'}
                onPress={() => openProfile(row.other)}
                onLongPress={() => confirmDisconnect(row)}
                trailing={
                  <>
                    <IconButton
                      icon={isSubscribed ? Icon.Message : Icon.Lock}
                      variant="outline"
                      tone="primary"
                      size={36}
                      accessibilityLabel="Message"
                      onPress={() => navigateToChat({ userId: row.other.id })}
                    />
                    <IconButton
                      icon={Icon.Close}
                      variant="ghost"
                      tone="muted"
                      size={32}
                      accessibilityLabel="Remove connection"
                      disabled={removing}
                      onPress={() => confirmDisconnect(row)}
                    />
                  </>
                }
              />
            ))}
          </Surface>
        )}

        {!isLoading && rows.length > 0 && (
          <View style={styles.refresh}>
            <Button
              type="ghost"
              size="sm"
              full={false}
              label="Refresh"
              textColor={COLORS.mute}
              icon={<Icon.Refresh size={14} color={COLORS.mute} />}
              onPress={() => refetch()}
            />
          </View>
        )}
      </ScrollView>
      <ScreenOverlayLoader visible={removing} />
    </SafeAreaWrapper>
  );
};

export default ConnectionsScreen;

const styles = StyleSheet.create({
  body: { padding: 20, paddingTop: 8, paddingBottom: 40 },
  seg: { marginBottom: 16 },
  loader: { marginVertical: 24 },
  list: {
    overflow: 'hidden',
  },
  refresh: { marginTop: 16, alignItems: 'center' },
});
