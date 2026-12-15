import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

// Same violet as the splash and the logo artwork, so the logo has no edge
const VIOLET = '#5A03AE';
// The plain violet would vanish into the background at the card's edge
const VIOLET_LIT = '#A06BEE';
const GOLD = '#FFD60A';
const INK = '#2A1650';

type Props = {
  /** Here to get marketing done — carries on to login */
  onBusiness: () => void;
  /** Here to do the work — carries on to the partner step */
  onServices: () => void;
};

/** Between the intro and login: which side of the marketplace are they on? */
export default function RoleChoiceScreen({ onBusiness, onServices }: Props) {
  return (
    <View style={styles.root}>
      {/* Shown before navigation exists, so a plain StatusBar */}
      <StatusBar style="light" />
      <View pointerEvents="none" style={[styles.circle, styles.circleTop]} />
      <View pointerEvents="none" style={[styles.circle, styles.circleBottom]} />

      <SafeAreaView style={{ flex: 1 }}>
        {/* Scrolls only when a small phone or large text needs it */}
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.hero}>
            <View style={styles.logoFrame}>
              <Image
                source={require('../../assets/splash-logo.png')}
                style={styles.logo}
                accessible
                accessibilityRole="image"
                accessibilityLabel="LaSan Mart"
              />
            </View>
            <Text style={styles.tagline}>
              Everything your business needs, in one place
            </Text>
            <Text style={styles.subtitle}>Tell us what brings you here</Text>
          </View>

          <View style={styles.cards}>
            <ChoiceCard
              icon="storefront"
              title={'I want to grow\nmy business'}
              text="Ads, videos, websites and more, handled for you."
              accent={VIOLET}
              edge={VIOLET_LIT}
              arrow={colors.white}
              onPress={onBusiness}
            />
            <ChoiceCard
              icon="account-star"
              title={'I offer marketing\nservices'}
              text="Join as a creator, vendor or freelancer."
              accent={GOLD}
              edge={GOLD}
              arrow={INK}
              onPress={onServices}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function ChoiceCard({
  icon,
  title,
  text,
  accent,
  edge,
  arrow,
  onPress,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  text: string;
  accent: string;
  edge: string;
  arrow: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title.replace('\n', ' ')}. ${text}`}
    >
      <View style={[styles.cardEdge, { backgroundColor: edge }]} />
      <View style={styles.cardIcon}>
        <MaterialCommunityIcons name={icon} size={26} color={VIOLET} />
      </View>
      <View style={styles.cardCopy}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardText}>{text}</Text>
      </View>
      <View style={[styles.cardArrow, { backgroundColor: accent }]}>
        <MaterialCommunityIcons name="chevron-right" size={22} color={arrow} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: VIOLET, overflow: 'hidden' },

  // Kept clear of the logo, whose background is opaque
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  circleTop: { width: 260, height: 260, top: -130, right: -90 },
  circleBottom: { width: 340, height: 340, bottom: -120, left: -130 },

  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
  },

  hero: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  // The artwork has wide margins; the frame crops to the wordmark
  logoFrame: {
    width: 240,
    height: 158,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 450, height: 450 },
  tagline: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 23,
    color: colors.white,
    textAlign: 'center',
    marginTop: 22,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 6,
  },

  cards: { gap: 14 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: 22,
    overflow: 'hidden',
    paddingVertical: 20,
    paddingLeft: 22,
    paddingRight: 16,
  },
  cardEdge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 7 },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardCopy: { flex: 1 },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 23,
    color: INK,
    letterSpacing: -0.4,
  },
  cardText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#6B6480',
    marginTop: 4,
  },
  cardArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
