import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
//------------------
import { SafeAreaWrapper } from '../../atomComponents';
import { TextField } from '../../components';
import {
  Avatar,
  Badge,
  EmptyState,
  Icon,
  ListRow,
  TopBar,
} from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { getConversations } from '../../api/chatService';
import {
  CHATS_QUERY_KEY,
  formatChatTime,
  mapConversation,
  unwrapList,
} from '../../helpers/chatHelpers';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { navigateToChat } from '../../navigation/NavigationService';
import { useTabBarInset } from '../../navigation/tabBarMetrics';
import PremiumGate from '../../components/subscription/PremiumGate';

const MessagesScreen = ({ navigation }) => {
  const tabInset = useTabBarInset();
  const [q, setQ] = useState('');
  const currentUserId = useSelector(s => s.app.user?.id);
  const { isSubscribed, isLoading: subscriptionLoading } = useSubscriptionMe();

  const { data, isLoading, isFetching, isError, refetch } = useCustomQuery({
    queryKey: CHATS_QUERY_KEY,
    queryFn: () => getConversations({ per_page: 50 }),
    enabled: isSubscribed,
  });

  useFocusEffect(
    useCallback(() => {
      if (subscriptionLoading) return;
      if (!isSubscribed) return;
      refetch();
    }, [subscriptionLoading, isSubscribed, refetch]),
  );

  const rows = useMemo(() => {
    const mapped = unwrapList(data, 'conversations')
      .map(raw => mapConversation(raw, currentUserId))
      .filter(row => row?.id);
    if (!q.trim()) return mapped;
    const needle = q.trim().toLowerCase();
    return mapped.filter(row => {
      const name = row.other?.name || '';
      const preview = row.lastMessage?.body || '';
      return (
        name.toLowerCase().includes(needle) ||
        preview.toLowerCase().includes(needle)
      );
    });
  }, [data, q, currentUserId]);

  const openChat = async row => {
    await navigateToChat({
      conversationId: row.id,
      userId: row.other?.id,
    });
  };

  const openProfile = row => {
    if (!row.other?.id) return;
    navigation.getParent()?.navigate('ProfileScreen', {
      id: row.other.id,
      preview: row.other,
    });
  };

  const renderItem = ({ item }) => {
    const muted = !item.canSend;
    const unread = item.unreadCount > 0;
    return (
      <ListRow
        leading={
          <Pressable onPress={() => openProfile(item)}>
            <Avatar
              src={item.other?.avatar}
              size={52}
              tier={item.other?.tier}
            />
          </Pressable>
        }
        title={item.other?.name || 'Member'}
        meta={formatChatTime(item.lastMessage?.createdAt, { compact: true })}
        subtitle={
          muted && item.isBlocked
            ? 'Blocked'
            : item.lastMessage?.body || 'No messages yet'
        }
        unread={unread}
        trailing={
          unread ? (
            <Badge
              tone="primary"
              variant="solid"
              size="sm"
              label={item.unreadCount > 99 ? '99+' : String(item.unreadCount)}
            />
          ) : null
        }
        onPress={() => openChat(item)}
        style={styles.row}
      />
    );
  };

  if (subscriptionLoading) {
    return (
      <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
        <ActivityIndicator color={COLORS.primary} style={styles.loader} />
      </SafeAreaWrapper>
    );
  }

  if (!isSubscribed) {
    return (
      <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
        <TopBar overline="Private Line" title="Messages" />
        <View style={styles.search}>
          <TextField
            placeholder="Search conversations"
            value=""
            editable={false}
            mB={0}
            leftIcon={<Icon.Search size={18} color={COLORS.mute} />}
          />
        </View>
        <View style={{ paddingBottom: tabInset }}>
          <PremiumGate
            eyebrow="Premium messaging"
            title="Your conversations live here"
            description="Subscribe to start private conversations, view message history, read receipts, and realtime replies."
            cta="Unlock messaging"
            onUnlock={() =>
              navigation.getParent()?.navigate('SubscriptionScreen')
            }
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar overline="Private Line" title="Messages" />
      <View style={styles.search}>
        <TextField
          placeholder="Search conversations"
          value={q}
          onChangeText={setQ}
          mB={0}
          leftIcon={<Icon.Search size={18} color={COLORS.mute} />}
        />
      </View>
      {isLoading && rows.length === 0 ? (
        <ActivityIndicator color={COLORS.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.list, { paddingBottom: tabInset }]}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Icon.Message}
              tone={isError ? 'danger' : 'neutral'}
              title={
                isError
                  ? 'Could not load conversations'
                  : q.trim()
                  ? 'No matches'
                  : 'No conversations yet'
              }
              body={
                isError
                  ? 'Pull to retry.'
                  : q.trim()
                  ? 'No conversations match that search.'
                  : 'Message someone from your connections to start a thread.'
              }
            />
          }
        />
      )}
    </SafeAreaWrapper>
  );
};

export default MessagesScreen;

const styles = StyleSheet.create({
  search: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },
  loader: { marginTop: 40 },
  list: { paddingTop: 4 },
  row: { paddingHorizontal: 20 },
});
