import AsyncStorage from '@react-native-async-storage/async-storage';

/** What this person searched for in Local, newest first, kept on this phone */

const KEY = '@lasanmart/localRecent';
const MAX = 6;

export async function recentSearches(): Promise<string[]> {
  try {
    const parsed = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === 'string')
      : [];
  } catch {
    return [];
  }
}

/** Puts it at the top and returns the new list */
export async function rememberSearch(raw: string): Promise<string[]> {
  const term = raw.trim();
  const saved = await recentSearches();
  if (term.length < 2) return saved;

  const next = [
    term,
    ...saved.filter((s) => s.toLowerCase() !== term.toLowerCase()),
  ].slice(0, MAX);
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  return next;
}

/** From the Clear button, and on logout */
export async function clearRecentSearches() {
  await AsyncStorage.removeItem(KEY).catch(() => {});
}
