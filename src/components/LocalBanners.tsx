import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  AccessibilityInfo,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { BannerAction, LocalBanner } from '../data/localBanners';

// Lines up with the coloured sections on the page
const WIDTH = Dimensions.get('window').width - 24;
const GAP = 10;
const STEP = WIDTH + GAP;
const STAY_MS = 4500;

type Props = {
  banners: LocalBanner[];
  onPress: (action: BannerAction) => void;
  /** False while the page is hidden behind search results */
  active: boolean;
};

/** Moves along by itself, and stops while someone is swiping it */
export default function LocalBanners({ banners, onPress, active }: Props) {
  const listRef = useRef<FlatList<LocalBanner>>(null);
  const isFocused = useIsFocused();
  const [index, setIndex] = useState(0);
  const [touching, setTouching] = useState(false);
  const [still, setStill] = useState(false);

  // People who turn animations off swipe for themselves
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setStill)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setStill
    );
    return () => sub.remove();
  }, []);

  // Restarts with each change, so a swipe also gets its full time
  useEffect(() => {
    if (!isFocused || !active || touching || still) return;
    const timer = setTimeout(() => {
      const next = (index + 1) % banners.length;
      listRef.current?.scrollToOffset({ offset: next * STEP, animated: true });
      setIndex(next);
    }, STAY_MS);
    return () => clearTimeout(timer);
  }, [index, isFocused, active, touching, still, banners.length]);

  return (
    <View style={styles.wrap}>
      <FlatList
        ref={listRef}
        data={banners}
        keyExtractor={(b) => b.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={STEP}
        disableIntervalMomentum
        decelerationRate="fast"
        contentContainerStyle={styles.row}
        onScrollBeginDrag={() => setTouching(true)}
        onScrollEndDrag={() => setTouching(false)}
        onMomentumScrollEnd={(e) => {
          const at = Math.round(e.nativeEvent.contentOffset.x / STEP);
          setIndex(Math.max(0, Math.min(banners.length - 1, at)));
        }}
        renderItem={({ item }) => (
          <Banner banner={item} onPress={() => onPress(item.action)} />
        )}
      />
      <View style={styles.dots}>
        {banners.map((b, i) => (
          <View key={b.id} style={[styles.dot, i === index && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

function Banner({
  banner: b,
  onPress,
}: {
  banner: LocalBanner;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${b.title}. ${b.button}`}
    >
      <LinearGradient
        colors={b.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        {/* Pale disc, so dark artwork still stands out */}
        <View pointerEvents="none" style={styles.disc} />

        <View style={styles.copy}>
          <Text style={styles.kicker} numberOfLines={1}>
            {b.kicker}
          </Text>
          <Text style={styles.title} numberOfLines={3}>
            {b.title}
          </Text>
          <View style={styles.button}>
            <Text style={styles.buttonText} numberOfLines={1}>
              {b.button}
            </Text>
            <MaterialCommunityIcons
              name="arrow-right"
              size={14}
              color="#2E1065"
            />
          </View>
        </View>

        <View pointerEvents="none" style={styles.art}>
          {b.art.length === 1 ? (
            <Image source={b.art[0]} style={styles.single} />
          ) : (
            b.art.map((source, i) => (
              <Image key={i} source={source} style={[styles.small, SPOTS[i]]} />
            ))
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

/** Three small pictures, one above two */
const SPOTS = [
  { top: 2, left: 32 },
  { bottom: 2, left: 0 },
  { bottom: 2, right: 0 },
];

const styles = StyleSheet.create({
  wrap: { marginTop: 14 },
  row: { paddingHorizontal: 12, gap: GAP },
  banner: {
    width: WIDTH,
    minHeight: 154,
    borderRadius: 22,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  disc: {
    position: 'absolute',
    right: -30,
    top: -16,
    width: 186,
    height: 186,
    borderRadius: 93,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  copy: {
    width: '58%',
    paddingLeft: 17,
    paddingVertical: 15,
  },
  kicker: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: 'rgba(255,255,255,0.8)',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 23,
    letterSpacing: -0.4,
    color: colors.white,
    marginTop: 5,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginTop: 11,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFD166',
  },
  buttonText: {
    flexShrink: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: '#2E1065',
  },
  art: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    width: 136,
    justifyContent: 'center',
    alignItems: 'center',
  },
  single: { width: 126, height: 126, resizeMode: 'contain' },
  small: {
    position: 'absolute',
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotOn: { width: 20, backgroundColor: colors.primary },
});
