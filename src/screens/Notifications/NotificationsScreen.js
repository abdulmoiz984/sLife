import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
//------------------
import { SafeAreaWrapper } from '../../atomComponents';
import { Button } from '../../components';
import {
  EmptyState,
  Icon,
  ListRow,
  SectionHeader,
  TopBar,
} from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../api/notificationService';
import {
  NOTIFICATIONS_QUERY_KEY,
  groupNotifications,
  invalidateNotificationQueries,
  mapNotification,
  openNotificationDestination,
  unwrapNotifications,
} from '../../helpers/notificationHelpers';
import { showMessage } from '../../utils';

const NotificationsScreen = ({ navigation }) => {
  const [markingAll, setMarkingAll] = useState(false);

  const { data, isLoading, isFetching, isError, refetch } = useCustomQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => getNotifications({ per_page: 50 }),
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const rows = useMemo(
    () => unwrapNotifications(data).map(mapNotification).filter(Boolean),
    [data],
  );

  const groups = useMemo(() => groupNotifications(rows), [rows]);
  const unreadCount =
    data?.meta?.unread_count ?? rows.filter(n => !n.isRead).length;

  const { mutateAsync: markOne } = useCustomMutation({
    mutationFn: markNotificationRead,
  });

  const onPressItem = async item => {
    try {
      if (!item.isRead) {
        await markOne(item.id);
        await invalidateNotificationQueries();
      }
    } catch (_) {
      /* still navigate */
    }
    openNotificationDestination({
      type: item.type,
      data: item.data,
      ...item.data,
    });
  };

  const onMarkAll = async () => {
    if (markingAll || unreadCount < 1) return;
    setMarkingAll(true);
    try {
      const res = await markAllNotificationsRead();
      await invalidateNotificationQueries();
      showMessage({
        type: 'success',
        message: res?.message || 'All notifications marked as read.',
      });
    } catch (err) {
      showMessage({
        type: 'danger',
        message:
          err?.response?.data?.message || 'Could not mark notifications read.',
      });
    } finally {
      setMarkingAll(false);
    }
  };

  const listData = useMemo(() => {
    const out = [];
    groups.forEach(g => {
      out.push({ kind: 'header', id: `h-${g.label}`, label: g.label });
      g.items.forEach(item => {
        out.push({ kind: 'item', id: `n-${item.id}`, item });
      });
    });
    return out;
  }, [groups]);

  const renderRow = ({ item: row }) => {
    if (row.kind === 'header') {
      return (
        <SectionHeader
          size="sm"
          title={row.label}
          style={styles.group}
          mB={4}
        />
      );
    }

    const n = row.item;
    return (
      <ListRow
        unread={!n.isRead}
        title={n.title || 'Notification'}
        meta={n.timeLabel}
        subtitle={n.body || undefined}
        subtitleLines={3}
        onPress={() => onPressItem(n)}
        style={styles.row}
      />
    );
  };

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar
        overline="Signals"
        title="Notifications"
        onBack={() => navigation.goBack()}
        right={
          unreadCount > 0 ? (
            <Button
              type="ghost"
              size="sm"
              full={false}
              label={markingAll ? '…' : 'Mark all read'}
              textColor={COLORS.primary}
              disabled={markingAll}
              onPress={onMarkAll}
            />
          ) : null
        }
      />
      {isLoading && rows.length === 0 ? (
        <ActivityIndicator color={COLORS.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={listData}
          keyExtractor={row => row.id}
          renderItem={renderRow}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Icon.Bell}
              tone={isError ? 'danger' : 'neutral'}
              title={isError ? 'Could not load notifications' : 'All caught up'}
              body={
                isError
                  ? 'Pull to retry.'
                  : 'Connection requests, matches and messages will show up here.'
              }
            />
          }
        />
      )}
    </SafeAreaWrapper>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  list: { paddingBottom: 32, flexGrow: 1 },
  loader: { marginTop: 40 },
  group: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 6,
  },
  row: {
    paddingHorizontal: 20,
  },
});
