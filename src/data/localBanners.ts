import { ImageSourcePropType } from 'react-native';
import { localServiceArt } from './localServiceArt';

/** What tapping a banner does; LocalScreen carries it out */
export type BannerAction =
  'search' | 'location' | 'onlineServices' | 'offlineServices' | 'shoot';

export type LocalBanner = {
  id: string;
  kicker: string;
  title: string;
  button: string;
  gradient: [string, string];
  /** One large picture, or three small ones grouped together */
  art: (ImageSourcePropType | undefined)[];
  action: BannerAction;
};

/** Under the categories: what Local does for a customer */
export const customerBanners: LocalBanner[] = [
  {
    id: 'find',
    kicker: 'LASAN MART LOCAL',
    title: 'Whatever you need, find it nearby',
    button: 'Start searching',
    gradient: ['#5A03AE', '#2E1065'],
    art: [
      localServiceArt.Electricians,
      localServiceArt.Biryani,
      localServiceArt['Wedding halls'],
    ],
    action: 'search',
  },
  {
    id: 'near',
    kicker: 'CLOSE TO YOU',
    title: 'See the nearest ones first',
    button: 'Set my location',
    gradient: ['#0F766E', '#0B3F3C'],
    art: [require('../../assets/services/online/gmb-optimization.png')],
    action: 'location',
  },
  {
    id: 'direct',
    kicker: 'NO MIDDLEMEN',
    title: 'Call or WhatsApp them directly',
    button: 'Find someone',
    gradient: ['#1D4ED8', '#172554'],
    art: [require('../../assets/services/online/whatsapp-automation.png')],
    action: 'search',
  },
];

/** Halfway down: Lasan Mart's own services, for business owners */
export const ownerBanners: LocalBanner[] = [
  {
    id: 'online',
    kicker: 'FOR BUSINESS OWNERS',
    title: 'Get more customers with online marketing',
    button: 'See our services',
    gradient: ['#B4235A', '#5B0E33'],
    art: [require('../../assets/services/online/digital-marketing.png')],
    action: 'onlineServices',
  },
  {
    id: 'offline',
    kicker: 'BE SEEN EVERYWHERE',
    title: 'Hoardings, print and outdoor ads',
    button: 'Explore options',
    gradient: ['#C2500C', '#6B2407'],
    art: [require('../../assets/services/offline/hoardings.png')],
    action: 'offlineServices',
  },
  {
    id: 'shoot',
    kicker: 'PHOTOS & REELS',
    title: 'Make your business look its best',
    button: 'Book a shoot',
    gradient: ['#4338CA', '#1E1B4B'],
    art: [require('../../assets/services/online/flash-shoot.png')],
    action: 'shoot',
  },
];
