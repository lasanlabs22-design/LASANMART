import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import LocalBanners from './LocalBanners';
import LocalCategoryArt from './LocalCategoryArt';
import { localCategories, LocalCategory } from '../data/localCategories';
import {
  BannerAction,
  customerBanners,
  ownerBanners,
} from '../data/localBanners';
import { LocalTarget } from '../data/localDiscover';
import {
  localSections,
  LocalSection,
  LocalService,
} from '../data/localServices';
import { localServiceArt } from '../data/localServiceArt';
import { LISTING_TEXT, MyListing } from '../lib/local';

/** Two rows of five, the last one being "More" */
const FIRST_CATEGORIES = 9;
/** Category tiles per row, matching Home's service rows */
const PER_ROW = 5;
/** Two rows of four before "View all" */
const FIRST_SERVICES = 8;
/** The owner's card sits after this many sections */
const JOIN_AFTER = 2;
/** And our own services after this many */
const OWNER_BANNERS_AFTER = 6;

type Props = {
  company: string;
  mine: MyListing | null;
  onOpen: (target: LocalTarget) => void;
  onListBusiness: () => void;
  onBanner: (action: BannerAction) => void;
  /** False while hidden behind results, so the banners rest */
  active: boolean;
};

/**
 * Local before anyone searches. No businesses here, only ways in: each
 * category or service opens its own results, and none appears twice.
 */
function LocalDiscover({
  company,
  mine,
  onOpen,
  onListBusiness,
  onBanner,
  active,
}: Props) {
  const renderSection = useCallback(
    ({ item, index }: { item: LocalSection; index: number }) => (
      <>
        <Section section={item} onOpen={onOpen} />
        {index === JOIN_AFTER - 1 && (
          <ListBusinessCard
            company={company}
            mine={mine}
            onPress={onListBusiness}
          />
        )}
        {index === OWNER_BANNERS_AFTER - 1 && (
          <LocalBanners
            banners={ownerBanners}
            onPress={onBanner}
            active={active}
          />
        )}
      </>
    ),
    [company, mine, onOpen, onListBusiness, onBanner, active]
  );

  return (
    <FlatList
      data={localSections}
      keyExtractor={(s) => s.id}
      renderItem={renderSection}
      ListHeaderComponent={
        <>
          <Categories onOpen={onOpen} />
          <LocalBanners
            banners={customerBanners}
            onPress={onBanner}
            active={active}
          />
        </>
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      initialNumToRender={3}
      windowSize={7}
    />
  );
}

// Stays mounted behind the results, so typing mustn't redraw it
export default React.memo(LocalDiscover);

/* ---------- Categories ---------- */

function Categories({ onOpen }: { onOpen: (target: LocalTarget) => void }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll
    ? localCategories
    : localCategories.slice(0, FIRST_CATEGORIES);

  const tiles = shown.map((c) => (
    <CategoryTile
      key={c.id}
      label={c.label}
      category={c}
      onPress={() => onOpen({ categoryId: c.id })}
    />
  ));
  if (!showAll) {
    tiles.push(
      <CategoryTile key="more" label="More" onPress={() => setShowAll(true)} />
    );
  }

  // Explicit rows rather than flexWrap: on some phones five 20% tiles
  // round to a hair over the row width, the fifth wraps, and a gap opens
  // on the right (seen on a vivo, never on the emulator)
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < tiles.length; i += PER_ROW) {
    rows.push(tiles.slice(i, i + PER_ROW));
  }

  return (
    <View>
      <View style={styles.grid}>
        {rows.map((row, i) => (
          <View key={i} style={[styles.gridRow, i > 0 && styles.gridRowGap]}>
            {row}
          </View>
        ))}
      </View>
      {showAll && <Less onPress={() => setShowAll(false)} />}
    </View>
  );
}

