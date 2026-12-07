import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
//------------------
import { Typography } from '../../atomComponents';
import { Button, ScreenOverlayLoader } from '../../components';
import Chip from './Chip';
import BottomSheet from './BottomSheet';
import SectionLabel from './SectionLabel';
import { COLORS, RADIUS, getFontStyle } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import { createReport, getReportReasons } from '../../api/reportService';
import { showMessage } from '../../utils';

/**
 * Module F — report a member with reason from GET /reports/reasons.
 * On details focus: enlarge the sheet and lift it above the keyboard
 * (instead of trapping the field in a tiny scroll region).
 */
const ReportMemberModal = ({ visible, target, onClose, onSuccess }) => {
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [detailsFocused, setDetailsFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const { data, isLoading } = useCustomQuery({
    queryKey: ['reportReasons'],
    queryFn: getReportReasons,
    enabled: !!visible,
  });

  const reasons = data?.reasons || [];

  useEffect(() => {
    if (!visible) {
      setReason('');
      setDetails('');
      setDetailsFocused(false);
      setKeyboardHeight(0);
      return undefined;
    }

    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = e => {
      setKeyboardHeight(e?.endCoordinates?.height || 0);
    };
    const onHide = () => {
      setKeyboardHeight(0);
      setDetailsFocused(false);
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const { mutateAsync, isPending } = useCustomMutation({
    mutationFn: createReport,
    onSuccess: response => {
      showMessage({
        type: 'success',
        message: response?.message || 'Report submitted.',
      });
      onSuccess?.(response);
      onClose?.();
    },
  });

  const submit = async () => {
    if (!target?.id) return;
    if (!reason) {
      showMessage({ type: 'danger', message: 'Please select a reason.' });
      return;
    }
    Keyboard.dismiss();
    try {
      await mutateAsync({
        user_id: target.id,
        reason,
        details: details.trim() || undefined,
      });
    } catch (err) {
      showMessage({
        type: 'danger',
        message: err?.response?.data?.message || 'Could not submit report.',
      });
    }
  };

  const close = () => {
    Keyboard.dismiss();
    onClose?.();
  };

  const expanded = detailsFocused || keyboardHeight > 0;
  // Lift sheet with keyboard on both platforms (Modal often ignores adjustResize).
  const sheetLift =
    keyboardHeight > 0 ? Math.max(keyboardHeight - insets.bottom, 0) : 0;

  return (
    <BottomSheet
      visible={!!visible && !!target}
      onClose={close}
      keyboardAvoiding
      overline="Safety"
      title={`Report ${target?.name?.split(' ')[0] || 'member'}`}
      subtitle={
        expanded
          ? undefined
          : 'Reports are reviewed by the S-Life team. False reports may affect your membership.'
      }
      maxHeight={expanded ? '92%' : '78%'}
      minHeight={expanded ? '58%' : undefined}
      sheetStyle={{
        marginBottom: Platform.OS === 'android' ? sheetLift : 0,
      }}
      footer={
        <View style={styles.ctaRow}>
          {expanded ? (
            <View style={styles.ctaCol}>
              <Button
                type="ghost"
                label="Back"
                onPress={() => {
                  Keyboard.dismiss();
                  setDetailsFocused(false);
                }}
                textColor={COLORS.mute}
                disabled={isPending}
              />
            </View>
          ) : (
            <View style={styles.ctaCol}>
              <Button
                type="ghost"
                label="Cancel"
                onPress={close}
                textColor={COLORS.mute}
                disabled={isPending}
              />
            </View>
          )}
          <View style={styles.ctaCol}>
            <Button
              type="destructive"
              label="Submit report"
              onPress={submit}
              loader={isPending}
              disabled={!reason}
            />
          </View>
        </View>
      }
    >
      <ScrollView
        style={[styles.scroll, expanded && styles.scrollExpanded]}
        contentContainerStyle={styles.scrollBody}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {!expanded && (
          <>
            <SectionLabel mB={10}>Reason</SectionLabel>
            {isLoading ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : (
              <View style={styles.chips}>
                {reasons.map(item => (
                  <Chip
                    key={item.value}
                    label={item.label}
                    active={reason === item.value}
                    onPress={() => setReason(item.value)}
                  />
                ))}
              </View>
            )}
          </>
        )}

        <SectionLabel mB={10} style={!expanded && styles.detailsLabel}>
          Details (optional)
        </SectionLabel>
        <View style={[styles.noteWrap, expanded && styles.noteWrapExpanded]}>
          <TextInput
            value={details}
            onChangeText={setDetails}
            placeholder="Add context that helps our review team"
            placeholderTextColor={COLORS.mute}
            selectionColor={COLORS.primary}
            multiline
            maxLength={2000}
            style={styles.note}
            textAlignVertical="top"
            onFocus={() => setDetailsFocused(true)}
            onBlur={() => {
              if (!keyboardHeight) setDetailsFocused(false);
            }}
            autoFocus={false}
          />
        </View>
        <Typography role="micro" color={COLORS.mute} mT={6} textAlign="right">
          {details.length}/2000
        </Typography>

        {expanded && !!reason && (
          <Typography role="caption" color={COLORS.body} mT={12}>
            Reason: {reasons.find(r => r.value === reason)?.label || reason}
          </Typography>
        )}
      </ScrollView>
      <ScreenOverlayLoader visible={isPending} />
    </BottomSheet>
  );
};

export default ReportMemberModal;

const styles = StyleSheet.create({
  scroll: { maxHeight: 300 },
  scrollExpanded: { maxHeight: 420, flexGrow: 1 },
  scrollBody: { paddingBottom: 8, flexGrow: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  detailsLabel: { marginTop: 8 },
  noteWrap: {
    minHeight: 104,
    backgroundColor: COLORS.surfaceSunken,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.input,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noteWrapExpanded: {
    minHeight: 180,
    flexGrow: 1,
  },
  note: {
    flex: 1,
    minHeight: 80,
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
