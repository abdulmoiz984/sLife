import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Geometry of the floating tab bar (see FloatingTabBar.js). */
export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_SIDE = 16;
export const TAB_BAR_GAP = 16;

export const tabBarBottomOffset = bottomInset => Math.max(bottomInset, 12);

/**
 * Bottom padding a tab screen's scroll content needs so the floating bar
 * never covers the last item. Safe to call outside the tab navigator.
 */
export function useTabBarInset() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + TAB_BAR_GAP + tabBarBottomOffset(insets.bottom);
}
