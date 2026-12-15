import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import HeaderInset from '../components/HeaderInset';
import LocalCategoryArt from '../components/LocalCategoryArt';
import LocalContactButtons from '../components/LocalContactButtons';
import LocalDiscover from '../components/LocalDiscover';
import LocalSearchBar from '../components/LocalSearchBar';
import LocalSearchIdeas from '../components/LocalSearchIdeas';
import { cityFrom } from '../components/HomeHeader';
import { useAuth } from '../context/AuthContext';
import { localCategory } from '../data/localCategories';
import { BannerAction } from '../data/localBanners';
import { onlineMarketing, serviceRoute } from '../data/homeCategories';
import { LocalTarget } from '../data/localDiscover';
import { suggestServices } from '../data/localServices';
import { fetchLocalBusinesses, fetchMyListing } from '../api/client';
import { hasVerifiedPhone } from '../lib/phoneAuth';
import { distanceLabel } from '../lib/hoardings';
import { findLocal, LocalBusiness, LocalResult, MyListing } from '../lib/local';
import {
  clearRecentSearches,
  recentSearches,
  rememberSearch,
} from '../lib/localRecent';

/**
 * Local businesses, search first. It opens on ways to look for something
 * (LocalDiscover); tapping the bar offers recent and popular searches;
 * businesses only appear once someone searches or picks a category.
 */
