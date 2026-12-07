import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '../../atomComponents';
import { COLORS, RADIUS, SHADOW } from '../../globalStyle/Theme';
import Badge from './Badge';

const PAD = 3;

/**
 * Pill segmented control with an animated thumb. Options are equal width.
 * options: [{ id, label, count?, icon? }] — `icon` is an `Icon.*` reference.
 */
const SegmentedControl = ({
  options = [],
  value,
  onChange,
  size = 'md',
  style,
}) => {
  const [trackWidth, setTrackWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex(o => o.id === value),
  );
  const thumbX = useRef(new Animated.Value(0)).current;
  const count = options.length || 1;
  const segmentWidth = trackWidth > 0 ? (trackWidth - PAD * 2) / count : 0;

  useEffect(() => {
    if (!segmentWidth) return;
    Animated.spring(thumbX, {
      toValue: PAD + segmentWidth * index,
      useNativeDriver: true,
      speed: 24,
      bounciness: 4,
    }).start();
  }, [index, segmentWidth, thumbX]);

  const small = size === 'sm';

  return (
    <View
      onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
      style={[styles.track, small ? styles.trackSm : styles.trackMd, style]}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: segmentWidth,
              transform: [{ translateX: thumbX }],
            },
          ]}
        />
      )}
      {options.map(opt => {
        const active = opt.id === value;
        const IconComponent = opt.icon;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onChange?.(opt.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={styles.item}
          >
            {IconComponent ? (
              <IconComponent
                size={small ? 14 : 16}
                color={active ? COLORS.foreground : COLORS.mute}
                strokeWidth={active ? 2 : 1.5}
              />
            ) : null}
            {!!opt.label && (
              <Typography
                role="label"
                color={active ? COLORS.foreground : COLORS.mute}
                numberOfLines={1}
              >
                {opt.label}
              </Typography>
            )}
            {opt.count != null && (
              <Badge
                size="sm"
                tone={active ? 'primary' : 'neutral'}
                variant={active ? 'solid' : 'soft'}
                label={String(opt.count)}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
};

export default SegmentedControl;

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: COLORS.surfaceSunken,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.pill,
    padding: PAD,
    position: 'relative',
  },
  trackMd: {
    height: 42,
  },
  trackSm: {
    height: 36,
  },
  thumb: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: 0,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceOverlay,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    ...SHADOW.card,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
});
