import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
//------------------
import { Typography } from '../../atomComponents';
import { Button, TextField } from '../../components';
import {
  Chip,
  Icon,
  IconButton,
  Overline,
  Surface,
} from '../../components/slife';
import { COLORS, RADIUS, SHADOW } from '../../globalStyle/Theme';
import { useCustomQuery } from '../../query/useCustomQuery';
import { getProfileOptions } from '../../api/profileService';
import { useSubscriptionMe } from '../../hooks/useSubscriptionMe';
import { useSubscriptionEnabled } from '../../hooks/useSubscriptionEnabled';
import {
  SUBSCRIPTION_UNAVAILABLE_MESSAGE,
  showSubscriptionUnavailable,
} from '../../helpers/appConfig';

const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View style={styles.section}>
      <Pressable onPress={() => setOpen(!open)} style={styles.sectionHead}>
        <Typography role="displayS" color={COLORS.foreground}>
          {title}
        </Typography>
        <View style={open ? styles.chevronOpen : null}>
          <Icon.ChevronDown size={18} color={COLORS.primary} />
        </View>
      </Pressable>
      {open ? <View style={styles.sectionBody}>{children}</View> : null}
    </View>
  );
};

const FiltersScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { isSubscribed } = useSubscriptionMe();
  const { subscriptionEnabled } = useSubscriptionEnabled();
  const initial = route?.params?.filters || {};
  const [industry, setIndustry] = useState(initial.industry || '');
  const [role, setRole] = useState(initial.professional_role || '');
  const [orgSize, setOrgSize] = useState(initial.organization_size || '');
  const [location, setLocation] = useState(initial.location || '');

  const { data: optionsRes } = useCustomQuery({
    queryKey: ['profileOptions'],
    queryFn: getProfileOptions,
  });

  const options = optionsRes?.options || {};
  const industries = options.industries || [];
  const roles = options.professional_roles || [];
  const sizes = options.organization_sizes || [];

  const activeCount = useMemo(
    () => [industry, role, orgSize, location.trim()].filter(Boolean).length,
    [industry, role, orgSize, location],
  );

  const apply = async () => {
    const filters = {};
    if (industry) filters.industry = industry;
    if (role) filters.professional_role = role;
    if (orgSize) filters.organization_size = orgSize;
    if (location.trim()) filters.location = location.trim();

    if (!isSubscribed && Object.keys(filters).length) return;

    navigation.navigate('MainTabs', {
      screen: 'DiscoverTab',
      params: { filters },
    });
  };

  const reset = () => {
    setIndustry('');
    setRole('');
    setOrgSize('');
    setLocation('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Close filters"
      />
      <View style={[styles.sheet, { marginTop: insets.top + 24 }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <View style={styles.headerTitles}>
            <Overline>The Directory</Overline>
            <Typography role="displayM" color={COLORS.foreground} mT={2}>
              Search Filters
            </Typography>
          </View>
          <IconButton
            icon={Icon.Close}
            variant="filled"
            accessibilityLabel="Close"
            onPress={() => navigation.goBack()}
          />
        </View>
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Typography role="caption" color={COLORS.mute} mB={16}>
            Text search is always free. Industry, role, size, and location are
            advanced filters (subscription / trial gated on the API).
          </Typography>
          {!isSubscribed && (
            <Surface
              variant="gold"
              padding={14}
              radius={RADIUS.lg}
              shadow={false}
              style={styles.premiumNote}
            >
              <View style={styles.premiumNoteTitle}>
                <Icon.Lock size={14} color={COLORS.gold} />
                <Overline color={COLORS.gold}>Premium filters</Overline>
              </View>
              <Typography role="caption" color={COLORS.body} mT={8}>
                {subscriptionEnabled
                  ? 'Explore the available filters below. Subscribe when you are ready to apply them to Discover.'
                  : `Advanced filters are not available right now. ${SUBSCRIPTION_UNAVAILABLE_MESSAGE}`}
              </Typography>
            </Surface>
          )}

          <FilterSection title="Industry">
            {industries.length === 0 ? (
              <Typography role="caption" color={COLORS.mute}>
                No industry options from server yet.
              </Typography>
            ) : (
              <View style={styles.chips}>
                {industries.map(item => (
                  <Chip
                    key={item.value}
                    label={item.label}
                    active={industry === item.value}
                    onPress={() =>
                      setIndustry(industry === item.value ? '' : item.value)
                    }
                  />
                ))}
              </View>
            )}
          </FilterSection>

          <FilterSection title="Professional role" defaultOpen={false}>
            {roles.length === 0 ? (
              <Typography role="caption" color={COLORS.mute}>
                No role options from server yet.
              </Typography>
            ) : (
              <View style={styles.chips}>
                {roles.map(item => (
                  <Chip
                    key={item.value}
                    label={item.label}
                    active={role === item.value}
                    onPress={() =>
                      setRole(role === item.value ? '' : item.value)
                    }
                  />
                ))}
              </View>
            )}
          </FilterSection>

          <FilterSection title="Organization size" defaultOpen={false}>
            {sizes.length === 0 ? (
              <Typography role="caption" color={COLORS.mute}>
                No size options from server yet.
              </Typography>
            ) : (
              <View style={styles.chips}>
                {sizes.map(item => (
                  <Chip
                    key={item.value}
                    label={item.label}
                    active={orgSize === item.value}
                    onPress={() =>
                      setOrgSize(orgSize === item.value ? '' : item.value)
                    }
                  />
                ))}
              </View>
            )}
          </FilterSection>

          <FilterSection title="Location (USA & Worldwide)" defaultOpen={true}>
            <TextField
              label="Enter your location"
              placeholder="e.g. New York, Los Angeles, Chicago, Texas, Florida"
              value={location}
              onChangeText={setLocation}
              autoCapitalize="words"
              leftIcon={<Icon.Pin size={18} color={COLORS.mute} />}
            />
            <Typography role="caption" color={COLORS.mute} mT={2}>
              Search members across any city or state in the USA.
            </Typography>
          </FilterSection>
        </ScrollView>
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.col}>
            <Button
              type="outline"
              label="Reset"
              textColor={COLORS.mute}
              onPress={reset}
            />
          </View>
          <View style={styles.col}>
            <Button
              label={
                !isSubscribed
                  ? subscriptionEnabled
                    ? 'Unlock filters'
                    : 'Filters unavailable'
                  : activeCount
                  ? `Apply ${activeCount} filter${activeCount > 1 ? 's' : ''}`
                  : 'Show results'
              }
              onPress={
                isSubscribed
                  ? apply
                  : subscriptionEnabled
                  ? () => navigation.navigate('SubscriptionScreen')
                  : showSubscriptionUnavailable
              }
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default FiltersScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.scrim,
  },
  sheet: {
    flex: 1,
    backgroundColor: COLORS.surfaceOverlay,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.hairlineStrong,
    paddingTop: 10,
    ...SHADOW.float,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.hairlineStrong,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 12,
  },
  headerTitles: {
    flex: 1,
    minWidth: 0,
  },
  premiumNote: {
    marginBottom: 16,
  },
  premiumNoteTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  section: { borderTopWidth: 1, borderTopColor: COLORS.hairline },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  sectionBody: { paddingBottom: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surfaceOverlay,
  },
  col: { flex: 1 },
});
