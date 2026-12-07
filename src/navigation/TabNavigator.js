import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { COLORS } from '../globalStyle/Theme';
import HomeScreen from '../screens/Home/HomeScreen';
import DiscoverScreen from '../screens/Discover/DiscoverScreen';
import ConnectionsScreen from '../screens/Network/ConnectionsScreen';
import MessagesScreen from '../screens/Messages/MessagesScreen';
import MeScreen from '../screens/Profile/MeScreen';
import FloatingTabBar from './FloatingTabBar';
import { useCustomQuery } from '../query/useCustomQuery';
import { getConversations } from '../api/chatService';
import { CHATS_QUERY_KEY, unwrapList } from '../helpers/chatHelpers';
import { useSubscriptionMe } from '../hooks/useSubscriptionMe';

const Tab = createBottomTabNavigator();

const renderTabBar = props => <FloatingTabBar {...props} />;

const screenOptions = {
  headerShown: false,
  sceneStyle: { backgroundColor: COLORS.background },
};

const TabNavigator = () => {
  const isLogged = useSelector(s => s.app.isLogged);
  const { isSubscribed } = useSubscriptionMe();
  const { data } = useCustomQuery({
    queryKey: CHATS_QUERY_KEY,
    queryFn: () => getConversations({ per_page: 50 }),
    enabled: isLogged && isSubscribed,
  });
  const unread = useMemo(
    () =>
      unwrapList(data, 'conversations').reduce(
        (sum, row) => sum + Number(row.unread_count || 0),
        0,
      ),
    [data],
  );

  return (
    <Tab.Navigator tabBar={renderTabBar} screenOptions={screenOptions}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{ tabBarLabel: 'Discover' }}
      />
      <Tab.Screen
        name="NetworkTab"
        component={ConnectionsScreen}
        options={{ tabBarLabel: 'Network' }}
      />
      <Tab.Screen
        name="MessagesTab"
        component={MessagesScreen}
        options={{
          tabBarLabel: 'Messages',
          tabBarBadge: !isSubscribed ? 'PRO' : unread > 0 ? unread : undefined,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={MeScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
