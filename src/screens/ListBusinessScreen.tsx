import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAuth } from '../context/AuthContext';
import HeaderInset from '../components/HeaderInset';
import LocalCategoryArt from '../components/LocalCategoryArt';
import ContactDetailsSheet from '../components/ContactDetailsSheet';
import { cityFrom } from '../components/HomeHeader';
import { localCategories } from '../data/localCategories';
import { localServices } from '../data/localServices';
import { businessSectors } from '../data/businessSectors';
import { hasVerifiedPhone, verifiedPhoneNumber } from '../lib/phoneAuth';
import { registerForPush } from '../lib/push';
import {
  deleteMyListing,
  fetchMyListing,
  registerPushToken,
  saveMyListing,
  uploadPhoto,
} from '../api/client';
import { MyListing } from '../lib/local';

const MAX_SERVICES = 8;
const MAX_PHOTOS = 5;

const STATUS: Record<
  MyListing['status'],
  { icon: string; title: string; text: string; color: string; soft: string }
> = {
  pending: {
    icon: 'clock-outline',
    title: 'Being checked',
    text: "Our team is looking at your listing. We'll notify you when it's live.",
    color: '#8A5A00',
    soft: '#FFF4D6',
  },
  live: {
    icon: 'check-decagram',
    title: 'Live in Local',
    text: 'Customers can find you. If you change anything, our team checks it again before it goes back.',
    color: '#0B7A3B',
    soft: '#E6F7EC',
  },
  rejected: {
    icon: 'alert-circle-outline',
    title: 'Needs a change',
    text: '',
    color: '#B3261E',
    soft: '#FDECEA',
  },
  hidden: {
    icon: 'eye-off-outline',
    title: 'Not showing right now',
    text: 'Our team has taken this listing down. Contact us from Help if you have a question.',
    color: '#5C5C66',
    soft: '#F1F1F4',
  },
};

/** "Shop 4, KT Road, Tirupati, 517501" → "KT Road" */
function areaFrom(address: string): string {
  const city = cityFrom(address);
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(
      (p) => /[a-z]/i.test(p) && p.toLowerCase() !== 'india' && p !== city
    );
  return parts[parts.length - 1] ?? '';
}

