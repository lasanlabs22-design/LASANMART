import React from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  visible: boolean;
  title: string;
  subtitle: string;
  placeholder: string;
  query: string;
  onQuery: (text: string) => void;
  onClose: () => void;
  /** For lists where more than one can be chosen */
  showDone?: boolean;
  children: React.ReactNode;
};

/** A full-screen list to choose from, with a search box on top */
export default function PickerSheet({
  visible,
  title,
  subtitle,
  placeholder,
  query,
  onQuery,
  onClose,
  showDone = false,
  children,
}: Props) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.screen}>
        <View style={styles.top}>
          <TouchableOpacity
            style={styles.back}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={21}
              color={colors.textDark}
            />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {showDone && (
            <TouchableOpacity
              style={styles.done}
              onPress={onClose}
              accessibilityRole="button"
            >
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={19} color={colors.primary} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={onQuery}
            placeholder={placeholder}
            placeholderTextColor={colors.textLight}
            autoCorrect={false}
            returnKeyType="search"
            // The longest service name the API keeps whole
            maxLength={40}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => onQuery('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={19}
                color={colors.textLight}
              />
            </TouchableOpacity>
          )}
        </View>

        {children}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.textDark,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textLight,
    marginTop: 1,
  },
  done: {
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 13,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  doneText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.white },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    marginHorizontal: 14,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14.5,
    color: colors.textDark,
    padding: 0,
  },
});
