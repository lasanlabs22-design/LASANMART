import { Linking } from 'react-native';
import {
  localCategories,
  localCategory,
  LocalCategory,
} from '../data/localCategories';
import { localServices, LocalService } from '../data/localServices';
import { distanceKm } from './hoardings';

export type LocalBusiness = {
  id: string;
  name: string;
  categoryId: string;
  /** What they do, in customers' words: "Plumber", "AC repair" */
  services: string[];
  area: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  about: string | null;
  address: string | null;
  /** Ten digits, no country code */
  phone: string;
  photos: string[];
};

/** The owner's own, with where it is in the team's review */
export type MyListing = LocalBusiness & {
  status: 'pending' | 'live' | 'rejected' | 'hidden';
  /** What the team asked them to fix */
  reviewNote: string | null;
};

/** One line on where the owner's listing stands */
export const LISTING_TEXT: Record<MyListing['status'], string> = {
  live: 'Live. Customers can find you here.',
  pending: 'Our team is checking your listing.',
  rejected: 'Needs a change. Tap to see what.',
  hidden: 'Not showing right now. Tap for details.',
};

export type LocalResult = { business: LocalBusiness; km: number | null };

type Point = { latitude: number; longitude: number };

/* ---------------- Search ---------------- */

/** Words people type that say nothing about what they need */
const FILLER = new Set([
  'near',
  'nearby',
  'nearest',
  'me',
  'in',
  'at',
  'the',
  'a',
  'an',
  'for',
  'and',
  'of',
  'best',
  'good',
  'my',
  'shop',
  'shops',
  'service',
  'services',
  'store',
  'stores',
  'centre',
  'centres',
  'center',
  'dealer',
  'dealers',
]);

const toWords = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);

/** One wrong, missing or extra letter — "electrican", "plumbers" */
function oneLetterOff(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;

  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;

  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    a.slice(i) === b.slice(i + 1) ||
    a.slice(i + 1) === b.slice(i)
  );
}

/** Endings that change the form of a word but not the trade it names */
const ENDINGS = /(ies|ions?|ors?|ers?|ing|ists?|ians?|als?|ments?|es|s|y|e)$/;

/** Different words for the same thing */
const SAME: Record<string, string> = {
  tuition: 'tutor',
  tuitions: 'tutor',
  motorcycle: 'bike',
  scooter: 'bike',
  cab: 'taxi',
  cabs: 'taxi',
  parlour: 'salon',
  parlours: 'salon',
  parlor: 'salon',
};

/** "caterers", "catering" and "caterer" all come down to "cater" */
function stem(word: string): string {
  let w = SAME[word] ?? word;
  for (let i = 0; i < 4; i++) {
    const next = w.replace(ENDINGS, '');
    // "cars" may become "car", but "tutor" mustn't become "tut"
    if (next === w || next.length < (w === `${next}s` ? 3 : 4)) break;
    w = next;
  }
  return SAME[w] ?? w;
}

/** So a slip in "electrican" is still one letter from "Electricians" */
const singular = (word: string) => word.replace(/s$/, '');

/** 2 for the same word in any form, 1 for the start of one or a slip, else 0 */
function closeness(text: string, word: string): number {
  let best = 0;
  for (const t of toWords(text)) {
    if (t === word || stem(t) === stem(word)) return 2;
    if (
      t.startsWith(word) ||
      (word.length >= 5 && oneLetterOff(singular(t), singular(word)))
    )
      best = 1;
  }
  return best;
}

/** How well a business fits. 0 means some word matched nothing at all. */
function relevance(b: LocalBusiness, words: string[]): number {
  const category = localCategory(b.categoryId);
  const categoryText = [category?.label, ...(category?.keywords ?? [])].join(
    ' '
  );
  const offered = [...b.services, b.name].join(' ');
  let total = 0;

  for (const word of words) {
    const fit =
      4 * closeness(offered, word) ||
      2 * closeness(categoryText, word) ||
      closeness(`${b.area} ${b.city}`, word);
    if (!fit) return 0;
    total += fit;
  }
  return total;
}