/** A business owner adding themselves to Local, or changing what's there */
export default function ListBusinessScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();

  const [loading, setLoading] = useState(hasVerifiedPhone());
  const [loadFailed, setLoadFailed] = useState(false);
  const [listing, setListing] = useState<MyListing | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Filled from their profile, so most owners only add services
  const [name, setName] = useState(profile.companyName);
  const [categoryId, setCategoryId] = useState<string | null>(() => {
    const sector = businessSectors.find((s) => s.label === profile.sector);
    if (!sector) return null;
    return localCategories.find((c) => c.sectorId === sector.id)?.id ?? 'other';
  });
  const [services, setServices] = useState<string[]>([]);
  const [serviceDraft, setServiceDraft] = useState('');
  const [about, setAbout] = useState(profile.companyDescription);
  const [photos, setPhotos] = useState<string[]>(
    profile.companyLogoUri ? [profile.companyLogoUri] : []
  );
  const [address, setAddress] = useState(profile.address);
  const [area, setArea] = useState(areaFrom(profile.address));
  const [city, setCity] = useState(cityFrom(profile.address));
  const [pin, setPin] = useState(
    profile.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null
  );
  const [agreed, setAgreed] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const mine = await fetchMyListing();
      if (mine) {
        setListing(mine);
        setName(mine.name);
        setCategoryId(mine.categoryId);
        setServices(mine.services);
        setAbout(mine.about ?? '');
        setPhotos(mine.photos);
        setAddress(mine.address ?? '');
        setArea(mine.area);
        setCity(mine.city);
        setPin(
          mine.latitude != null && mine.longitude != null
            ? { latitude: mine.latitude, longitude: mine.longitude }
            : null
        );
        setAgreed(true);
      }
    } catch {
      // Carrying on with an empty form could overwrite a saved listing
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasVerifiedPhone()) load();
  }, []);

  // Back from the map with a new place. Skips the first run, so opening
  // the form never replaces a saved listing's own location.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (profile.latitude == null || profile.longitude == null) return;
    setPin({ latitude: profile.latitude, longitude: profile.longitude });
    setAddress(profile.address);
    setArea(areaFrom(profile.address));
    setCity(cityFrom(profile.address));
  }, [profile.latitude, profile.longitude, profile.address]);

  const withDraft = (): string[] => {
    const next = serviceDraft.trim().slice(0, 40);
    const known = services.some((s) => s.toLowerCase() === next.toLowerCase());
    return next && !known && services.length < MAX_SERVICES
      ? [...services, next]
      : services;
  };

  const addService = () => {
    setServices(withDraft());
    setServiceDraft('');
  };

  const addPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    const uri = result.canceled ? null : result.assets?.[0]?.uri;
    if (uri) setPhotos((prev) => [...prev, uri].slice(0, MAX_PHOTOS));
  };

  const send = async (ownerName: string) => {
    setBusy(true);
    try {
      // One at a time, keeping their order. Ones already online are skipped.
      const hosted: string[] = [];
      for (const p of photos) hosted.push(await uploadPhoto(p));
      setPhotos(hosted);

      const saved = await saveMyListing({
        name: name.trim(),
        category: categoryId as string,
        services: withDraft(),
        about: about.trim(),
        address: address.trim(),
        area: area.trim(),
        city: city.trim(),
        latitude: pin!.latitude,
        longitude: pin!.longitude,
        photos: hosted,
        agreed,
        ownerName,
      });

      // So they hear the decision even if this is the first thing they send
      registerForPush()
        .then((token) => (token ? registerPushToken(token) : false))
        .catch(() => {});

      Alert.alert(
        saved.status === 'live' ? 'Saved' : 'Sent for checking',
        saved.status === 'live'
          ? 'Your listing is live.'
          : "Our team will check your listing and notify you when it's live.",
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      Alert.alert('Could not save', err?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    const missing =
      name.trim().length < 2
        ? 'Add your business name.'
        : !categoryId
          ? 'Choose a category.'
          : withDraft().length === 0
            ? 'Add at least one service, like "Plumber" or "Haircut".'
            : !pin
              ? 'Set your location on the map.'
              : area.trim().length < 2 || city.trim().length < 2
                ? 'Add your area and city.'
                : !agreed
                  ? 'Please tick the box to show your details to customers.'
                  : null;

    if (missing) {
      Alert.alert('Almost there', missing);
      return;
    }
    addService();

    // Their number is what customers will call, so it must be proven theirs
    if (!hasVerifiedPhone() || profile.name.trim().length < 2)
      setSheetOpen(true);
    else send(profile.name.trim());
  };

  const afterDetails = async (ownerName: string) => {
    setSheetOpen(false);

    // Just verified: this number may already have a listing. Show it
    // rather than silently replacing it.
    if (!listing) {
      let existing: MyListing | null;
      try {
        existing = await fetchMyListing();
      } catch (err: any) {
        Alert.alert('Could not save', err?.message || 'Please try again.');
        return;
      }
      if (existing) {
        Alert.alert(
          'You already have a listing',
          `"${existing.name}" is listed with this number. We've opened it so you can make changes.`
        );
        load();
        return;
      }
    }
    send(ownerName);
  };

  const remove = () =>
    Alert.alert(
      'Remove your listing?',
      'Customers will no longer find you in Local. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await deleteMyListing();
              navigation.goBack();
            } catch (err: any) {
              Alert.alert(
                'Could not remove',
                err?.message || 'Please try again.'
              );
              setBusy(false);
            }
          },
        },
      ]
    );

  // The names customers tap in Local, so the two always match
  const typed = serviceDraft.trim().toLowerCase();
  const ideas = localServices
    .filter((s) => s.categoryId === categoryId && !services.includes(s.label))
    .filter((s) => !typed || s.label.toLowerCase().includes(typed));

  const status = listing ? STATUS[listing.status] : null;
  const phone = verifiedPhoneNumber();

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <HeaderInset />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={21}
            color={colors.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {listing ? 'My Listing' : 'List My Business'}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : loadFailed ? (
        <View style={styles.center}>
          <MaterialCommunityIcons
            name="wifi-off"
            size={36}
            color={colors.textLight}
          />
          <Text style={styles.failText}>We couldn't check your listing</Text>
          <TouchableOpacity style={styles.retry} onPress={load}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {status && listing ? (
              <View style={[styles.status, { backgroundColor: status.soft }]}>
                <MaterialCommunityIcons
                  name={status.icon as any}
                  size={22}
                  color={status.color}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.statusTitle, { color: status.color }]}>
                    {status.title}
                  </Text>
                  <Text style={styles.statusText}>
                    {listing.status === 'rejected'
                      ? listing.reviewNote
                      : status.text}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.intro}>
                Get found by customers near you. It's free, and our team checks
                every listing before it goes live.
              </Text>
            )}

            <Text style={styles.label}>Business name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="As customers know it"
              placeholderTextColor={colors.textLight}
              maxLength={80}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.categories}>
              {localCategories.map((c) => {
                const active = c.id === categoryId;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.category, active && styles.categoryActive]}
                    activeOpacity={0.8}
                    onPress={() => setCategoryId(c.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                  >
                    <LocalCategoryArt category={c} size={52} />
                    <Text
                      style={[
                        styles.categoryText,
                        active && { color: colors.primary },
                      ]}
                      numberOfLines={2}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Services</Text>
            <Text style={styles.hint}>
              What would a customer search for? Add up to {MAX_SERVICES}.
            </Text>
            {services.length > 0 && (
              <View style={styles.services}>
                {services.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={styles.service}
                    onPress={() =>
                      setServices((prev) => prev.filter((x) => x !== s))
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${s}`}
                  >
                    <Text style={styles.serviceText}>{s}</Text>
                    <MaterialCommunityIcons
                      name="close"
                      size={14}
                      color={colors.primary}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {services.length < MAX_SERVICES && (
              <View style={styles.addRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={serviceDraft}
                  onChangeText={setServiceDraft}
                  onSubmitEditing={addService}
                  submitBehavior="submit"
                  returnKeyType="done"
                  placeholder="e.g. AC repair"
                  placeholderTextColor={colors.textLight}
                  maxLength={40}
                />
                <TouchableOpacity
                  style={[
                    styles.addButton,
                    !serviceDraft.trim() && { opacity: 0.4 },
                  ]}
                  onPress={addService}
                  disabled={!serviceDraft.trim()}
                >
                  <Text style={styles.addText}>Add</Text>
                </TouchableOpacity>
              </View>
            )}

            {services.length < MAX_SERVICES && ideas.length > 0 && (
              <View style={styles.ideas}>
                {ideas.map((s) => (
                  <TouchableOpacity
                    key={s.label}
                    style={styles.idea}
                    activeOpacity={0.75}
                    onPress={() => {
                      setServices((prev) => [...prev, s.label]);
                      setServiceDraft('');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${s.label}`}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={14}
                      color={colors.textLight}
                    />
                    <Text style={styles.ideaText}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.label}>
              About <Text style={styles.optional}>(optional)</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={about}
              onChangeText={setAbout}
              placeholder="What makes your business a good choice?"
              placeholderTextColor={colors.textLight}
              multiline
              maxLength={500}
            />

            <Text style={styles.label}>
              Photos{' '}
              <Text style={styles.optional}>
                (optional, up to {MAX_PHOTOS})
              </Text>
            </Text>
            <View style={styles.photos}>
              {photos.map((uri, i) => (
                <View key={`${uri}-${i}`}>
                  <Image source={{ uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.photoRemove}
                    hitSlop={8}
                    onPress={() =>
                      setPhotos((prev) => prev.filter((_, x) => x !== i))
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Remove photo ${i + 1}`}
                  >
                    <MaterialCommunityIcons
                      name="close"
                      size={13}
                      color={colors.white}
                    />
                  </TouchableOpacity>
                </View>
              ))}
              {photos.length < MAX_PHOTOS && (
                <TouchableOpacity
                  style={[styles.photo, styles.photoAdd]}
                  onPress={addPhoto}
                  accessibilityRole="button"
                  accessibilityLabel="Add a photo"
                >
                  <MaterialCommunityIcons
                    name="camera-plus-outline"
                    size={24}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.label}>Location</Text>
            <TouchableOpacity
              style={styles.place}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('LocationPicker')}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name={pin ? 'map-marker-check' : 'map-marker-plus-outline'}
                size={22}
                color={colors.primary}
              />
              <Text style={styles.placeText} numberOfLines={2}>
                {pin
                  ? address || 'Location set'
                  : 'Set your location on the map'}
              </Text>
              <Text style={styles.placeAction}>{pin ? 'Change' : 'Set'}</Text>
            </TouchableOpacity>
            <View style={styles.twoUp}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={area}
                onChangeText={setArea}
                placeholder="Area"
                placeholderTextColor={colors.textLight}
                maxLength={80}
                accessibilityLabel="Area"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={city}
                onChangeText={setCity}
                placeholder="City"
                placeholderTextColor={colors.textLight}
                maxLength={60}
                accessibilityLabel="City"
              />
            </View>

            <TouchableOpacity
              style={styles.agree}
              activeOpacity={0.8}
              onPress={() => setAgreed((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
            >
              <MaterialCommunityIcons
                name={agreed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={23}
                color={agreed ? colors.primary : colors.textLight}
              />
              <Text style={styles.agreeText}>
                Show my business details and phone number
                {phone ? ` (+91 ${phone})` : ''} to everyone using Lasan Mart. I
                can remove them at any time.
              </Text>
            </TouchableOpacity>

            {listing && (
              <TouchableOpacity
                style={styles.remove}
                onPress={remove}
                disabled={busy}
              >
                <Text style={styles.removeText}>Remove my listing</Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}
          >
            <TouchableOpacity
              style={[styles.submit, busy && { opacity: 0.6 }]}
              activeOpacity={0.9}
              onPress={submit}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.submitText}>
                  {listing ? 'Save changes' : 'Send for checking'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      <ContactDetailsSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onComplete={(details) => afterDetails(details.name)}
      />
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  failText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.textDark,
    marginTop: 12,
  },
  retry: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  retryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },

  body: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 28 },
  intro: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: '#5C5C66',
  },
  status: {
    flexDirection: 'row',
    gap: 11,
    padding: 14,
    borderRadius: 15,
  },
  statusTitle: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
  statusText: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: '#3F3F46',
    marginTop: 2,
  },

  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.textDark,
    marginTop: 22,
    marginBottom: 8,
  },
  optional: { fontFamily: fonts.body, color: colors.textLight },
  hint: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textLight,
    marginTop: -4,
    marginBottom: 10,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: fonts.body,
    fontSize: 14.5,
    color: colors.textDark,
  },
  multiline: { minHeight: 92, textAlignVertical: 'top' },

  categories: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  category: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 2,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  categoryActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  categoryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    lineHeight: 14,
    height: 28,
    color: colors.textDark,
    textAlign: 'center',
    marginTop: 6,
  },

  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  addRow: { flexDirection: 'row', gap: 9 },
  addButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
  },
  addText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },

  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 11 },
  idea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ideaText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textDark,
  },

  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photo: {
    width: 92,
    height: 70,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  photoAdd: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C9B8E4',
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  placeText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.textDark,
  },
  placeAction: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },
  twoUp: { flexDirection: 'row', gap: 10, marginTop: 10 },

  agree: { flexDirection: 'row', gap: 11, marginTop: 24 },
  agreeText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: '#3F3F46',
  },
  remove: { alignSelf: 'center', marginTop: 24, padding: 10 },
  removeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.danger,
  },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEEAF4',
    backgroundColor: colors.white,
  },
  submit: {
    minHeight: 52,
    borderRadius: 15,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15.5,
    color: colors.white,
  },
});
