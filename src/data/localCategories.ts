import { ImageSourcePropType } from 'react-native';

export type LocalCategory = {
  id: string;
  label: string;
  /** Small flat icon, for chips */
  icon: string;
  /** 3D artwork, for tiles and businesses without a photo */
  image?: ImageSourcePropType;
  tint: string;
  /** The matching entry in businessSectors, so a profile's sector carries over */
  sectorId: string | null;
  /**
   * Other words for the whole category. Anything narrower ("plumber")
   * belongs on the business's own services, or searching for a plumber
   * would bring up every electrician too.
   */
  keywords: string[];
};

/**
 * Most-searched first: the first seven show before "More".
 * The ids are shared with the API (src/lib/local.ts) and the console
 * (local/types.ts) — a new one has to go live in the API first.
 */
export const localCategories: LocalCategory[] = [
  { id: 'home', label: 'Home Services', icon: 'tools', image: require('../../assets/services/local/home.png'), tint: '#2563EB', sectorId: null, keywords: ['maintenance'] },
  { id: 'food', label: 'Food & Cafes', icon: 'silverware-fork-knife', image: require('../../assets/services/local/food.png'), tint: '#EA580C', sectorId: 'bs2', keywords: ['restaurant', 'hotel', 'eat'] },
  { id: 'health', label: 'Doctors & Clinics', icon: 'medical-bag', image: require('../../assets/services/local/health.png'), tint: '#DC2626', sectorId: 'bs4', keywords: ['health', 'hospital'] },
  { id: 'beauty', label: 'Beauty & Salon', icon: 'content-cut', image: require('../../assets/services/local/beauty.png'), tint: '#DB2777', sectorId: 'bs8', keywords: ['parlour', 'spa'] },
  { id: 'education', label: 'Coaching', icon: 'school', image: require('../../assets/services/local/education.png'), tint: '#7C3AED', sectorId: 'bs5', keywords: ['education', 'tuition', 'classes', 'institute'] },
  { id: 'auto', label: 'Auto Care', icon: 'car-wrench', image: require('../../assets/services/local/auto.png'), tint: '#0F766E', sectorId: 'bs6', keywords: ['garage', 'mechanic', 'vehicle'] },
  { id: 'events', label: 'Events & Wedding', icon: 'party-popper', image: require('../../assets/services/local/events.png'), tint: '#C026D3', sectorId: 'bs18', keywords: ['function', 'marriage'] },
  { id: 'electronics', label: 'Electronics', icon: 'cellphone', image: require('../../assets/services/local/electronics.png'), tint: '#0284C7', sectorId: 'bs12', keywords: ['gadgets'] },
  { id: 'retail', label: 'Shops', icon: 'storefront', image: require('../../assets/services/local/retail.png'), tint: '#B45309', sectorId: 'bs1', keywords: ['store', 'retail'] },
  { id: 'fashion', label: 'Fashion', icon: 'tshirt-crew', image: require('../../assets/services/local/fashion.png'), tint: '#9333EA', sectorId: 'bs7', keywords: ['clothes', 'boutique', 'apparel'] },
  { id: 'fitness', label: 'Gym & Fitness', icon: 'dumbbell', image: require('../../assets/services/local/fitness.png'), tint: '#15803D', sectorId: 'bs9', keywords: ['workout'] },
  { id: 'interiors', label: 'Interiors', icon: 'sofa', image: require('../../assets/services/local/interiors.png'), tint: '#A16207', sectorId: 'bs13', keywords: ['furniture', 'decor'] },
  { id: 'property', label: 'Real Estate', icon: 'home-city', image: require('../../assets/services/local/property.png'), tint: '#1D4ED8', sectorId: 'bs3', keywords: ['property', 'plots', 'rent'] },
  { id: 'travel', label: 'Travel & Stay', icon: 'bed', image: require('../../assets/services/local/travel.png'), tint: '#0E7490', sectorId: 'bs10', keywords: ['lodge', 'tours', 'taxi'] },
  { id: 'jewellery', label: 'Jewellery', icon: 'diamond-stone', image: require('../../assets/services/local/jewellery.png'), tint: '#BE185D', sectorId: 'bs11', keywords: ['gold', 'silver'] },
  { id: 'finance', label: 'Finance', icon: 'bank', image: require('../../assets/services/local/finance.png'), tint: '#047857', sectorId: 'bs17', keywords: ['loan', 'tax', 'insurance'] },
  // Always last: for anything that doesn't fit above
  { id: 'other', label: 'Others', icon: 'shape-outline', image: require('../../assets/services/local/jobs/others.webp'), tint: '#5F259F', sectorId: 'bs20', keywords: [] },
];

export function localCategory(id: string): LocalCategory | undefined {
  return localCategories.find((c) => c.id === id);
}
