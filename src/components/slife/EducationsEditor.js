import React, { useState } from 'react';
import { View, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
//------------------
import { Typography } from '../../atomComponents';
import Button from '../customButtons/Button';
import TextField from '../customFields/TextField';
import DateField from '../customFields/DateField';
import ScreenOverlayLoader from '../ScreenOverlayLoader';
import Icon from './Icon';
import EmptyState from './EmptyState';
import SectionHeader from './SectionHeader';
import Surface from './Surface';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { useCustomMutation } from '../../query/useCustomMutation';
import {
  getEducations,
  createEducation,
  updateEducation,
  deleteEducation,
} from '../../api/educationService';
import { getProfile } from '../../api/profileService';
import { setProfile } from '../../redux/slices/appSlice';
import { formatBackendErrors, showMessage } from '../../utils';

const EMPTY_FORM = {
  institution: '',
  degree: '',
  field_of_study: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
};

const formatRange = item => {
  const start = item.start_date || '';
  if (item.is_current) return start ? `${start} — Present` : 'Present';
  if (start && item.end_date) return `${start} — ${item.end_date}`;
  return start || item.end_date || '';
};

/**
 * Module C — list / add / edit / delete educations (query + mutation pattern).
 */
const EducationsEditor = ({ compact = false, onDescriptionFocus }) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const set = key => value => setForm(prev => ({ ...prev, [key]: value }));

  const { data, isLoading, isFetching, refetch } = useCustomQuery({
    queryKey: ['educations'],
    queryFn: getEducations,
  });

  const educations = data?.educations || [];

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['educations'] });
    try {
      const response = await queryClient.fetchQuery({
        queryKey: ['profile', 'me'],
        queryFn: getProfile,
      });
      if (response?.profile) dispatch(setProfile(response.profile));
    } catch (_) {
      // The education mutation succeeded; a later profile refresh can retry sync.
      await queryClient.invalidateQueries({ queryKey: ['profile'] });
    }
  };

  const { mutateAsync: addEducation, isPending: adding } = useCustomMutation({
    mutationFn: createEducation,
    onSuccess: async response => {
      showMessage({
        type: 'success',
        message: response?.message || 'Education added.',
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      await invalidate();
    },
  });

  const { mutateAsync: saveEducation, isPending: updating } = useCustomMutation(
    {
      mutationFn: updateEducation,
      onSuccess: async response => {
        showMessage({
          type: 'success',
          message: response?.message || 'Education updated.',
        });
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
        await invalidate();
      },
    },
  );

  const { mutateAsync: removeEducation, isPending: removing } =
    useCustomMutation({
      mutationFn: deleteEducation,
      onSuccess: async response => {
        showMessage({
          type: 'success',
          message: response?.message || 'Education removed.',
        });
        await invalidate();
      },
    });

  const startEdit = item => {
    setEditingId(item.id);
    setForm({
      institution: item.institution || '',
      degree: item.degree || '',
      field_of_study: item.field_of_study || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: !!item.is_current,
      description: item.description || '',
    });
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const submitForm = async () => {
    if (!form.institution.trim()) {
      showMessage({ type: 'danger', message: 'Institution is required.' });
      return;
    }

    const payload = {
      institution: form.institution.trim(),
      degree: form.degree.trim() || undefined,
      field_of_study: form.field_of_study.trim() || undefined,
      start_date: form.start_date.trim() || undefined,
      end_date: form.is_current ? undefined : form.end_date.trim() || undefined,
      is_current: !!form.is_current,
      description: form.description.trim() || undefined,
    };

    try {
      if (editingId) {
        await saveEducation({ id: editingId, ...payload });
      } else {
        await addEducation(payload);
      }
    } catch (err) {
      const parsed = formatBackendErrors(err?.response?.data?.errors);
      const first = Object.values(parsed)[0];
      showMessage({
        type: 'danger',
        message:
          first || err?.response?.data?.message || 'Could not save education.',
      });
    }
  };

  const onDelete = async id => {
    try {
      await removeEducation(id);
    } catch (err) {
      showMessage({
        type: 'danger',
        message: err?.response?.data?.message || 'Could not remove education.',
      });
    }
  };

  const busy = adding || updating || removing;

  return (
    <View style={styles.wrap}>
      <SectionHeader
        size="sm"
        title="Education"
        mB={10}
        action={
          <Button
            type="ghost"
            size="sm"
            full={false}
            label={showForm ? 'Cancel' : 'Add'}
            textColor={COLORS.primary}
            icon={
              showForm ? null : <Icon.Plus size={14} color={COLORS.primary} />
            }
            onPress={() => {
              if (showForm) cancelForm();
              else {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setShowForm(true);
              }
            }}
          />
        }
      />

      {!compact && (
        <Typography role="bodyS" color={COLORS.body} mB={16}>
          Add schools and programs anytime. This is optional during onboarding.
        </Typography>
      )}

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={styles.loader} />
      ) : educations.length === 0 && !showForm ? (
        <Surface variant="flat" style={styles.empty}>
          <EmptyState
            compact
            icon={Icon.Doc}
            title="No education yet"
            body="Add the schools and programs that shaped your career."
            action={
              <Button
                label="Add education"
                type="outline"
                size="sm"
                full={false}
                onPress={() => setShowForm(true)}
              />
            }
            style={styles.emptyInner}
          />
        </Surface>
      ) : (
        educations.map(item => (
          <Surface key={item.id} variant="raised" style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardCopy}>
                <Typography role="displayS" color={COLORS.foreground}>
                  {item.institution}
                </Typography>
                {(item.degree || item.field_of_study) && (
                  <Typography role="bodyS" color={COLORS.body} mT={4}>
                    {[item.degree, item.field_of_study]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                )}
                {!!formatRange(item) && (
                  <Typography role="micro" color={COLORS.mute} mT={6}>
                    {formatRange(item)}
                  </Typography>
                )}
              </View>
            </View>
            <View style={styles.actions}>
              <Button
                type="outline"
                size="sm"
                full={false}
                label="Edit"
                onPress={() => startEdit(item)}
              />
              <Button
                type="ghost"
                size="sm"
                full={false}
                label="Remove"
                textColor={COLORS.destructive}
                disabled={busy}
                onPress={() => onDelete(item.id)}
              />
            </View>
          </Surface>
        ))
      )}

      {showForm && (
        <Surface variant="flat" style={styles.form}>
          <Typography role="displayS" color={COLORS.foreground} mB={16}>
            {editingId ? 'Edit education' : 'New education'}
          </Typography>
          <TextField
            label="Institution"
            placeholder="e.g. MIT"
            value={form.institution}
            onChangeText={set('institution')}
            autoCapitalize="words"
            isRequired
          />
          <TextField
            label="Degree"
            placeholder="e.g. MBA"
            value={form.degree}
            onChangeText={set('degree')}
          />
          <TextField
            label="Field of study"
            placeholder="e.g. Entrepreneurship"
            value={form.field_of_study}
            onChangeText={set('field_of_study')}
          />
          <DateField
            label="Start date"
            placeholder="Select start date"
            value={form.start_date}
            onChange={next => {
              setForm(prev => {
                const nextEnd =
                  prev.end_date && next && prev.end_date < next
                    ? ''
                    : prev.end_date;
                return {
                  ...prev,
                  start_date: next,
                  end_date: nextEnd,
                };
              });
            }}
            maximumDate={new Date()}
          />
          {!form.is_current && (
            <DateField
              label="End date"
              placeholder="Select end date"
              value={form.end_date}
              onChange={set('end_date')}
              minimumDate={
                form.start_date
                  ? (() => {
                      const [y, m, d] = form.start_date.split('-').map(Number);
                      return new Date(y, m - 1, d, 12, 0, 0, 0);
                    })()
                  : undefined
              }
              maximumDate={new Date()}
            />
          )}
          <Pressable
            onPress={() =>
              setForm(prev => ({ ...prev, is_current: !prev.is_current }))
            }
            style={styles.checkRow}
          >
            <View style={[styles.box, form.is_current && styles.boxOn]}>
              {form.is_current && (
                <Icon.Check
                  size={14}
                  color={COLORS.primaryForeground}
                  strokeWidth={3}
                />
              )}
            </View>
            <Typography role="bodyS" color={COLORS.body}>
              Currently studying here
            </Typography>
          </Pressable>
          <TextField
            label="Description"
            placeholder="Optional notes"
            value={form.description}
            onChangeText={set('description')}
            multiline
            onFocus={() => onDescriptionFocus?.()}
          />
          <Button
            label={editingId ? 'Update education' : 'Save education'}
            onPress={submitForm}
            loader={busy}
          />
        </Surface>
      )}

      {isFetching && !isLoading && (
        <ActivityIndicator color={COLORS.mute} style={styles.refresh} />
      )}

      {!showForm && educations.length > 0 && (
        <View style={styles.refreshLink}>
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
      <ScreenOverlayLoader visible={busy} />
    </View>
  );
};

export default EducationsEditor;

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
  },
  loader: { marginVertical: 24 },
  empty: {
    marginBottom: 12,
  },
  emptyInner: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  card: {
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
  },
  cardCopy: { flex: 1, minWidth: 0 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  form: {
    marginTop: 4,
    marginBottom: 12,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  box: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  refresh: { marginTop: 8 },
  refreshLink: { alignItems: 'center', paddingVertical: 4 },
});
