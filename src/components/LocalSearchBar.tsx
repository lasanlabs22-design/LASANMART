import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  AccessibilityInfo,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { searchHints } from '../data/localDiscover';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onSubmit: () => void;
  /** Replaces the changing hint, e.g. while inside one category */
  hint?: string;
  inputRef: React.RefObject<TextInput | null>;
};

/** Local's search. While empty, "Search for ..." keeps changing its ending. */
export default function LocalSearchBar({
  value,
  onChangeText,
  onFocus,
  onSubmit,
  hint,
  inputRef,
}: Props) {
  return (
    <View style={styles.bar}>
      <Ionicons name="search" size={19} color={colors.primary} />
      <View style={styles.field}>
        {value.length === 0 &&
          (hint ? (
            <View pointerEvents="none" style={styles.hint}>
              <Text style={styles.hintText} numberOfLines={1}>
                {hint}
              </Text>
            </View>
          ) : (
            <ChangingHint />
          ))}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
          autoCorrect={false}
          maxLength={60}
          accessibilityLabel="Search local businesses and services"
        />
      </View>
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            onChangeText('');
            inputRef.current?.focus();
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Ionicons name="close-circle" size={19} color={colors.textLight} />
        </TouchableOpacity>
      )}
    </View>
  );
}

/** Each ending rises into place, waits, then leaves upwards */
function ChangingHint() {
  const isFocused = useIsFocused();
  const [index, setIndex] = useState(0);
  const [still, setStill] = useState(false);
  /** 1 is below the line, 0 in place, -1 above it */
  const position = useRef(new Animated.Value(0)).current;
  const first = useRef(true);

  // People who turn animations off still get the words, without the movement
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

  useEffect(() => {
    if (!isFocused) return;

    const next = () => setIndex((i) => (i + 1) % searchHints.length);

    if (still) {
      position.setValue(0);
      const timer = setTimeout(next, 3000);
      return () => clearTimeout(timer);
    }

    // Already in place the first time, so the bar never opens blank
    position.setValue(first.current ? 0 : 1);
    first.current = false;

    const turn = Animated.sequence([
      Animated.timing(position, {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(1700),
      Animated.timing(position, {
        toValue: -1,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    turn.start(({ finished }) => finished && next());
    return () => turn.stop();
  }, [index, isFocused, still, position]);

  return (
    <View
      pointerEvents="none"
      style={styles.hint}
      // The input already has a label; a changing one would interrupt
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={styles.hintText}>Search for </Text>
      <Animated.Text
        numberOfLines={1}
        style={[
          styles.hintText,
          styles.hintWord,
          {
            opacity: position.interpolate({
              inputRange: [-1, 0, 1],
              outputRange: [0, 1, 0],
            }),
            transform: [
              {
                translateY: position.interpolate({
                  inputRange: [-1, 0, 1],
                  outputRange: [-18, 0, 18],
                }),
              },
            ],
          },
        ]}
      >
        {searchHints[index]}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  field: { flex: 1, height: '100%', justifyContent: 'center' },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textDark,
    padding: 0,
  },
  // Words slide in and out under the edge of the bar
  hint: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  hintText: { fontFamily: fonts.body, fontSize: 15, color: colors.textLight },
  hintWord: {
    flexShrink: 1,
    fontFamily: fonts.bodyBold,
    color: colors.primary,
  },
});
