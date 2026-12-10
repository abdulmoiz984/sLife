import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Keyboard,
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
import { Overline } from '../../components/slife';
import { COLORS } from '../../globalStyle/Theme';
import { login } from '../../api/authService';
import { useCustomMutation } from '../../query/useCustomMutation';
import { onLoginSuccess } from '../../query/partials/responseManager';
import validatoinSchema from '../../validations';
import { formatBackendErrors, showMessage } from '../../utils';

const DEV_EMAIL = 'david@mailinator.com';
const DEV_PASSWORD = 'Admin@1234';


const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: requestLogin, isPending } = useCustomMutation({
    mutationFn: data => login(data, setIsLoading),
    onSuccess: (response, reqData) => {
      onLoginSuccess(response, navigation, dispatch, reqData, setIsLoading);
    },
    onError: response => {
      setIsLoading(false);
      if (
        response?.status === 422 &&
        response?.data?.message &&
        !response?.data?.errors
      ) {
        showMessage({ type: 'danger', message: response.data.message });
      }
    },
  });

  const handleLogin = (values, { setErrors }) => {
    Keyboard.dismiss();
    requestLogin(values).catch(err => {
      const parsedErrors = formatBackendErrors(err?.response?.data?.errors);
      if (Object.keys(parsedErrors).length) {
        setErrors(parsedErrors);
      }
    });
  };

  return (
    <SafeAreaWrapper keyboardAvoid bgColor={COLORS.background}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoWrap}>
          <AppLogo size={64} />
        </View>

        <Overline textAlign="center">Members only</Overline>
        <Typography
          role="displayL"
          color={COLORS.foreground}
          textAlign="center"
          mT={8}
        >
          Welcome back.
        </Typography>
        <Typography
          role="bodyS"
          color={COLORS.body}
          textAlign="center"
          mT={10}
          style={styles.sub}
        >
          Sign in to your private network of verified professionals.
        </Typography>

        <FormController
          initialValues={{
            email: __DEV__ ? DEV_EMAIL : '',
            password: __DEV__ ? DEV_PASSWORD : '',

          }}
          validationSchema={validatoinSchema.authValidations.SignInSchema}
          onSubmit={handleLogin}
        >
          {({ handleSubmit, handleChange, handleBlur, values, errors }) => (
            <View style={styles.form}>
              <TextField
                label="Email"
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
                placeholder="••••••••"
                secureTextEntry
                textContentType="password"
                autoComplete="current-password"
              />
              <Pressable
                onPress={() => navigation.navigate('ForgotPasswordScreen')}
                hitSlop={8}
                style={styles.forgotLink}
              >
                <Typography role="label" color={COLORS.primary}>
                  Forgot password?
                </Typography>
              </Pressable>
              <Button label="Log in" size="lg" onPress={handleSubmit} />
            </View>
          )}
        </FormController>

        <View style={styles.footer}>
          <Typography role="caption" color={COLORS.body} textAlign="center">
            Don't have an account?{' '}
            <Typography
              role="label"
              color={COLORS.primary}
              onPress={() => navigation.replace('SignupScreen')}
            >
              Sign up
            </Typography>
          </Typography>
        </View>
      </ScrollView>
      <ScreenOverlayLoader visible={isPending || isLoading} />
    </SafeAreaWrapper>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  logoWrap: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 28,
  },
  sub: {
    maxWidth: 320,
    alignSelf: 'center',
  },
  form: {
    marginTop: 36,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -6,
    marginBottom: 20,
  },
  footer: {
    marginTop: 36,
    marginBottom: 8,
  },
});