/** Same size, spacing and label as the services on Home */
function CategoryTile({
  label,
  category,
  onPress,
}: {
  label: string;
  category?: LocalCategory;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.tile}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
    >
      {category ? (
        <LocalCategoryArt category={category} size={64} />
      ) : (
        <View style={styles.moreIcon}>
          <MaterialCommunityIcons
            name="dots-horizontal"
            size={24}
            color={colors.primary}
          />
        </View>
      )}
      <Text style={styles.tileLabel} numberOfLines={2}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Less({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      style={styles.less}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text style={styles.lessText}>Show less</Text>
      <Ionicons name="chevron-up" size={15} color={colors.primary} />
    </TouchableOpacity>
  );
}

/* ---------- Services ---------- */

const Section = React.memo(function Section({
  section: s,
  onOpen,
}: {
  section: LocalSection;
  onOpen: (target: LocalTarget) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const scrolls = s.layout === 'cards';
  const more = s.services.length - FIRST_SERVICES;
  const shown =
    scrolls || showAll ? s.services : s.services.slice(0, FIRST_SERVICES);

  return (
    <View style={[styles.section, { backgroundColor: s.background }]}>
      <View style={styles.sectionTop}>
        <Text style={[styles.sectionTitle, { color: s.tint }]}>{s.title}</Text>
        {!scrolls && more > 0 && (
          <TouchableOpacity
            onPress={() => setShowAll((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              showAll ? `Show fewer in ${s.title}` : `See all in ${s.title}`
            }
          >
            <Text style={[styles.sectionMore, { color: s.tint }]}>
              {showAll ? 'Show less' : `+${more} more`}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {scrolls ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardRow}
        >
          {shown.map((service) => (
            <ServiceCard
              key={service.label}
              service={service}
              tint={s.tint}
              onPress={() => onOpen({ query: service.label })}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.services}>
          {shown.map((service) => (
            <TouchableOpacity
              key={service.label}
              style={styles.service}
              activeOpacity={0.7}
              onPress={() => onOpen({ query: service.label })}
              accessibilityRole="button"
            >
              {localServiceArt[service.label] ? (
                <Image
                  source={localServiceArt[service.label]}
                  style={styles.serviceArt}
                />
              ) : (
                <View style={styles.serviceIcon}>
                  <MaterialCommunityIcons
                    name={service.icon as any}
                    size={25}
                    color={s.tint}
                  />
                </View>
              )}
              <Text style={styles.serviceLabel} numberOfLines={3}>
                {service.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
});

function ServiceCard({
  service,
  tint,
  onPress,
}: {
  service: LocalService;
  tint: string;
  onPress: () => void;
}) {
  const art = localServiceArt[service.label];
  if (art) {
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={onPress}
        accessibilityRole="button"
      >
        <Image source={art} style={styles.cardArt} />
        <Text style={styles.cardLabel} numberOfLines={2}>
          {service.label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
    >
      {/* The same icon, large and faint, gives each card its own picture */}
      <View pointerEvents="none" style={styles.cardGhost}>
        <MaterialCommunityIcons
          name={service.icon as any}
          size={82}
          color={`${tint}1C`}
        />
      </View>
      <View style={[styles.cardIcon, { backgroundColor: tint }]}>
        <MaterialCommunityIcons
          name={service.icon as any}
          size={22}
          color={colors.white}
        />
      </View>
      <Text style={styles.cardLabel} numberOfLines={2}>
        {service.label}
      </Text>
    </TouchableOpacity>
  );
}

/* ---------- For owners ---------- */

function ListBusinessCard({
  company,
  mine,
  onPress,
}: {
  company: string;
  mine: MyListing | null;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.joinWrap}
      activeOpacity={0.9}
      onPress={onPress}
      accessibilityRole="button"
    >
      <LinearGradient
        colors={['#5A03AE', '#2E1065']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.join}
      >
        <View style={styles.joinIcon}>
          <MaterialCommunityIcons
            name={mine ? 'storefront' : 'store-plus'}
            size={24}
            color="#2E1065"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.joinTitle} numberOfLines={1}>
            {mine?.name ??
              (company ? `List ${company} here` : 'Own a business?')}
          </Text>
          <Text style={styles.joinText}>
            {mine
              ? LISTING_TEXT[mine.status]
              : "Get found by customers near you. It's free."}
          </Text>
        </View>
        <MaterialCommunityIcons name="arrow-right" size={20} color="#FFD166" />
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 48 },

  grid: {
    paddingHorizontal: 10,
    paddingTop: 16,
  },
  gridRow: { flexDirection: 'row' },
  gridRowGap: { marginTop: 10 },
  tile: { width: `${100 / PER_ROW}%`, alignItems: 'center', paddingHorizontal: 4 },
  moreIcon: {
    width: 52,
    height: 52,
    margin: 6,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Labels stretch: sized to their text, Android can drop the last word
  tileLabel: {
    alignSelf: 'stretch',
    ...type.label,
    fontSize: 10.5,
    lineHeight: 14,
    minHeight: 28,
    color: colors.textDark,
    textAlign: 'center',
    includeFontPadding: false,
    marginTop: 5,
  },
  less: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 2,
  },
  lessText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primary },

  section: {
    marginTop: 14,
    marginHorizontal: 12,
    paddingTop: 15,
    paddingBottom: 14,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 15,
    marginBottom: 14,
  },
  sectionTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 18,
    letterSpacing: -0.5,
  },
  sectionMore: { fontFamily: fonts.bodyBold, fontSize: 12.5 },

  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 5,
    rowGap: 14,
  },
  service: { width: '25%', alignItems: 'center', paddingHorizontal: 3 },
  // Same size as the categories above and the services on Home
  serviceArt: { width: 64, height: 64, resizeMode: 'contain' },
  serviceIcon: {
    width: 52,
    height: 52,
    margin: 6,
    borderRadius: 17,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceLabel: {
    alignSelf: 'stretch',
    ...type.label,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.textDark,
    textAlign: 'center',
    marginTop: 6,
  },

  cardRow: { paddingHorizontal: 12, gap: 9 },
  card: {
    width: 112,
    height: 122,
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.white,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  cardArt: { width: 64, height: 64, resizeMode: 'contain' },
  cardGhost: { position: 'absolute', right: -18, bottom: -14 },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    lineHeight: 16,
    color: colors.textDark,
  },

  joinWrap: { marginHorizontal: 12, marginTop: 14 },
  join: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 16,
  },
  joinIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFD166',
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinTitle: {
    fontFamily: fonts.display,
    fontSize: 16.5,
    color: colors.white,
    letterSpacing: -0.3,
  },
  joinText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
});
