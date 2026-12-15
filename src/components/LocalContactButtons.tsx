import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { LocalBusiness, callBusiness, whatsappBusiness } from '../lib/local';

/** Call and WhatsApp, the same on the list and the business page */
export default function LocalContactButtons({
  business,
  large,
}: {
  business: LocalBusiness;
  large?: boolean;
}) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.button, large && styles.large, styles.call]}
        activeOpacity={0.85}
        onPress={() => callBusiness(business)}
        accessibilityRole="button"
        accessibilityLabel={`Call ${business.name}`}
      >
        <MaterialCommunityIcons
          name="phone"
          size={large ? 19 : 16}
          color={colors.white}
        />
        <Text
          style={[
            styles.text,
            large && styles.textLarge,
            { color: colors.white },
          ]}
        >
          Call
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, large && styles.large, styles.whatsapp]}
        activeOpacity={0.85}
        onPress={() => whatsappBusiness(business)}
        accessibilityRole="button"
        accessibilityLabel={`WhatsApp ${business.name}`}
      >
        <MaterialCommunityIcons
          name="whatsapp"
          size={large ? 20 : 17}
          color="#0B7A3B"
        />
        <Text
          style={[styles.text, large && styles.textLarge, { color: '#0B7A3B' }]}
        >
          WhatsApp
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 40,
    borderRadius: 12,
  },
  large: { minHeight: 52, borderRadius: 15, gap: 8 },
  call: { backgroundColor: colors.primary },
  whatsapp: { backgroundColor: '#E6F7EC' },
  text: { fontFamily: fonts.bodyBold, fontSize: 13 },
  textLarge: { fontSize: 15 },
});
