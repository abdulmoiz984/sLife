import React, { useContext, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarHeightCallbackContext } from '@react-navigation/bottom-tabs';
import { Typography } from '../atomComponents';
import { Badge, Icon } from '../components/slife';
import { COLORS, GRADIENTS, RADIUS, SHADOW } from '../globalStyle/Theme';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_SIDE,
  tabBarBottomOffset,
} from './tabBarMetrics';

const ICONS = {
  HomeTab: Icon.Home,
  DiscoverTab: Icon.Search,
  NetworkTab: Icon.Users,
  MessagesTab: Icon.Message,
  ProfileTab: Icon.User,
};

const formatBadge = badge => {
  if (badge == null || badge === false || badge === 0) return null;
  if (typeof badge === 'number') return badge > 99 ? '99+' : String(badge);
  return String(badge);
};

const TabItem = ({
  routeName,
  focused,
  label,
  badge,
  onPress,
  onLongPress,
}) => {
  const IconComponent = ICONS[routeName];
  const anim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  }, [focused, anim]);

  const color = focused ? COLORS.primary : COLORS.mute;
  const badgeLabel = formatBadge(badge);
  const isPro = badgeLabel === 'PRO';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.item}
    >
      <View style={styles.iconWrap}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePill,
            {
              opacity: anim,
              transform: [
                {
                  scale: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 1],
                  }),
                },
              ],
            },
          ]}
        />
        {IconComponent ? (
          <IconComponent
            size={22}
            color={color}
            strokeWidth={focused ? 2 : 1.5}
          />
        ) : null}
        {badgeLabel ? (
          <Badge
            tone={isPro ? 'gold' : 'primary'}
            variant="solid"
            size="sm"
            label={badgeLabel}
            style={styles.badge}
          />
        ) : null}
      </View>
      <Typography
        role="label"
        size={10}
        LineHeight={12}
        color={color}
        numberOfLines={1}
        mT={4}
      >
        {label}
      </Typography>
    </Pressable>
  );
};

/**
 * Floating pill tab bar. Reports its height to the navigator so
 * `useBottomTabBarHeight()` keeps working for tab screens.
 */
const FloatingTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  const bottom = tabBarBottomOffset(insets.bottom);

  useEffect(() => {
    onHeightChange?.(TAB_BAR_HEIGHT + bottom);
  }, [onHeightChange, bottom]);

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <View style={styles.bar}>
        <View style={styles.clip}>
          <LinearGradient
            pointerEvents="none"
            colors={GRADIENTS.tabBar}
            style={StyleSheet.absoluteFill}
          />
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const rawLabel = options.tabBarLabel ?? options.title ?? route.name;
            const label = typeof rawLabel === 'string' ? rawLabel : route.name;
            const focused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            const onLongPress = () => {
              navigation.emit({ type: 'tabLongPress', target: route.key });
            };

            return (
              <TabItem
                key={route.key}
                routeName={route.name}
                focused={focused}
                label={label}
                badge={options.tabBarBadge}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default FloatingTabBar;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: TAB_BAR_SIDE,
    right: TAB_BAR_SIDE,
  },
  bar: {
    height: TAB_BAR_HEIGHT,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    ...SHADOW.float,
  },
  clip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    paddingHorizontal: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  iconWrap: {
    width: 46,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 46,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -10,
    borderWidth: 2,
    borderColor: COLORS.surfaceRaised,
  },
});
