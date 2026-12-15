import React from 'react';
import { Image, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LocalCategory } from '../data/localCategories';

/** A category's 3D artwork, or its flat icon when it has none */
export default function LocalCategoryArt({
  category,
  size,
}: {
  category: LocalCategory;
  size: number;
}) {
  if (category.image) {
    return (
      <Image
        source={category.image}
        style={{ width: size, height: size, resizeMode: 'contain' }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <MaterialCommunityIcons
        name={category.icon as any}
        size={Math.round(size * 0.62)}
        color={category.tint}
      />
    </View>
  );
}
