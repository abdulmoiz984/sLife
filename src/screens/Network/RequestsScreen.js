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
import { Button, ScreenOverlayLoader } from '../../components';
import {
  Avatar,
  Badge,
  EmptyState,
  Icon,
  ListRow,
  SegmentedControl,
  Surface,
  TopBar,
} from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import {
  acceptConnection,
  cancelConnection,
  declineConnection,
  getConnections,
} from '../../api/connectionService';
import {
  invalidateConnectionQueries,
  mapConnectionRow,
} from '../../helpers/connectionHelpers';
import { showMessage } from '../../utils';

const RequestsScreen = ({ navigation }) => {
  const [tab, setTab] = useState('received');
  const [busyId, setBusyId] = useState(null);

  const incomingQuery = useCustomQuery({
    queryKey: ['connections', { filter: 'pending_incoming' }],
    queryFn: () => getConnections({ filter: 'pending_incoming', per_page: 50 }),
  });

  const outgoingQuery = useCustomQuery({
    queryKey: ['connections', { filter: 'pending_outgoing' }],
    queryFn: () => getConnections({ filter: 'pending_outgoing', per_page: 50 }),
  });

  const received = useMemo(
    () =>
      (incomingQuery.data?.connections || [])
        .map(mapConnectionRow)
        .filter(row => row?.other),
    [incomingQuery.data],
  );

  const sent = useMemo(
    () =>
      (outgoingQuery.data?.connections || [])
        .map(mapConnectionRow)
        .filter(row => row?.other),
    [outgoingQuery.data],
  );

  const list = tab === 'received' ? received : sent;
  const loading =
    tab === 'received' ? incomingQuery.isLoading : outgoingQuery.isLoading;

  const runAction = async (fn, id, memberId) => {
    setBusyId(id);
    try {
      const response = await fn(id);
      showMessage({
        type: 'success',
        message: response?.message || 'Updated.',
      });
      await invalidateConnectionQueries(memberId);
    } catch (err) {
      showMessage({
        type: 'danger',
        message: err?.response?.data?.message || 'Action failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const { mutateAsync: accept } = useCustomMutation({
    mutationFn: acceptConnection,
  });
  const { mutateAsync: decline } = useCustomMutation({
    mutationFn: declineConnection,
  });
  const { mutateAsync: cancel } = useCustomMutation({
    mutationFn: cancelConnection,
  });

  const tabOptions = [
    { id: 'received', label: 'Received', count: received.length },
    { id: 'sent', label: 'Sent', count: sent.length },
  ];

  return (
    <SafeAreaWrapper edges={['top']} bgColor={COLORS.background}>
      <TopBar
        overline="Your Circle"
        title="Requests"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.tabs}>
        <SegmentedControl options={tabOptions} value={tab} onChange={setTab} />
      </View>
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        )}

        {!loading && list.length === 0 && (
          <EmptyState
            icon={Icon.Users}
            title={
              tab === 'received' ? 'No incoming requests' : 'No sent requests'
            }
            body={
              tab === 'received'
                ? 'Requests from other members will appear here.'
                : 'Requests you send will appear here until they are answered.'
            }
          />
        )}

        {list.length > 0 && (
          <Surface variant="outline" padding={false} style={styles.list}>
            {list.map((row, index) => (
              <ListRow
                key={row.id}
                divider={index < list.length - 1}
                style={styles.row}
                leading={
                  <Pressable
                    onPress={() => {
                      navigation.navigate('ProfileScreen', {
                        id: row.other.id,
                        preview: row.other,
                      });
                    }}
                  >
                    <Avatar
                      src={row.other.avatar}
                      size={52}
                      tier={row.other.tier}
                    />
                  </Pressable>
                }
                title={row.other.name}
                subtitle={row.other.headline || 'Professional'}
                footer={
                  <>
                    {!!row.message && (
                      <Typography
                        role="caption"
                        color={COLORS.mute}
                        LineHeight={18}
                        style={styles.quote}
                      >
                        “{row.message}”
                      </Typography>
                    )}
                    <View style={styles.actions}>
                      {tab === 'received' ? (
                        <>
                          <View style={styles.btnSm}>
                            <Button
                              size="sm"
                              label="Accept"
                              loader={busyId === row.id}
                              onPress={() =>
                                runAction(accept, row.id, row.other.id)
                              }
                            />
                          </View>
                          <Button
                            type="outline"
                            size="sm"
                            full={false}
                            label="Decline"
                            disabled={busyId === row.id}
                            onPress={() =>
                              runAction(decline, row.id, row.other.id)
                            }
                          />
                        </>
                      ) : (
                        <>
                          <Badge tone="neutral" label="Pending" dot />
                          <Button
                            type="ghost"
                            size="sm"
                            full={false}
                            label={busyId === row.id ? '…' : 'Withdraw'}
                            textColor={COLORS.primary}
                            disabled={busyId === row.id}
                            onPress={() =>
                              runAction(cancel, row.id, row.other.id)
                            }
                          />
                        </>
                      )}
                    </View>
                  </>
                }
              />
            ))}
          </Surface>
        )}
      </ScrollView>
      <ScreenOverlayLoader visible={!!busyId} />
    </SafeAreaWrapper>
  );
};

export default RequestsScreen;

const styles = StyleSheet.create({
  tabs: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loader: { marginTop: 40 },
  list: {
    overflow: 'hidden',
  },
  row: {
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  quote: {
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnSm: { width: 104 },
});
