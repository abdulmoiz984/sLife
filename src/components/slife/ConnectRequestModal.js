import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Platform,
  Keyboard,
  ScrollView,
} from 'react-native';
//------------------
import { Typography } from '../../atomComponents';
import { Button, ScreenOverlayLoader } from '../../components';
import BottomSheet from './BottomSheet';
import { COLORS, RADIUS, getFontStyle } from '../../globalStyle/Theme';
import { useCustomMutation } from '../../query/useCustomMutation';
import { createConnection } from '../../api/connectionService';
import { invalidateConnectionQueries } from '../../helpers/connectionHelpers';
import { showMessage } from '../../utils';

/**
 * Module E — send connection request with optional message.
 * `target` needs `{ id, name, headline? }`.
 */
const ConnectRequestModal = ({ visible, target, onClose, onSuccess }) => {
  const [note, setNote] = useState('');
  const [keyboardPad, setKeyboardPad] = useState(0);

  useEffect(() => {
    if (!visible) {
      setKeyboardPad(0);
      return undefined;
    }

    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = e => {
      const height = e?.endCoordinates?.height || 0;
      // Modal often ignores adjustResize on Android — lift sheet by keyboard height.
      setKeyboardPad(Platform.OS === 'android' ? height : 0);
    };
    const onHide = () => setKeyboardPad(0);

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const { mutateAsync, isPending } = useCustomMutation({
    mutationFn: createConnection,
    onSuccess: async response => {
      showMessage({
        type: 'success',
        message: response?.message || 'Connection request sent.',
      });
      await invalidateConnectionQueries(target?.id);
      setNote('');
      onSuccess?.(response);
      onClose?.();
    },
  });

  const send = async () => {
    if (!target?.id) return;
    Keyboard.dismiss();
    try {
      await mutateAsync({
        user_id: target.id,
        message: note.trim() || undefined,
      });
    } catch (err) {
      showMessage({
        type: 'danger',
        message:
          err?.response?.data?.message || 'Could not send connection request.',
      });
    }
  };

  const close = () => {
    Keyboard.dismiss();
    setNote('');
    onClose?.();
  };

  return (
    <BottomSheet
      visible={!!visible && !!target}
      onClose={close}
      keyboardAvoiding
      overline="Send request"
      title={`Connect with ${target?.name?.split(' ')[0] || 'member'}`}
      subtitle={target?.headline || undefined}
      sheetStyle={{ marginBottom: keyboardPad }}
      footer={
        <View style={styles.ctaRow}>
          <View style={styles.ctaCol}>
            <Button
              type="ghost"
              label="Cancel"
              onPress={close}
              textColor={COLORS.mute}
              disabled={isPending}
            />
          </View>
          <View style={styles.ctaCol}>
            <Button label="Send request" onPress={send} loader={isPending} />
          </View>
        </View>
      }
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.noteWrap}>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Introduce yourself or share why you'd like to connect"
            placeholderTextColor={COLORS.mute}
            selectionColor={COLORS.primary}
            multiline
            maxLength={500}
            style={styles.note}
            textAlignVertical="top"
          />
        </View>
        <Typography role="micro" color={COLORS.mute} mT={6} textAlign="right">
          {note.length}/500
        </Typography>
      </ScrollView>
      <ScreenOverlayLoader visible={isPending} />
    </BottomSheet>
  );
};

export default ConnectRequestModal;

const styles = StyleSheet.create({
  noteWrap: {
    minHeight: 120,
    maxHeight: 180,
    backgroundColor: COLORS.surfaceSunken,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.input,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  note: {
    flex: 1,
    minHeight: 96,
    color: COLORS.foreground,
    fontSize: 15,
    lineHeight: 21,
    ...getFontStyle('interRegular400'),
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ctaCol: { flex: 1 },
});
