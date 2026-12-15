import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import HeaderInset from '../components/HeaderInset';
import LocalCategoryArt from '../components/LocalCategoryArt';
import LocalContactButtons from '../components/LocalContactButtons';
import { localCategory } from '../data/localCategories';
import { distanceLabel } from '../lib/hoardings';
import { directionsTo, LocalResult } from '../lib/local';

/** One business from Local: what they do, where they are, how to reach them */
export default function LocalBusinessScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { business: b, km } = route.params as LocalResult;
  const category = localCategory(b.categoryId);
  const tint = category?.tint ?? colors.primary;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <HeaderInset />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={21}
            color={colors.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category?.label ?? 'Local'}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {b.photos.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
          >
            {b.photos.map((uri) => (
              <Image key={uri} source={{ uri }} style={styles.photo} />
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.cover, { backgroundColor: `${tint}17` }]}>
            {category && <LocalCategoryArt category={category} size={144} />}
          </View>
        )}

        <View style={styles.body}>
          <Text style={styles.name}>{b.name}</Text>
          {b.about && <Text style={styles.about}>{b.about}</Text>}

          <Text style={styles.label}>Services</Text>
          <View style={styles.services}>
            {b.services.map((s) => (
              <View key={s} style={styles.service}>
                <Text style={styles.serviceText}>{s}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.label}>Location</Text>
          <TouchableOpacity
            style={styles.place}
            activeOpacity={0.8}
            onPress={() => directionsTo(b)}
            accessibilityRole="button"
            accessibilityLabel={`Directions to ${b.name}`}
          >
            <View style={styles.placeIcon}>
              <Ionicons
                name="location-sharp"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.placeText}>
                {b.address || `${b.area}, ${b.city}`}
              </Text>
              {km != null && (
                <Text style={styles.placeDistance}>{distanceLabel(km)}</Text>
              )}
            </View>
            <Text style={styles.directions}>Directions</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}
      >
        <LocalContactButtons business={b} large />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fonts.displayMedium,
    fontSize: 17,
    color: colors.white,
    letterSpacing: -0.3,
  },

  cover: { height: 190, justifyContent: 'center', alignItems: 'center' },
  photo: { width: Dimensions.get('window').width, height: 240 },
  body: { paddingHorizontal: 18, paddingTop: 18 },
  name: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 29,
    color: colors.textDark,
    letterSpacing: -0.6,
  },
  about: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: '#5C5C66',
    marginTop: 7,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textDark,
    marginTop: 22,
    marginBottom: 10,
  },
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  service: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
  },
  serviceText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.primary,
  },

  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECE6F5',
  },
  placeIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textDark,
  },
  placeDistance: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textLight,
    marginTop: 2,
  },
  directions: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEEAF4',
    backgroundColor: colors.white,
  },
});
