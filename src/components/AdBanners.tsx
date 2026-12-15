import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

const BANNER_WIDTH = Dimensions.get('window').width - 32;
// The artwork is 1200 x 500, so it shows whole
const BANNER_HEIGHT = Math.round(BANNER_WIDTH / 2.4);
const GAP = 12;
const SNAP_INTERVAL = BANNER_WIDTH + GAP;

// The text is baked into the images, so screen readers need it spelled out
const BANNERS = [
  {
    id: 'single-video',
    source: require('../../assets/banners/ad-single-video.jpg'),
    label:
      'Single video packages. Online video ₹999, iPhone shoot ₹2,999, camera shoot ₹4,999. 48 hours delivery. Call 9985810404 to book.',
  },
  {
    id: 'video-creation',
    source: require('../../assets/banners/ad-video-creation.jpg'),
    label:
      'Video creation services. Online videos, 5 reels ₹5,000. iPhone shoot videos ₹2,500. Camera shoot videos ₹20,000. Call 9985810404 to book.',
  },
];

// Display-only ads: swipeable, deliberately not tappable
export default function AdBanners() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View style={styles.section}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={SNAP_INTERVAL}
        disableIntervalMomentum
        decelerationRate="fast"
        contentContainerStyle={styles.row}
        scrollEventThrottle={32}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / SNAP_INTERVAL);
          setActiveIndex(Math.max(0, Math.min(BANNERS.length - 1, i)));
        }}
      >
        {BANNERS.map((b) => (
          <Image
            key={b.id}
            source={b.source}
            resizeMode="cover"
            accessible
            accessibilityRole="image"
            accessibilityLabel={b.label}
            style={styles.banner}
          />
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {BANNERS.map((b, i) => (
          <View
            key={b.id}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 24 },
  row: { paddingHorizontal: 16, gap: GAP },
  banner: { width: BANNER_WIDTH, height: BANNER_HEIGHT, borderRadius: 16 },

  // Same dots as the plans carousel
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: { width: 20, backgroundColor: colors.primary },
});
