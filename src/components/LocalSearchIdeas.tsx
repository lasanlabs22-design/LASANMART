import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { popularSearches } from '../data/localDiscover';

type Props = {
  recent: string[];
  onPick: (term: string) => void;
  onClearRecent: () => void;
};

/** Shown once the search bar is tapped, before anything is typed */
export default function LocalSearchIdeas({
  recent,
  onPick,
  onClearRecent,
}: Props) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
    >
      {recent.length > 0 && (
        <View style={styles.recent}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Recent searches</Text>
            <TouchableOpacity
              onPress={onClearRecent}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear recent searches"
            >
              <Text style={styles.clear}>Clear</Text>
            </TouchableOpacity>
          </View>
          {recent.map((term) => (
            <TouchableOpacity
              key={term}
              style={styles.row}
              onPress={() => onPick(term)}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name="history"
                size={20}
                color={colors.textLight}
              />
              <Text style={styles.rowText} numberOfLines={1}>
                {term}
              </Text>
              <MaterialCommunityIcons
                name="arrow-top-left"
                size={17}
                color={colors.textLight}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.title}>Popular searches</Text>
      <View style={styles.chips}>
        {popularSearches.map((term) => (
          <TouchableOpacity
            key={term}
            style={styles.chip}
            activeOpacity={0.75}
            onPress={() => onPick(term)}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="trending-up"
              size={15}
              color={colors.primary}
            />
            <Text style={styles.chipText}>{term}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 44 },
  recent: { marginBottom: 24 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 16.5,
    color: colors.textDark,
    letterSpacing: -0.3,
  },
  clear: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    borderBottomWidth: 1,
    borderBottomColor: '#F1ECF8',
  },
  rowText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14.5,
    color: colors.textDark,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 13 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },
});
