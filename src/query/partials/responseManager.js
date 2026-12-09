import { CommonActions } from '@react-navigation/native';
//-------
import { showMessage } from '../../utils';
import {
  setUser,
  setProfile,
  handleLogout,
} from '../../redux/slices/appSlice';
import { queryClient, storage } from '../../api/api';
import { KEYS } from '../../constants';
import { getMe } from '../../api/authService';
import { getProfile, getProfileOptions } from '../../api/profileService';
import { registerCurrentPushToken } from '../../api/pushService';
import { prefetchSubscriptionMe } from '../../helpers/subscriptionHelpers';
import { trackRegistration } from '../../helpers/analytics';

async function Prefetching(dispatch) {
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: ['profileOptions'],
      queryFn: getProfileOptions,
    }),
    queryClient.prefetchQuery({
      queryKey: ['profile', 'me'],
      queryFn: async () => {
        const response = await getProfile();
        if (response?.profile) {
          dispatch?.(setProfile(response.profile));
        }
        return response;
      },
    }),
    prefetchSubscriptionMe(),
  ]);
}

async function resolveUser(loginUser) {
  let user = loginUser;
  try {
    const meRes = await getMe();
    if (meRes?.success && meRes?.user) {
      user = { ...loginUser, ...meRes.user };
    }
  } catch (err) {
    console.log('🚀 ~ resolveUser ~ getMe err:', err?.response?.data || err);
  }
  return user;
}

/**
 * Post-login / session-restore success handler.
 * Stores Sanctum token, hydrates Redux user, then routes.
 */
export const onLoginSuccess = async (
  response,
  navigation,
  dispatch,
  { email, password } = {},
  setIsLoading = () => {},
) => {
  console.log('response', response);
  try {
    if (response?.success) {
      if (response?.token) {
        storage.set(KEYS.ACCESS_TOKEN, response.token);
      }
      if (email && password) {
        storage.set(KEYS.CREDENTIALS, JSON.stringify({ email, password }));
      }

      // Never let a previous session's in-memory data appear for this account.
      queryClient.removeQueries();
      const user = await resolveUser(response?.user);
      dispatch(setUser(user));

      if (user?.status === 'rejected') {
        showMessage({
          type: 'danger',
          message:
            response?.message ||
            'Your membership application was not approved.',
        });
        dispatch(handleLogout());
        return;
      }

      await Prefetching(dispatch);
      registerCurrentPushToken().catch(err => {
        console.log('onLoginSuccess ~ push register:', err?.response?.data || err);
      });

      if (!user?.profile_completed) {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: 'VerifyScreen',
                params: {
                  email: email || user?.email,
                  fromLogin: true,
                },
              },
            ],
          }),
        );
        return;
      }

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        }),
      );
    }
  } catch (err) {
    console.log('🚀 ~ onLoginSuccess ~ err:', err);
  } finally {
    setIsLoading(false);
  }
};

export const onRegisterSuccess = async (response, email, navigation, dispatch) => {
  if (response?.success) {
    if (response?.token) {
      storage.set(KEYS.ACCESS_TOKEN, response.token);
    }
    queryClient.removeQueries();
    if (response?.user) {
      dispatch?.(setUser(response.user));
    }
    trackRegistration('email');

    showMessage({
      type: 'success',
      message: response?.message || 'Registration successful.',
    });

    await Prefetching(dispatch);
    registerCurrentPushToken().catch(err => {
      console.log('onRegisterSuccess ~ push register:', err?.response?.data || err);
    });
    navigation.replace('VerifyScreen', { email });
  }
};
