import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import LocalCategoryArt from './LocalCategoryArt';
import PickerSheet from './PickerSheet';
import { localCategories } from '../data/localCategories';
import { localServices } from '../data/localServices';
import { searchCategories } from '../lib/local';

type Props = {
  visible: boolean;
  selected: string | null;
  onPick: (categoryId: string) => void;
  onClose: () => void;
};

/** "Electricians, Plumbers, Carpenters", so each name explains itself */
const EXAMPLES = new Map(
  localCategories.map((c) => [
    c.id,
    localServices
      .filter((s) => s.categoryId === c.id)
      .slice(0, 4)
      .map((s) => s.label)
      .join(', '),
  ])
);

/** Where in Local a business belongs. Searching "plumber" finds Home Services. */
export default function LocalCategoryPicker({
  visible,
  selected,
  onPick,
  onClose,
}: Props) {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => searchCategories(query), [query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <PickerSheet
      visible={visible}
      title="Category"
      subtitle="Where customers will find you in Local"
      placeholder="Search, like plumber or cafe"
      query={query}
      onQuery={setQuery}
      onClose={close}
    >
      <FlatList
        data={shown}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item: c }) => {
          const on = c.id === selected;
          return (
            <TouchableOpacity
              style={[styles.row, on && styles.rowOn]}
              activeOpacity={0.7}
              onPress={() => {
                onPick(c.id);
                close();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
            >
              <LocalCategoryArt category={c} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, on && { color: colors.primary }]}>
                  {c.label}
                </Text>
                <Text style={styles.examples} numberOfLines={1}>
                  {EXAMPLES.get(c.id)}
                </Text>
              </View>
              {on && (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={21}
                  color={colors.primary}
                />
              )}
            </TouchableOpacity>
          );
        }}
      />
    </PickerSheet>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 10, paddingTop: 12, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
  },
  rowOn: { backgroundColor: colors.primarySoft },
  label: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.textDark },
  examples: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textLight,
    marginTop: 1,
  },
});
