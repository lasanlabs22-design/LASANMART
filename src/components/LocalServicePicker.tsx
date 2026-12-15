import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import PickerSheet from './PickerSheet';
import {
  localSections,
  localServices,
  LocalService,
} from '../data/localServices';
import { localServiceArt } from '../data/localServiceArt';
import { searchCategories, searchServices } from '../lib/local';

type Group = { id: string; title: string; services: LocalService[] };

type Props = {
  visible: boolean;
  selected: string[];
  max: number;
  onChange: (services: string[]) => void;
  onClose: () => void;
};

/**
 * Every service in Local, under the same headings customers see, for an
 * owner to tick what they do. Anything missing can be added by name.
 */
export default function LocalServicePicker({
  visible,
  selected,
  max,
  onChange,
  onClose,
}: Props) {
  const [query, setQuery] = useState('');
  const typed = query.trim().replace(/\s+/g, ' ');
  const full = selected.length >= max;

  const groups = useMemo<Group[]>(() => {
    if (!typed) return localSections;
    const services = searchServices(typed);
    if (services.length > 0)
      return [{ id: 'found', title: 'Matching services', services }];

    // "Gym" isn't a service of its own, but these may be what they do
    return searchCategories(typed)
      .filter((c) => c.id !== 'other')
      .map((c) => ({
        id: c.id,
        title: c.label,
        services: localServices.filter((s) => s.categoryId === c.id),
      }));
  }, [typed]);

  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const canAdd =
    typed.length >= 2 &&
    !full &&
    !localServices.some((s) => same(s.label, typed)) &&
    !selected.some((s) => same(s, typed));

  const toggle = useCallback(
    (label: string) => {
      if (selected.includes(label))
        onChange(selected.filter((s) => s !== label));
      else if (selected.length < max) onChange([...selected, label]);
    },
    [selected, max, onChange]
  );

  const close = () => {
    setQuery('');
    onClose();
  };

  const renderGroup = useCallback(
    ({ item }: { item: Group }) => (
      <View style={styles.group}>
        <Text style={styles.groupTitle}>{item.title}</Text>
        <View style={styles.grid}>
          {item.services.map((s) => {
            const on = selected.includes(s.label);
            const off = full && !on;
            return (
              <TouchableOpacity
                key={s.label}
                style={[styles.tile, on && styles.tileOn, off && styles.off]}
                activeOpacity={0.7}
                onPress={() => toggle(s.label)}
                disabled={off}
                accessibilityRole="checkbox"
                accessibilityLabel={s.label}
                accessibilityState={{ checked: on, disabled: off }}
              >
                <Image source={localServiceArt[s.label]} style={styles.art} />
                <Text
                  style={[styles.tileLabel, on && { color: colors.primary }]}
                  numberOfLines={3}
                >
                  {s.label}
                </Text>
                {on && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={19}
                    color={colors.primary}
                    style={styles.tick}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    ),
    [selected, full, toggle]
  );

  return (
    <PickerSheet
      visible={visible}
      title="What do you do?"
      subtitle={
        full
          ? `${max} chosen, that's the most you can add`
          : `${selected.length} of ${max} chosen`
      }
      placeholder={`Search ${localServices.length} services`}
      query={query}
      onQuery={setQuery}
      onClose={close}
      showDone
    >
      {selected.length > 0 && (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.chosen}
          >
            {selected.map((s) => (
              <TouchableOpacity
                key={s}
                style={styles.chip}
                onPress={() => toggle(s)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${s}`}
              >
                <Text style={styles.chipText}>{s}</Text>
                <MaterialCommunityIcons
                  name="close"
                  size={14}
                  color={colors.primary}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <FlatList
        data={groups}
        keyExtractor={(g) => g.id}
        renderItem={renderGroup}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        initialNumToRender={2}
        windowSize={5}
        ListFooterComponent={
          canAdd ? (
            <TouchableOpacity
              style={styles.add}
              activeOpacity={0.8}
              onPress={() => {
                onChange([...selected, typed]);
                setQuery('');
              }}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name="plus-circle"
                size={22}
                color={colors.primary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.addTitle}>Add "{typed}"</Text>
                <Text style={styles.addText}>
                  Use this if yours isn't in the list
                </Text>
              </View>
            </TouchableOpacity>
          ) : null
        }
      />
    </PickerSheet>
  );
}

const styles = StyleSheet.create({
  chosen: { paddingHorizontal: 14, paddingTop: 11, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
  },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.primary,
  },

  list: { paddingBottom: 32 },
  group: { marginTop: 20 },
  groupTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.textDark,
    letterSpacing: -0.3,
    marginHorizontal: 14,
    marginBottom: 9,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    rowGap: 4,
  },
  tile: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 3,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  tileOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  off: { opacity: 0.35 },
  art: { width: 64, height: 64, resizeMode: 'contain' },
  // Stretched: sized to their text, Android can drop the last word
  tileLabel: {
    alignSelf: 'stretch',
    ...type.label,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.textDark,
    textAlign: 'center',
    marginTop: 5,
  },
  tick: { position: 'absolute', top: 4, right: 6 },

  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 14,
    marginTop: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  addTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  addText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: '#5C5C66',
    marginTop: 1,
  },
});