const SERVICE_NAMES = new Set(localServices.map((s) => s.label.toLowerCase()));

/**
 * For a service tapped from our own list, where we know exactly what they
 * mean: every word must be in one service (or the name), so "Car service"
 * doesn't bring up carpenters.
 */
function offers(b: LocalBusiness, service: string): number {
  const words = toWords(service).filter((w) => w !== 'and');
  const has = (text: string) => words.every((w) => closeness(text, w) === 2);

  if (b.services.some((s) => s.toLowerCase() === service)) return 3;
  if (b.services.some(has)) return 2;
  return has(b.name) ? 1 : 0;
}

/** Our own services that fit what an owner typed, closest first */
export function searchServices(typed: string): LocalService[] {
  return rankServices(typed).map((r) => r.service);
}

function rankServices(typed: string) {
  const all = toWords(typed);
  const useful = all.filter((w) => !FILLER.has(w));
  const words = useful.length > 0 ? useful : all;
  if (words.length === 0) return [];

  return localServices
    .map((service) => {
      const fits = words.map((w) => closeness(service.label, w));
      return {
        service,
        score: fits.includes(0) ? 0 : fits.reduce((a, b) => a + b, 0),
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** Categories by their own words, or by the services in them */
export function searchCategories(typed: string): LocalCategory[] {
  const words = toWords(typed);
  if (words.length === 0) return localCategories;

  // Only the closest, or "AC" brings up accountants as well
  const ranked = rankServices(typed);
  const within = new Set(
    ranked
      .filter((r) => r.score === ranked[0].score)
      .map((r) => r.service.categoryId)
  );
  const found = localCategories.filter(
    (c) =>
      within.has(c.id) ||
      words.every((w) => closeness([c.label, ...c.keywords].join(' '), w) > 0)
  );
  // Nothing fits, which is what Others is for
  return found.length > 0
    ? found
    : localCategories.filter((c) => c.id === 'other');
}

/** Best match first when searching, then nearest first */
export function findLocal(
  businesses: LocalBusiness[],
  options: { query?: string; categoryId?: string | null; from?: Point | null }
): LocalResult[] {
  const typed = toWords(options.query ?? '');
  const useful = typed.filter((w) => !FILLER.has(w));
  // "best shop" is all filler, but it's still what they asked for
  const words = useful.length > 0 ? useful : typed;
  const { from, categoryId } = options;

  const asked = (options.query ?? '').trim().toLowerCase();
  // Nobody by that exact service yet: fall back to the looser search
  const exact =
    SERVICE_NAMES.has(asked) && businesses.some((b) => offers(b, asked) > 0);
  const score = (b: LocalBusiness) =>
    exact ? offers(b, asked) : words.length > 0 ? relevance(b, words) : 1;

  return businesses
    .filter((b) => !categoryId || b.categoryId === categoryId)
    .map((business) => ({
      business,
      score: score(business),
      km:
        from && business.latitude != null && business.longitude != null
          ? distanceKm(from, {
              latitude: business.latitude,
              longitude: business.longitude,
            })
          : null,
    }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || (a.km ?? Infinity) - (b.km ?? Infinity) || 0
    )
    .map(({ business, km }) => ({ business, km }));
}

/* ---------------- Getting in touch ---------------- */

export function callBusiness(b: LocalBusiness) {
  Linking.openURL(`tel:+91${b.phone}`).catch(() => {});
}

// wa.me, as in Help: Android 11+ hides whether WhatsApp is installed
export function whatsappBusiness(b: LocalBusiness) {
  const text = encodeURIComponent(
    `Hi ${b.name}, I found you on Lasan Mart and would like to know more.`
  );
  Linking.openURL(`https://wa.me/91${b.phone}?text=${text}`).catch(() => {});
}

export function directionsTo(b: LocalBusiness) {
  const place =
    b.latitude != null && b.longitude != null
      ? `${b.latitude},${b.longitude}`
      : `${b.name}, ${b.area}, ${b.city}`;
  Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`
  ).catch(() => {});
}
