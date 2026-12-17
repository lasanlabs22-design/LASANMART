import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import SectionHeading from './SectionHeading';
import {
  allRegistrationTypes,
  RegistrationType,
} from '../data/registrations';

type Props = {
  onTypePress: (type: RegistrationType) => void;
};

/**
 * The kinds of business we register, one small card each, ending with
 * "Help me choose" for anyone who doesn't know which suits them.
 */
export default function CompanyRegistrations({ onTypePress }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeading
        title="Company Registration"
        subtitle="Register your business, start to finish"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {allRegistrationTypes.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.card, { backgroundColor: t.tint }]}
            activeOpacity={0.85}
            onPress={() => onTypePress(t)}
            accessibilityRole="button"
            accessibilityLabel={`${t.label} registration`}
          >
            {/* Unboxed, like the service icons: the card's tint is the backdrop */}
            <Image
              source={t.image}
              style={styles.art}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />

            <Text style={styles.title} numberOfLines={1}>
              {t.short}
            </Text>
            <Text style={styles.bestFor} numberOfLines={2}>
              {t.bestFor}
            </Text>

            {/* Pushes the link to the bottom, so every card lines up */}
            <View style={{ flex: 1 }} />

            <View style={styles.linkRow}>
              <Text style={[styles.link, { color: t.gradient[1] }]}>
                {t.id === 'not-sure' ? 'Ask us' : 'Register'}
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={14}
                color={t.gradient[1]}
              />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 24 },
  row: { paddingHorizontal: 16, paddingBottom: 2 },
  card: {
    width: 134,
    minHeight: 150,
    borderRadius: 18,
    padding: 12,
    marginRight: 10,
  },
  // Same size as the Home service icons
  art: {
    width: 64,
    height: 64,
    marginBottom: 6,
  },
  title: {
    fontFamily: fonts.displayMedium,
    fontSize: 14.5,
    color: colors.textDark,
    letterSpacing: -0.2,
  },
  bestFor: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textLight,
    marginTop: 3,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  link: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    marginRight: 4,
  },
});
