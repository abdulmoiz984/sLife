import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
//------------------
import { SafeAreaWrapper, Typography } from '../atomComponents';
import { Button, TextField, ScreenOverlayLoader } from '../components';
import {
  Icon,
  IconButton,
  Overline,
  UploadTile,
  EducationsEditor,
  ProfilePhotoSheet,
} from '../components/slife';
import {
  WizardHeader,
  PhotoPicker,
  ChipGroupField,
  OptionsWarning,
} from '../components/wizard';
import { COLORS } from '../globalStyle/Theme';
import { useCustomQuery } from '../query/useCustomQuery';
import { useCustomMutation } from '../query/useCustomMutation';
import {
  getProfile,
  getProfileOptions,
  updateBasicInfo,
  updateProfessionalInfo,
  updateOrganization,
  updateVerificationDocuments,
  updateBioInterests,
  updateNetworkingGoals,
} from '../api/profileService';
import {
  mergeProfile,
  mergeProfileData,
  setProfile,
} from '../redux/slices/appSlice';
import {
  digitsOnly,
  formatBackendErrors,
  maskUsPhoneWithCode,
  showMessage,
} from '../utils';
import { pickUploadAsset, pickPdfDocument } from '../helpers/pickMedia';

const STEPS = [
  'Basic Information',
  'Professional Information',
  'Organization',
  'Verification Documents',
  'Bio & Interests',
  'Networking Goals',
];

const emptyOptions = {
  industries: [],
  professional_roles: [],
  organization_sizes: [],
  interests: [],
  networking_goals: [],
  verification_document_types: [],
};

/**
 * Edit Profile — same Module B endpoints as onboarding VerifyScreen,
 * for users who already completed profile.
 */
const ProfileSetupScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const reduxUser = useSelector(state => state.app.user);
  const reduxProfile = useSelector(state => state.app.profile);

  const cachedBasic = reduxProfile?.basic_info || {};
  const cachedProfessional = reduxProfile?.professional_info || {};
  const cachedOrganization = reduxProfile?.organization || {};
  const cachedVerification = reduxProfile?.verification || {};
  const cachedBioInterests = reduxProfile?.bio_interests || {};

  const [step, setStep] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const formDirtyRef = useRef(false);

  const [fullName, setFullName] = useState(
    cachedBasic.full_name || reduxUser?.full_name || '',
  );
  const [phone, setPhone] = useState(
    digitsOnly(cachedBasic.phone_number || ''),
  );
  const [location, setLocation] = useState(cachedBasic.location || '');
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(
    cachedBasic.profile_photo_url || null,
  );
  const [photoSheetVisible, setPhotoSheetVisible] = useState(false);

  const [title, setTitle] = useState(
    cachedProfessional.professional_title || '',
  );
  const [industry, setIndustry] = useState(cachedProfessional.industry || '');
  const [years, setYears] = useState(
    cachedProfessional.years_of_experience != null
      ? String(cachedProfessional.years_of_experience)
      : '',
  );
  const [role, setRole] = useState(cachedProfessional.professional_role || '');

  const [company, setCompany] = useState(cachedOrganization.company_name || '');
  const [orgSize, setOrgSize] = useState(
    cachedOrganization.organization_size || '',
  );
  const [website, setWebsite] = useState(cachedOrganization.website || '');

  const [linkedin, setLinkedin] = useState(
    cachedVerification.linkedin_or_portfolio_url || '',
  );
  const [docFiles, setDocFiles] = useState({});

  const [bio, setBio] = useState(cachedBioInterests.bio || '');
  const [selectedInterests, setSelectedInterests] = useState(
    (cachedBioInterests.interests || []).map(i =>
      typeof i === 'string' ? i : i.value,
    ),
  );
  const [selectedGoals, setSelectedGoals] = useState(
    (reduxProfile?.networking_goals || []).map(g =>
      typeof g === 'string' ? g : g.value,
    ),
  );

  const {
    data: optionsRes,
    isLoading: optionsLoading,
    isError: optionsError,
  } = useCustomQuery({
    queryKey: ['profileOptions'],
    queryFn: getProfileOptions,
  });

  const {
    data: profileRes,
    isLoading: profileLoading,
    isPlaceholderData: profileIsPlaceholder,
  } = useCustomQuery({
    queryKey: ['profile', 'me'],
    queryFn: getProfile,
    placeholderData: reduxProfile
      ? { success: true, profile: reduxProfile }
      : undefined,
    staleTime: 60_000,
  });

  const options = optionsRes?.options || emptyOptions;

  const applyProfile = useCallback(
    profile => {
      if (!profile) return;
      dispatch(setProfile(profile));

      const b = profile.basic_info || {};
      setFullName(b.full_name || reduxUser?.full_name || '');
      setPhone(digitsOnly(b.phone_number || ''));
      setLocation(b.location || '');
      setPhotoUrl(b.profile_photo_url || null);

      const p = profile.professional_info || {};
      setTitle(p.professional_title || '');
      setIndustry(p.industry || '');
      setYears(
        p.years_of_experience != null ? String(p.years_of_experience) : '',
      );
      setRole(p.professional_role || '');

      const o = profile.organization || {};
      setCompany(o.company_name || '');
      setOrgSize(o.organization_size || '');
      setWebsite(o.website || '');

      const v = profile.verification || {};
      setLinkedin(v.linkedin_or_portfolio_url || '');

      const bi = profile.bio_interests || {};
      setBio(bi.bio || '');
      setSelectedInterests(
        (bi.interests || []).map(i => (typeof i === 'string' ? i : i.value)),
      );
      setSelectedGoals(
        (profile.networking_goals || []).map(g =>
          typeof g === 'string' ? g : g.value,
        ),
      );
    },
    [dispatch, reduxUser?.full_name],
  );

  useEffect(() => {
    if (
      hydrated ||
      profileIsPlaceholder ||
      formDirtyRef.current ||
      !profileRes?.success ||
      !profileRes?.profile
    )
      return;
    applyProfile(profileRes.profile);
    setHydrated(true);
  }, [profileRes, profileIsPlaceholder, hydrated, applyProfile]);

  const toggleValue = (arr, setArr, value) => {
    formDirtyRef.current = true;
    setArr(
      arr.includes(value) ? arr.filter(x => x !== value) : [...arr, value],
    );
  };

  const changeField = setter => value => {
    formDirtyRef.current = true;
    setter(value);
  };

  const optionsReadyForStep = useMemo(() => {
    switch (step) {
      case 1:
        return (
          options.industries.length > 0 && options.professional_roles.length > 0
        );
      case 2:
        return true;
      case 4:
        return options.interests.length > 0;
      case 5:
        return options.networking_goals.length > 0;
      default:
        return true;
    }
  }, [step, options]);

  const canContinue = useMemo(() => {
    switch (step) {
      case 0:
        return !!(fullName.trim() && phone.trim() && location.trim());
      case 1:
        return !!(
          title.trim() &&
          industry &&
          years !== '' &&
          !Number.isNaN(Number(years)) &&
          role
        );
      case 2:
        return true;
      case 3:
        return !!linkedin.trim();
      case 4:
        return selectedInterests.length >= 2;
      case 5:
        return selectedGoals.length >= 1;
      default:
        return false;
    }
  }, [
    step,
    fullName,
    phone,
    location,
    title,
    industry,
    years,
    role,
    linkedin,
    selectedInterests,
    selectedGoals,
  ]);

  const handleApiError = err => {
    const response = err?.response;
    const parsed = formatBackendErrors(response?.data?.errors);
    const firstFieldError = Object.values(parsed)[0];
    showMessage({
      type: 'danger',
      message:
        firstFieldError ||
        response?.data?.message ||
        'Could not save this step. Please try again.',
    });
  };

  const afterSave = async (response, nextStepIndex, { finish } = {}) => {
    if (response?.profile) {
      dispatch(mergeProfile(response.profile));
      queryClient.setQueryData(['profile', 'me'], current => ({
        ...(current || {}),
        success: true,
        profile: mergeProfileData(current?.profile, response.profile),
      }));
    }
    await queryClient.invalidateQueries({ queryKey: ['profile'] });

    showMessage({
      type: 'success',
      message: response?.message || 'Saved.',
    });

    if (finish) {
      navigation.goBack();
      return;
    }
    setStep(nextStepIndex);
  };

  const { mutateAsync: saveBasic } = useCustomMutation({
    mutationFn: updateBasicInfo,
  });
  const { mutateAsync: saveProfessional } = useCustomMutation({
    mutationFn: updateProfessionalInfo,
  });
  const { mutateAsync: saveOrganization } = useCustomMutation({
    mutationFn: updateOrganization,
  });
  const { mutateAsync: saveVerification } = useCustomMutation({
    mutationFn: updateVerificationDocuments,
  });
  const { mutateAsync: saveBio } = useCustomMutation({
    mutationFn: updateBioInterests,
  });
  const { mutateAsync: saveGoals } = useCustomMutation({
    mutationFn: updateNetworkingGoals,
  });

  const openPhotoSheet = () => setPhotoSheetVisible(true);
  const closePhotoSheet = () => setPhotoSheetVisible(false);

  const pickPhoto = () => {
    closePhotoSheet();
    setTimeout(async () => {
      const asset = await pickUploadAsset({ mediaType: 'photo' });
      if (asset) {
        formDirtyRef.current = true;
        setPhoto(asset);
        setPhotoUrl(asset.uri);
      }
    }, 250);
  };

  const removePhoto = () => {
    formDirtyRef.current = true;
    setPhoto(null);
    // Keep remote URL cleared only for newly picked local photo;
    // if user had server photo, clearing means don't re-upload — revert display to remote on next load.
    setPhotoUrl(null);
    closePhotoSheet();
  };

  const pickDoc = async docValue => {
    try {
      const asset = await pickPdfDocument();
      if (asset) {
        formDirtyRef.current = true;
        setDocFiles(prev => ({ ...prev, [docValue]: asset }));
      }
    } catch (_) {
      showMessage({
        type: 'danger',
        message: 'Could not open the PDF picker. Please try again.',
      });
    }
  };

  const submitStep = async () => {
    if (saving) return;
    if (!optionsReadyForStep && step !== 0 && step !== 2 && step !== 3) {
      showMessage({
        type: 'danger',
        message:
          'Profile options are not available from the server yet. Please try again later.',
      });
      return;
    }

    setSaving(true);
    try {
      if (step === 0) {
        const body = {
          full_name: fullName.trim(),
          phone_number: maskUsPhoneWithCode(phone).trim(),
          location: location.trim(),
        };
        if (photo) body.profile_photo = photo;
        const res = await saveBasic(body);
        await afterSave(res, 1);
      } else if (step === 1) {
        const res = await saveProfessional({
          professional_title: title.trim(),
          industry,
          years_of_experience: Number(years),
          professional_role: role,
        });
        await afterSave(res, 2);
      } else if (step === 2) {
        const res = await saveOrganization({
          company_name: company.trim(),
          organization_size: orgSize || undefined,
          website: website.trim() || undefined,
        });
        await afterSave(res, 3);
      } else if (step === 3) {
        const body = {
          linkedin_or_portfolio_url: linkedin.trim(),
          ...docFiles,
        };
        const res = await saveVerification(body);
        await afterSave(res, 4);
      } else if (step === 4) {
        const res = await saveBio({
          bio: bio.trim(),
          interests: selectedInterests,
        });
        await afterSave(res, 5);
      } else if (step === 5) {
        const res = await saveGoals({
          networking_goals: selectedGoals,
        });
        await afterSave(res, 5, { finish: true });
      }
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const skipOrganization = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await saveOrganization({});
      await afterSave(res, 3);
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const bootLoading = optionsLoading || profileLoading;

  return (
    <SafeAreaWrapper keyboardAvoid bgColor={COLORS.background}>
      <WizardHeader
        step={step}
        total={STEPS.length}
        title={STEPS[step]}
        subtitle="Updates sync to your live profile. Only fields supported by the API are editable here."
        left={
          <IconButton
            icon={step > 0 ? Icon.ArrowLeft : Icon.Close}
            variant="outline"
            accessibilityLabel={step > 0 ? 'Back' : 'Close'}
            onPress={() => (step > 0 ? setStep(step - 1) : navigation.goBack())}
          />
        }
        center={<Overline color={COLORS.textTertiary}>Edit profile</Overline>}
        right={
          <Button
            type="ghost"
            size="sm"
            full={false}
            label="Done"
            textColor={COLORS.primary}
            onPress={() => navigation.goBack()}
            disabled={saving}
          />
        }
      />

      {bootLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={COLORS.primary} />
          <Typography role="caption" color={COLORS.body} mT={12}>
            Loading profile…
          </Typography>
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {(optionsError ||
            (step !== 0 &&
              step !== 3 &&
              step !== 2 &&
              !optionsReadyForStep)) && (
            <OptionsWarning message="Server returned empty profile options for this step. See docs/api-issues.md." />
          )}

          {step === 0 && (
            <>
              <PhotoPicker
                uri={photoUrl}
                onPress={openPhotoSheet}
                label="Profile photo"
              />
              <TextField
                label="Full name"
                value={fullName}
                onChangeText={changeField(setFullName)}
                placeholder="Your full name"
                isRequired
              />
              <TextField
                label="Phone"
                value={maskUsPhoneWithCode(phone)}
                onChangeText={text => {
                  formDirtyRef.current = true;
                  setPhone(digitsOnly(text));
                }}
                placeholder="+1 555-123-4567"
                keyboardType="phone-pad"
                isRequired
              />
              <TextField
                label="Location"
                value={location}
                onChangeText={changeField(setLocation)}
                placeholder="e.g. New York, NY or Los Angeles, CA"
                isRequired
              />
            </>
          )}

          {step === 1 && (
            <>
              <TextField
                label="Professional title"
                value={title}
                onChangeText={changeField(setTitle)}
                placeholder="e.g. Software Engineer"
                isRequired
              />
              <ChipGroupField
                label="Industry"
                options={options.industries}
                value={industry}
                onSelect={value => {
                  formDirtyRef.current = true;
                  setIndustry(value);
                }}
              />
              <TextField
                label="Years of experience"
                value={years}
                onChangeText={changeField(setYears)}
                keyboardType="number-pad"
                placeholder="e.g. 5"
                isRequired
              />
              <ChipGroupField
                label="Professional role"
                options={options.professional_roles}
                value={role}
                onSelect={value => {
                  formDirtyRef.current = true;
                  setRole(value);
                }}
              />
            </>
          )}

          {step === 2 && (
            <>
              <TextField
                label="Company / organization"
                placeholder="Company, clinic, firm, school, or Freelance"
                value={company}
                onChangeText={changeField(setCompany)}
              />
              <ChipGroupField
                label="Organization size"
                options={options.organization_sizes}
                value={orgSize}
                onSelect={value => {
                  formDirtyRef.current = true;
                  setOrgSize(value);
                }}
              />
              <TextField
                label="Website"
                placeholder="https://"
                value={website}
                onChangeText={changeField(setWebsite)}
                autoCapitalize="none"
                keyboardType="url"
              />
              <Button
                type="ghost"
                size="sm"
                label="Skip for now"
                textColor={COLORS.mute}
                onPress={skipOrganization}
              />
              <View style={styles.eduBlock}>
                <EducationsEditor compact />
              </View>
            </>
          )}

          {step === 3 && (
            <>
              <TextField
                label="LinkedIn or portfolio URL"
                placeholder="https://linkedin.com/in/you"
                value={linkedin}
                onChangeText={changeField(setLinkedin)}
                autoCapitalize="none"
                keyboardType="url"
                isRequired
              />
              <UploadTile
                label="Employee Reference Letter"
                required={false}
                subtitle="Tap to upload PDF"
                done={!!docFiles.employee_reference_letter}
                fileName={docFiles.employee_reference_letter?.fileName}
                onPress={() => pickDoc('employee_reference_letter')}
              />
            </>
          )}

          {step === 4 && (
            <>
              <TextField
                label="Professional bio"
                placeholder="A short summary of who you are and what you do."
                value={bio}
                onChangeText={changeField(setBio)}
                multiline
                maxLength={500}
                mB={6}
              />
              <Typography
                role="micro"
                color={COLORS.mute}
                mB={18}
                textAlign="right"
              >
                {(bio ?? '').length}/500
              </Typography>
              <ChipGroupField
                label="Professional interests"
                hint="Select at least 2"
                options={options.interests}
                values={selectedInterests}
                onSelect={value =>
                  toggleValue(selectedInterests, setSelectedInterests, value)
                }
              />
            </>
          )}

          {step === 5 && (
            <>
              <Typography role="bodyS" color={COLORS.body} mB={16}>
                Tell us what you are looking for. We will tailor your matches.
              </Typography>
              <ChipGroupField
                options={options.networking_goals}
                values={selectedGoals}
                onSelect={value =>
                  toggleValue(selectedGoals, setSelectedGoals, value)
                }
              />
            </>
          )}
        </ScrollView>
      )}

      <View style={styles.footer}>
        <Button
          size="lg"
          label={step === STEPS.length - 1 ? 'Save profile' : 'Continue'}
          disabled={
            !canContinue || bootLoading || !optionsReadyForStep || saving
          }
          onPress={submitStep}
        />
      </View>
      <ProfilePhotoSheet
        visible={photoSheetVisible}
        onClose={closePhotoSheet}
        onChooseGallery={pickPhoto}
        onRemove={removePhoto}
        canRemove={!!photo || !!photoUrl}
      />
      <ScreenOverlayLoader visible={saving || bootLoading} />
    </SafeAreaWrapper>
  );
};

export default ProfileSetupScreen;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eduBlock: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    backgroundColor: COLORS.background,
  },
});
