import React, { useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import FlashMessage from 'react-native-flash-message';
import { useSelector } from 'react-redux';
//----
import StackNavigator from './StackNavigator';
import { COLORS } from '../globalStyle/Theme';
import { navigationRef } from './NavigationService';
import {
  flushPendingPushRoute,
  notificationListener,
  requestNotificationPermission,
} from '../utils/notificationHelper';
import { connectEcho, disconnectEcho } from '../helpers/echoClient';
import { bindSubscriptionForegroundRefresh } from '../helpers/subscriptionHelpers';
import {
  bindAppConfigForegroundRefresh,
  refreshAppConfig,
} from '../helpers/appConfig';
import { useSubscriptionMe } from '../hooks/useSubscriptionMe';
import { queryClient } from '../api/api';
import { CHATS_QUERY_KEY } from '../helpers/chatHelpers';
import { setAnalyticsUser, startAnalytics } from '../helpers/analytics';

const RootStack = () => {
  const isLogged = useSelector(s => s.app.isLogged);
  const userId = useSelector(s => s.app.user?.id ?? null);
  const { isSubscribed } = useSubscriptionMe();

  // GET /config on cold launch + every return to foreground.
  useEffect(() => {
    refreshAppConfig();
    return bindAppConfigForegroundRefresh();
  }, []);

  useEffect(() => {
    // iOS shows one system prompt at a time, so the tracking (ATT) prompt and
    // AppsFlyer start wait for the notification prompt there. Android has no
    // ATT prompt, so start right away and never miss an install.
    const permission = requestNotificationPermission();
    if (Platform.OS === 'ios') {
      permission.finally(startAnalytics);
    } else {
      startAnalytics();
    }
    const unsubscribe = notificationListener();
    return () => unsubscribe?.();
  }, []);

  useEffect(() => {
    setAnalyticsUser(isLogged ? userId : null);
  }, [isLogged, userId]);

  useEffect(() => {
    if (!isLogged || !isSubscribed) {
      disconnectEcho();
      queryClient.removeQueries({ queryKey: CHATS_QUERY_KEY });
      return undefined;
    }
    connectEcho();
    const unbindSub = bindSubscriptionForegroundRefresh();
    return () => {
      disconnectEcho();
      unbindSub?.();
    };
  }, [isLogged, isSubscribed]);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={flushPendingPushRoute}
      onStateChange={flushPendingPushRoute}
    >
      <StatusBar
        animated={true}
        backgroundColor={COLORS.background}
        barStyle="light-content"
      />
      <StackNavigator />
      <FlashMessage
        position="top"
        floating
        animated
        hideOnPress
        duration={3200}
        animationDuration={280}
      />
    </NavigationContainer>
  );
};

export default RootStack;