export default function LocalScreen({ navigation }: any) {
  const { profile } = useAuth();
  const inputRef = useRef<TextInput>(null);

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  /** The search bar was tapped, and nothing is typed yet */
  const [choosing, setChoosing] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  const [businesses, setBusinesses] = useState<LocalBusiness[]>([]);
  const [mine, setMine] = useState<MyListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const city = cityFrom(profile.address);
  const { latitude, longitude } = profile;
  const category = categoryId ? localCategory(categoryId) : undefined;
  const searching = query.trim().length > 0;

  const showResults = searching || !!category;
  const showIdeas = !showResults && choosing;
  const atStart = !showResults && !showIdeas;

  const results = useMemo(
    () =>
      showResults
        ? findLocal(businesses, {
            query,
            categoryId,
            from:
              latitude != null && longitude != null
                ? { latitude, longitude }
                : null,
          })
        : [],
    [showResults, businesses, query, categoryId, latitude, longitude]
  );

  const suggestions = useMemo(
    () => (category ? [] : suggestServices(query)),
    [category, query]
  );

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      setBusinesses(await fetchLocalBusinesses());
      setError(null);
    } catch (err: any) {
      // Only shown when there's nothing already on screen to keep
      setError(err?.message || 'Could not load businesses.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    recentSearches().then(setRecent);
  }, []);

  // Fresh each visit: one may have just gone live, theirs included
  useFocusEffect(
    useCallback(() => {
      load();
      if (hasVerifiedPhone())
        fetchMyListing()
          .then(setMine)
          .catch(() => {});
      else setMine(null);
    }, [load])
  );

  const backToStart = useCallback(() => {
    setQuery('');
    setCategoryId(null);
    setChoosing(false);
    inputRef.current?.blur();
  }, []);

  // Back returns to the start first, and leaves the tab only after that
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (atStart) return false;
        backToStart();
        return true;
      });
      return () => sub.remove();
    }, [atStart, backToStart])
  );

  // Steady references, so the start screen isn't redrawn with every letter
  const search = useCallback((term: string) => {
    setQuery(term);
    setCategoryId(null);
    setChoosing(false);
    inputRef.current?.blur();
    rememberSearch(term).then(setRecent);
  }, []);

  const open = useCallback(
    (target: LocalTarget) => {
      if ('query' in target) search(target.query);
      else setCategoryId(target.categoryId);
    },
    [search]
  );

  const openBusiness = (result: LocalResult) => {
    // A search that led somewhere is worth offering again
    if (searching) rememberSearch(query).then(setRecent);
    navigation.getParent()?.navigate('LocalBusiness', result);
  };

  const listBusiness = useCallback(
    () => navigation.getParent()?.navigate('ListBusiness'),
    [navigation]
  );

  const openBanner = useCallback(
    (action: BannerAction) => {
      const root = navigation.getParent();
      const shoot = onlineMarketing.find((s) => s.label === 'Flash Shoot');

      if (action === 'search') inputRef.current?.focus();
      else if (action === 'location') root?.navigate('LocationPicker');
      else if (action === 'shoot' && shoot)
        root?.navigate(...serviceRoute(shoot, 'online'));
      else
        root?.navigate('AllServices', {
          category: action === 'offlineServices' ? 'offline' : 'online',
        });
    },
    [navigation]
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <HeaderInset />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          {!atStart && (
            <TouchableOpacity
              style={styles.back}
              onPress={backToStart}
              accessibilityRole="button"
              accessibilityLabel="Back to Local"
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={20}
                color={colors.white}
              />
            </TouchableOpacity>
          )}
          <Text style={styles.headerTitle} numberOfLines={1}>
            {category?.label ?? 'Local'}
          </Text>
          <TouchableOpacity
            style={styles.location}
            activeOpacity={0.7}
            onPress={() => navigation.getParent()?.navigate('LocationPicker')}
          >
            <Ionicons
              name={city ? 'location-sharp' : 'location-outline'}
              size={15}
              color={colors.white}
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {city || 'Set location'}
            </Text>
            <Ionicons
              name="chevron-down"
              size={13}
              color="rgba(255,255,255,0.8)"
            />
          </TouchableOpacity>
        </View>

        <LocalSearchBar
          inputRef={inputRef}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            // Emptied by hand: offer ideas again rather than jumping away
            if (!text && !category) setChoosing(true);
          }}
          onFocus={() => setChoosing(true)}
          onSubmit={() => rememberSearch(query).then(setRecent)}
          hint={category ? `Search in ${category.label}` : undefined}
        />
      </View>

      {/* Kept alive while hidden, so coming back lands where they left off */}
      <View style={atStart ? styles.fill : styles.hidden}>
        <LocalDiscover
          company={profile.companyName.trim()}
          mine={mine}
          onOpen={open}
          onListBusiness={listBusiness}
          onBanner={openBanner}
          active={atStart}
        />
      </View>

      {showIdeas && (
        <LocalSearchIdeas
          recent={recent}
          onPick={search}
          onClearRecent={() => {
            setRecent([]);
            clearRecentSearches();
          }}
        />
      )}

      {suggestions.length > 0 && (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.suggestions}
          >
            {suggestions.map((s) => (
              <TouchableOpacity
                key={s.label}
                style={styles.suggestion}
                activeOpacity={0.75}
                onPress={() => search(s.label)}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons
                  name={s.icon as any}
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.suggestionText}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {showResults && (
        <FlatList
          data={results}
          keyExtractor={(r) => r.business.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              colors={[colors.primary]}
            />
          }
          ListHeaderComponent={
            results.length > 0 ? (
              <Text style={styles.summary}>
                {results.length}{' '}
                {results.length === 1 ? 'business' : 'businesses'}
                {searching ? ` for "${query.trim()}"` : ''}
                {latitude != null && !searching ? ' · nearest first' : ''}
              </Text>
            ) : null
          }
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator
                style={styles.spinner}
                color={colors.primary}
              />
            ) : error && businesses.length === 0 ? (
              <Empty
                icon="wifi-off"
                title={error}
                action="Try again"
                onPress={() => load()}
              />
            ) : (
              <Empty
                icon="store-search-outline"
                title={
                  searching
                    ? `No one listed for "${query.trim()}" yet`
                    : `No one listed in ${category?.label} yet`
                }
                text="New businesses are joining Local. Do you offer this? List your business for free."
                action={mine ? 'Back to Local' : 'List my business'}
                onPress={mine ? backToStart : listBusiness}
              />
            )
          }
          renderItem={({ item }) => (
            <BusinessCard result={item} onPress={() => openBusiness(item)} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

function Empty({
  icon,
  title,
  text,
  action,
  onPress,
}: {
  icon: string;
  title: string;
  text?: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.empty}>
      <MaterialCommunityIcons
        name={icon as any}
        size={42}
        color={colors.textLight}
      />
      <Text style={styles.emptyTitle}>{title}</Text>
      {text && <Text style={styles.emptyText}>{text}</Text>}
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={onPress}
        accessibilityRole="button"
      >
        <Text style={styles.emptyButtonText}>{action}</Text>
      </TouchableOpacity>
    </View>
  );
}

function BusinessCard({
  result: { business: b, km },
  onPress,
}: {
  result: LocalResult;
  onPress: () => void;
}) {
  const category = localCategory(b.categoryId);
  const tint = category?.tint ?? colors.primary;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>
      <View style={styles.cardTop}>
        {b.photos[0] ? (
          <Image source={{ uri: b.photos[0] }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, { backgroundColor: `${tint}17` }]}>
            {category && <LocalCategoryArt category={category} size={54} />}
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={styles.cardName} numberOfLines={1}>
            {b.name}
          </Text>
          <Text style={styles.cardServices} numberOfLines={1}>
            {b.services.join(' · ')}
          </Text>
          <View style={styles.cardPlace}>
            <Ionicons name="location-sharp" size={13} color={colors.primary} />
            <Text style={styles.cardPlaceText} numberOfLines={1}>
              {b.area}
              {km != null ? `  ·  ${distanceLabel(km)}` : `, ${b.city}`}
            </Text>
          </View>
        </View>
      </View>

      <LocalContactButtons business={b} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  hidden: { display: 'none' },

  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 12,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  back: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.white,
    letterSpacing: -0.8,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 34,
    maxWidth: 160,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  locationText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.white,
  },

  suggestions: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
  },
  suggestionText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.primary,
  },

  list: { paddingBottom: 44 },
  spinner: { marginTop: 40 },
  summary: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textLight,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },

  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 13,
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECE6F5',
    backgroundColor: colors.white,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.textDark,
    letterSpacing: -0.3,
  },
  cardServices: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textLight,
    marginTop: 2,
  },
  cardPlace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  cardPlaceText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.textDark,
  },

  empty: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 48 },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15.5,
    color: colors.textDark,
    textAlign: 'center',
    marginTop: 12,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: 6,
  },
  emptyButton: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
  },
  emptyButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.primary,
  },
});
