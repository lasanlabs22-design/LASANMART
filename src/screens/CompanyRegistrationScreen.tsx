import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { useAuth } from '../context/AuthContext';
import { useSubmitRequest } from '../hooks/useSubmitRequest';
import ContactDetailsSheet from '../components/ContactDetailsSheet';
import HeaderInset from '../components/HeaderInset';
import { cityFrom } from '../components/HomeHeader';
import {
  REGISTRATION_SOURCE,
  allRegistrationTypes,
  RegistrationType,
  OFFICE_PREMISES,
  DSC_ANSWERS,
  CAPITAL_RANGES,
  ADD_ONS,
  DOCUMENTS,
  INDIAN_STATES,
} from '../data/registrations';

/** The most directors a private company can have without a resolution */
const MAX_PEOPLE = 15;

export default function CompanyRegistrationScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useAuth();

  const { submit, busy, sheetProps } = useSubmitRequest(() =>
    navigation.goBack()
  );

  const [regType, setRegType] = useState<RegistrationType>(
    route.params?.type ?? allRegistrationTypes[0]
  );
  const [typeOpen, setTypeOpen] = useState(false);

  const [proposedName, setProposedName] = useState('');
  const [secondChoice, setSecondChoice] = useState('');
  const [activity, setActivity] = useState('');

  // Most customers are in Andhra Pradesh; it's one tap to change
  const [state, setState] = useState('Andhra Pradesh');
  const [stateOpen, setStateOpen] = useState(false);
  const [city, setCity] = useState(cityFrom(profile.address || ''));
  const [premises, setPremises] = useState('');

  const [people, setPeople] = useState(regType.minPeople);
  const [dsc, setDsc] = useState('');
  const [capital, setCapital] = useState('');
  const [addOns, setAddOns] = useState<string[]>([]);

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(
    profile.phone.replace(/\D/g, '').slice(-10)
  );
  const [notes, setNotes] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  const isNotSure = regType.id === 'not-sure';
  const isSoleOwner = regType.id === 'proprietorship';

  const pickType = (t: RegistrationType) => {
    setRegType(t);
    setTypeOpen(false);
    // Never below the legal minimum for the new kind
    setPeople((n) => Math.max(n, t.minPeople));
  };

  const toggleAddOn = (a: string) =>
    setAddOns((list) =>
      list.includes(a) ? list.filter((x) => x !== a) : [...list, a]
    );

  const isReady =
    proposedName.trim().length > 1 &&
    activity.trim().length > 2 &&
    city.trim().length > 1 &&
    name.trim().length > 1 &&
    phone.length === 10;

  const handleSubmit = () => {
    if (!isReady) {
      Alert.alert(
        'Almost there',
        'Add the company name, what the business will do, the city, and your name and 10-digit phone number.'
      );
      return;
    }

    updateProfile({ name: name.trim(), phone });

    const companyName = proposedName.trim();

    submit({
      type: 'custom',
      title: isNotSure
        ? `Company registration — ${companyName}`
        : `${regType.label} — ${companyName}`,
      description: activity.trim(),
      descriptionLabel: 'What the business will do',
      details: {
        source: REGISTRATION_SOURCE,
        companyType: regType.label,
        proposedName: companyName,
        secondChoice: secondChoice.trim() || undefined,
        state,
        officeCity: city.trim(),
        officePremises: premises || undefined,
        // How many run it; a sole owner is always one
        ...(regType.people ? { [regType.people]: people } : {}),
        digitalSignatures: regType.needsDsc ? dsc || undefined : undefined,
        capital: !isSoleOwner ? capital || undefined : undefined,
        alsoNeed: addOns.length ? addOns : undefined,
        notes: notes.trim() || undefined,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <HeaderInset />
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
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
          <Text style={styles.headerTitle}>Company Registration</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Selected kind */}
          <LinearGradient
            colors={regType.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.typeCard}
          >
            <View pointerEvents="none" style={styles.orb} />

            <View style={styles.typeTop}>
              <View style={styles.iconTile}>
                <MaterialCommunityIcons
                  name={regType.icon as any}
                  size={24}
                  color={colors.white}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeLabel}>REGISTRATION</Text>
                <Text style={styles.typeTitle}>
                  {isNotSure ? 'Help me choose' : regType.label}
                </Text>
              </View>
            </View>

            <Text style={styles.typeTagline}>{regType.bestFor}</Text>

            <View style={styles.pointRow}>
              {regType.points.map((p) => (
                <View key={p} style={styles.point}>
                  <MaterialCommunityIcons
                    name="check"
                    size={11}
                    color={colors.white}
                  />
                  <Text style={styles.pointText}>{p}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>

          {/* Kind */}
          <Text style={styles.label}>Type of registration</Text>
          <Dropdown
            open={typeOpen}
            onToggle={() => {
              setStateOpen(false);
              setTypeOpen(!typeOpen);
            }}
            icon={regType.icon}
            value={regType.label}
            options={allRegistrationTypes.map((t) => ({
              key: t.id,
              label: t.label,
              icon: t.icon,
            }))}
            selectedKey={regType.id}
            onPick={(key) =>
              pickType(allRegistrationTypes.find((t) => t.id === key)!)
            }
          />

          {/* Company */}
          <Text style={styles.groupTitle}>About the business</Text>

          <Text style={styles.label}>Proposed name</Text>
          <Field
            id="name1"
            icon="format-title"
            value={proposedName}
            onChangeText={setProposedName}
            placeholder="e.g. Sri Balaji Foods"
            maxLength={120}
            focused={focused}
            setFocused={setFocused}
          />

          <Text style={styles.label}>
            Second choice <Text style={styles.optional}>(optional)</Text>
          </Text>
          <Text style={styles.hint}>
            Names must be unique. A backup helps if the first is taken.
          </Text>
          <Field
            id="name2"
            icon="format-title"
            value={secondChoice}
            onChangeText={setSecondChoice}
            placeholder="Another name you'd be happy with"
            maxLength={120}
            focused={focused}
            setFocused={setFocused}
          />

          <Text style={styles.label}>What will the business do?</Text>
          <View
            style={[
              styles.field,
              styles.fieldMultiline,
              focused === 'activity' && styles.fieldActive,
            ]}
          >
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="e.g. Making and selling packaged snacks across Andhra Pradesh"
              placeholderTextColor={colors.textLight}
              multiline
              textAlignVertical="top"
              maxLength={1000}
              value={activity}
              onChangeText={setActivity}
              onFocus={() => setFocused('activity')}
              onBlur={() => setFocused(null)}
            />
          </View>

          {/* Office */}
          <Text style={styles.groupTitle}>Registered office</Text>

          <Text style={styles.label}>State</Text>
          <Dropdown
            open={stateOpen}
            onToggle={() => {
              setTypeOpen(false);
              setStateOpen(!stateOpen);
            }}
            icon="map-marker-outline"
            value={state}
            options={INDIAN_STATES.map((s) => ({ key: s, label: s }))}
            selectedKey={state}
            onPick={(key) => {
              setState(key);
              setStateOpen(false);
            }}
          />

          <Text style={styles.label}>City or town</Text>
          <Field
            id="city"
            icon="city-variant-outline"
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Tirupati"
            maxLength={80}
            focused={focused}
            setFocused={setFocused}
          />

          <Text style={styles.label}>
            Office premises <Text style={styles.optional}>(optional)</Text>
          </Text>
          <Chips options={OFFICE_PREMISES} value={premises} onPick={setPremises} />

          {/* People */}
          {(regType.people || regType.needsDsc || !isSoleOwner) && (
            <Text style={styles.groupTitle}>Owners and money</Text>
          )}

          {regType.people && (
            <>
              <Text style={styles.label}>
                How many {regType.people}?
              </Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={[
                    styles.stepButton,
                    people <= regType.minPeople && styles.stepDisabled,
                  ]}
                  onPress={() =>
                    setPeople((n) => Math.max(regType.minPeople, n - 1))
                  }
                  disabled={people <= regType.minPeople}
                  accessibilityRole="button"
                  accessibilityLabel={`Fewer ${regType.people}`}
                >
                  <MaterialCommunityIcons
                    name="minus"
                    size={20}
                    color={colors.textDark}
                  />
                </TouchableOpacity>
                <Text style={styles.stepValue}>{people}</Text>
                <TouchableOpacity
                  style={[
                    styles.stepButton,
                    people >= MAX_PEOPLE && styles.stepDisabled,
                  ]}
                  onPress={() => setPeople((n) => Math.min(MAX_PEOPLE, n + 1))}
                  disabled={people >= MAX_PEOPLE}
                  accessibilityRole="button"
                  accessibilityLabel={`More ${regType.people}`}
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={20}
                    color={colors.textDark}
                  />
                </TouchableOpacity>
                <Text style={styles.stepHint}>
                  At least {regType.minPeople} by law
                </Text>
              </View>
            </>
          )}

          {regType.needsDsc && (
            <>
              <Text style={styles.label}>
                Do they have digital signatures (DSC)?{' '}
                <Text style={styles.optional}>(optional)</Text>
              </Text>
              <Text style={styles.hint}>
                Needed to file. If not, we arrange them.
              </Text>
              <Chips options={DSC_ANSWERS} value={dsc} onPick={setDsc} />
            </>
          )}

          {!isSoleOwner && (
            <>
              <Text style={styles.label}>
                Planned capital <Text style={styles.optional}>(optional)</Text>
              </Text>
              <Chips options={CAPITAL_RANGES} value={capital} onPick={setCapital} />
            </>
          )}

          {/* Extras */}
          <Text style={styles.groupTitle}>Also need (optional)</Text>
          <View style={styles.chipWrap}>
            {ADD_ONS.map((a) => {
              const active = addOns.includes(a);
              return (
                <TouchableOpacity
                  key={a}
                  style={[styles.chip, active && styles.chipActive]}
                  activeOpacity={0.85}
                  onPress={() => toggleAddOn(a)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: active }}
                >
                  <MaterialCommunityIcons
                    name={active ? 'check' : 'plus'}
                    size={13}
                    color={active ? colors.white : colors.textLight}
                  />
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {a}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Contact */}
          <Text style={styles.groupTitle}>Your details</Text>

          <Text style={styles.label}>Your name</Text>
          <Field
            id="person"
            icon="account-outline"
            value={name}
            onChangeText={setName}
            placeholder="Full name"
            maxLength={100}
            focused={focused}
            setFocused={setFocused}
          />

          <Text style={styles.label}>Phone number</Text>
          <View
            style={[styles.field, focused === 'phone' && styles.fieldActive]}
          >
            <Text style={styles.countryCode}>+91</Text>
            <View style={styles.fieldDivider} />
            <TextInput
              style={styles.input}
              placeholder="9876543210"
              placeholderTextColor={colors.textLight}
              keyboardType="number-pad"
              maxLength={10}
              value={phone}
              onChangeText={(v) => setPhone(v.replace(/[^0-9]/g, ''))}
              onFocus={() => setFocused('phone')}
              onBlur={() => setFocused(null)}
            />
            {phone.length === 10 && (
              <MaterialCommunityIcons
                name="check-circle"
                size={19}
                color="#12B3A0"
              />
            )}
          </View>

          <Text style={styles.label}>
            Anything else? <Text style={styles.optional}>(optional)</Text>
          </Text>
          <View
            style={[
              styles.field,
              styles.fieldMultiline,
              styles.fieldShort,
              focused === 'notes' && styles.fieldActive,
            ]}
          >
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Questions, deadlines, or anything we should know"
              placeholderTextColor={colors.textLight}
              multiline
              textAlignVertical="top"
              maxLength={1000}
              value={notes}
              onChangeText={setNotes}
              onFocus={() => setFocused('notes')}
              onBlur={() => setFocused(null)}
            />
          </View>

          {/* Documents, so nobody is caught out on the call */}
          <View style={styles.docsCard}>
            <View style={styles.docsHead}>
              <MaterialCommunityIcons
                name="folder-account-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.docsTitle}>Keep these ready</Text>
            </View>
            {DOCUMENTS.map((d) => (
              <View key={d} style={styles.docRow}>
                <View style={styles.docDot} />
                <Text style={styles.docText}>{d}</Text>
              </View>
            ))}
            <Text style={styles.docsNote}>
              Don't send documents here. Our team collects them safely after
              the call.
            </Text>
          </View>

          <View style={styles.assureRow}>
            <MaterialCommunityIcons
              name="phone-in-talk-outline"
              size={15}
              color={colors.textLight}
            />
            <Text style={styles.assureText}>
              Our team calls back within one working day with the cost and
              timeline
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!isReady || busy) && styles.submitDisabled,
            ]}
            activeOpacity={0.9}
            onPress={handleSubmit}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Text style={styles.submitText}>Send Request</Text>
                <MaterialCommunityIcons
                  name="send-outline"
                  size={17}
                  color={colors.white}
                />
              </>
            )}
          </TouchableOpacity>
        </View>

        <ContactDetailsSheet {...sheetProps} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------------- Pieces ---------------- */

function Field({ id, icon, focused, setFocused, ...inputProps }: any) {
  const active = focused === id;
  return (
    <View style={[styles.field, active && styles.fieldActive]}>
      <MaterialCommunityIcons
        name={icon}
        size={18}
        color={active ? colors.primary : colors.textLight}
      />
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.textLight}
        onFocus={() => setFocused(id)}
        onBlur={() => setFocused(null)}
        {...inputProps}
      />
    </View>
  );
}

/** One answer from a short list; tapping the chosen one clears it */
function Chips({
  options,
  value,
  onPick,
}: {
  options: string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <View style={styles.chipWrap}>
      {options.map((o) => {
        const active = value === o;
        return (
          <TouchableOpacity
            key={o}
            style={[styles.chip, active && styles.chipActive]}
            activeOpacity={0.85}
            onPress={() => onPick(active ? '' : o)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {o}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

type Option = { key: string; label: string; icon?: string };

/** A field that opens a list in the page, like the sector dropdown */
function Dropdown({
  open,
  onToggle,
  icon,
  value,
  options,
  selectedKey,
  onPick,
}: {
  open: boolean;
  onToggle: () => void;
  icon: string;
  value: string;
  options: Option[];
  selectedKey: string;
  onPick: (key: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity
        style={[styles.field, open && styles.fieldActive]}
        activeOpacity={0.85}
        onPress={onToggle}
      >
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={colors.primary}
        />
        <Text style={styles.dropValue} numberOfLines={1}>
          {value}
        </Text>
        <MaterialCommunityIcons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textLight}
        />
      </TouchableOpacity>

      {open && (
        <View style={styles.menu}>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {options.map((o, i) => {
              const active = o.key === selectedKey;
              return (
                <TouchableOpacity
                  key={o.key}
                  style={[
                    styles.option,
                    i > 0 && styles.optionDivider,
                    active && styles.optionActive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => onPick(o.key)}
                >
                  {o.icon && (
                    <MaterialCommunityIcons
                      name={o.icon as any}
                      size={18}
                      color={active ? colors.primary : colors.textLight}
                    />
                  )}
                  <Text
                    style={[
                      styles.optionText,
                      active && styles.optionTextActive,
                    ]}
                  >
                    {o.label}
                  </Text>
                  {active && (
                    <MaterialCommunityIcons
                      name="check"
                      size={18}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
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
  backButton: {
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

  content: { padding: 16, paddingBottom: 28 },

  /* Summary card */
  typeCard: {
    borderRadius: 20,
    padding: 16,
    overflow: 'hidden',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  orb: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  typeTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconTile: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 1,
    marginBottom: 2,
  },
  typeTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    lineHeight: 23,
    color: colors.white,
    letterSpacing: -0.5,
  },
  typeTagline: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 12,
  },
  pointRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginRight: 6,
    marginTop: 6,
  },
  pointText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.white,
  },

  /* Form */
  groupTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.textLight,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 28,
    marginBottom: 2,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.textDark,
    marginTop: 16,
    marginBottom: 8,
  },
  optional: { fontFamily: fonts.body, color: colors.textLight },
  hint: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textLight,
    marginTop: -4,
    marginBottom: 8,
  },

  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    height: 54,
  },
  fieldMultiline: {
    height: 110,
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  fieldShort: { height: 90 },
  fieldActive: { borderColor: colors.primary, backgroundColor: colors.white },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textDark,
    padding: 0,
  },
  inputMultiline: { height: '100%', lineHeight: 20 },
  countryCode: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.textDark,
  },
  fieldDivider: { width: 1, height: 20, backgroundColor: colors.border },

  /* Dropdown */
  dropValue: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textDark,
  },
  menu: {
    maxHeight: 290,
    marginTop: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 46,
  },
  optionDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  optionActive: { backgroundColor: colors.surface },
  optionText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textDark,
  },
  optionTextActive: { fontFamily: fonts.bodyBold, color: colors.primary },

  /* Chips — margins, not gap: gap mis-breaks wrapped rows */
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.white,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginRight: 8,
    marginTop: 8,
  },
  chipActive: { backgroundColor: colors.textDark, borderColor: colors.textDark },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.textLight,
  },
  chipTextActive: { color: colors.white },

  /* Stepper */
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDisabled: { opacity: 0.4 },
  stepValue: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.textDark,
    minWidth: 28,
    textAlign: 'center',
  },
  stepHint: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textLight,
  },

  /* Documents */
  docsCard: {
    marginTop: 26,
    borderRadius: 16,
    padding: 14,
    backgroundColor: colors.primarySoft,
  },
  docsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  docsTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.primary,
  },
  docRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 6 },
  docDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 7,
    marginRight: 9,
  },
  docText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textDark,
  },
  docsNote: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textLight,
    marginTop: 10,
  },

  assureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 18,
  },
  assureText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textLight,
  },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 17,
    borderRadius: 14,
    minHeight: 56,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  submitDisabled: {
    backgroundColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  submitText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.white,
  },
});
