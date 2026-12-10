import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Keyboard,
  Linking,
} from 'react-native';
import { useDispatch } from 'react-redux';
//------------------
import {
  FormController,
  SafeAreaWrapper,
  Typography,
} from '../../atomComponents';
import {
  Button,
  AppLogo,
  TextField,
  ScreenOverlayLoader,
} from '../../components';
import { Icon, IconButton, Overline } from '../../components/slife';
import { COLORS, RADIUS } from '../../globalStyle/Theme';
import { BRAND } from '../../constants';
import { register } from '../../api/authService';
import { useCustomMutation } from '../../query/useCustomMutation';
import { onRegisterSuccess } from '../../query/partials/responseManager';
import validatoinSchema from '../../validations';
import { formatBackendErrors } from '../../utils';

const SignupScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  const { mutateAsync: requestRegister, isPending } = useCustomMutation({
    mutationFn: register,
    onSuccess: (response, values) => {
      onRegisterSuccess(response, values?.email, navigation, dispatch);
    },
  });

  const handleRegister = (values, { setErrors }) => {
    Keyboard.dismiss();
    requestRegister(values).catch(err => {
      const parsedErrors = formatBackendErrors(err?.response?.data?.errors);
      if (Object.keys(parsedErrors).length) {
        setErrors(parsedErrors);
      }
    });
  };

  return (
    <SafeAreaWrapper keyboardAvoid bgColor={COLORS.background}>
      <View style={styles.topHeader}>
        <IconButton
          icon={Icon.ArrowLeft}
          variant="outline"
          accessibilityLabel="Back"
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.replace('LoginScreen');
            }
          }}
        />
        <AppLogo size={30} />
        <View style={styles.spacer} />
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSpacer} />

        <Overline textAlign="center">Request Membership</Overline>
        <Typography
          role="displayL"
          color={COLORS.foreground}
          textAlign="center"
          mT={8}
        >
          Join the network.
        </Typography>
        <Typography
          role="bodyS"
          color={COLORS.body}
          textAlign="center"
          mT={10}
          style={styles.sub}
        >
          Every application is reviewed. Only verified professionals are
          admitted.
        </Typography>

        <FormController
          initialValues={{
            full_name: '',
            email: '',
            password: '',
            password_confirmation: '',
            terms_accepted: false,
          }}
          validationSchema={validatoinSchema.authValidations.SignUpSchema}
          onSubmit={handleRegister}
        >
          {({
            handleSubmit,
            handleChange,
            handleBlur,
            values,
            errors,
            setFieldValue,
          }) => (
            <View style={styles.form}>
              <TextField
                label="Full name"
                value={values.full_name}
                onChangeText={handleChange('full_name')}
                onBlur={handleBlur('full_name')}
                error={errors.full_name}
                placeholder="e.g. Jordan Everly"
                autoCapitalize="words"
              />
              <TextField
                label="Business email"
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                error={errors.email}
                placeholder="you@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
                textContentType="username"
                autoComplete="email"
              />
              <TextField
                label="Password"
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                error={errors.password}
                placeholder="Minimum 10 characters"
                secureTextEntry
                textContentType="newPassword"
                autoComplete="new-password"
              />
              <TextField
                label="Confirm password"
                value={values.password_confirmation}
                onChangeText={handleChange('password_confirmation')}
                onBlur={handleBlur('password_confirmation')}
                error={errors.password_confirmation}
                placeholder="Re-enter password"
                secureTextEntry
                textContentType="newPassword"
                autoComplete="new-password"
              />

              <Pressable
                onPress={() =>
                  setFieldValue('terms_accepted', !values.terms_accepted)
                }
                style={styles.checkRow}
              >
                <View
                  style={[styles.box, values.terms_accepted && styles.boxOn]}
                >
                  {values.terms_accepted && (
                    <Icon.Check
                      size={15}
                      color={COLORS.primaryForeground}
                      strokeWidth={3}
                    />
                  )}
                </View>
                <Typography
                  role="caption"
                  color={COLORS.body}
                  LineHeight={19}
                  style={styles.checkCopy}
                >
                  I agree to the{' '}
                  <Typography
                    role="caption"
                    color={COLORS.primary}
                    style={styles.underline}
                    onPress={() => Linking.openURL(BRAND.termsUrl)}
                  >
                    Terms
                  </Typography>{' '}
                  and{' '}
                  <Typography
                    role="caption"
                    color={COLORS.primary}
                    style={styles.underline}
                    onPress={() => Linking.openURL(BRAND.privacyUrl)}
                  >
                    Privacy Policy
                  </Typography>
                  , and consent to identity verification.
                </Typography>
              </Pressable>
              {!!errors.terms_accepted && (
                <Typography role="caption" color={COLORS.destructive} mB={12}>
                  {errors.terms_accepted}
                </Typography>
              )}

              <Button
                label="Create account"
                size="lg"
                onPress={handleSubmit}
                disabled={!values.terms_accepted}
              />
            </View>
          )}
        </FormController>

        <View style={styles.footer}>
          <Typography role="caption" color={COLORS.body} textAlign="center">
            Already a member?{' '}
            <Typography
              role="label"
              color={COLORS.primary}
              onPress={() => navigation.replace('LoginScreen')}
            >
              Log in
            </Typography>
          </Typography>
        </View>
      </ScrollView>
      <ScreenOverlayLoader visible={isPending} />
    </SafeAreaWrapper>
  );
};

export default SignupScreen;

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  spacer: {
    width: 40,
  },
  headerSpacer: {
    height: 16,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  sub: {
    maxWidth: 320,
    alignSelf: 'center',
  },
  form: {
    marginTop: 32,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingTop: 4,
    marginBottom: 16,
  },
  box: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xs,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkCopy: {
    flex: 1,
  },
  underline: {
    textDecorationLine: 'underline',
  },
  footer: {
    marginTop: 36,
    marginBottom: 8,
  },
});
