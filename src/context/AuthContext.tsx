import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { signOutGoogle } from '../lib/googleAuth';
import { signOutPhone, hasVerifiedPhone } from '../lib/phoneAuth';
import { unregisterPushToken } from '../api/client';
import { clearHidden } from '../lib/hiddenVibes';
import { clearRecentSearches } from '../lib/localRecent';

export type LoginMethod = 'google' | 'apple' | 'phone' | 'skip' | null;

export type UserProfile = {
  name: string;
  companyName: string;
  companyDescription: string;
  sector: string;
  phone: string;
  email: string;
  instagramId: string;
  facebookId: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  profilePictureUri: string | null;
  companyLogoUri: string | null;
};

const emptyProfile: UserProfile = {
  name: '',
  companyName: '',
  companyDescription: '',
  sector: '',
  phone: '',
  email: '',
  instagramId: '',
  facebookId: '',
  address: '',
  latitude: null,
  longitude: null,
  profilePictureUri: null,
  companyLogoUri: null,
};

/* The names under which we file things on the device */
const KEYS = {
  profile: '@lasanmart/profile',
  loginMethod: '@lasanmart/loginMethod',
  profileSaved: '@lasanmart/profileSaved',
};

type AuthContextType = {
  loginMethod: LoginMethod;
  profile: UserProfile;
  isProfileSaved: boolean;
  /** False until we've finished reading from the device on startup */
  isReady: boolean;
  /** True when we have the three things every request needs */
  hasContactDetails: boolean;
  setLoginMethod: (method: LoginMethod) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  markProfileSaved: () => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Quotations (client names and numbers), the downloaded company logo
 * and anything picked from the gallery all sit in the cache — left
 * behind, the next person to sign in on this phone could find them.
 * Best effort: a file that won't delete never blocks a logout.
 */
async function clearPersonalCache() {
  const cache = FileSystem.cacheDirectory;
  if (!cache) return;

  try {
    const entries = await FileSystem.readDirectoryAsync(cache);
    const personal = entries.filter(
      (name) =>
        name.endsWith('.pdf') ||
        name === 'quote-logo' ||
        name === 'Print' ||
        name === 'ImagePicker'
    );

    await Promise.all(
      personal.map((name) =>
        FileSystem.deleteAsync(`${cache}${name}`, { idempotent: true }).catch(
          () => {}
        )
      )
    );
  } catch {
    // Nothing worth surfacing
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loginMethod, setLoginMethodState] = useState<LoginMethod>(null);
  const [profile, setProfile] = useState<UserProfile>(emptyProfile);
  const [isProfileSaved, setIsProfileSaved] = useState(false);
  const [isReady, setIsReady] = useState(false);

  /* ---- Load everything back from the device on startup ---- */
  useEffect(() => {
    (async () => {
      try {
        const [storedProfile, storedMethod, storedSaved] =
          await AsyncStorage.multiGet([
            KEYS.profile,
            KEYS.loginMethod,
            KEYS.profileSaved,
          ]);

        if (storedProfile[1]) {
          // Merge over emptyProfile so new fields added later don't break
          // profiles saved by an older version of the app
          setProfile({ ...emptyProfile, ...JSON.parse(storedProfile[1]) });
        }
        if (storedMethod[1]) {
          setLoginMethodState(storedMethod[1] as LoginMethod);
        }
        if (storedSaved[1] === 'true') {
          setIsProfileSaved(true);
        }
      } catch (err) {
        console.log('Could not load saved profile:', err);
        // Not fatal — the user just starts fresh
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  /* ---- Save whenever something changes ---- */

  const updateProfile = (partial: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(KEYS.profile, JSON.stringify(next)).catch((err) =>
        console.log('Could not save profile:', err)
      );
      return next;
    });
  };

  const setLoginMethod = (method: LoginMethod) => {
    setLoginMethodState(method);
    if (method) {
      AsyncStorage.setItem(KEYS.loginMethod, method).catch(() => {});
    } else {
      AsyncStorage.removeItem(KEYS.loginMethod).catch(() => {});
    }
  };

  const markProfileSaved = () => {
    setIsProfileSaved(true);
    AsyncStorage.setItem(KEYS.profileSaved, 'true').catch(() => {});
  };

  const logout = async () => {
    // While still signed in, so the backend knows whose token to drop
    await unregisterPushToken();
    await Promise.all([signOutGoogle(), signOutPhone()]);

    setLoginMethodState(null);
    setProfile(emptyProfile);
    setIsProfileSaved(false);
    AsyncStorage.multiRemove([
      KEYS.profile,
      KEYS.loginMethod,
      KEYS.profileSaved,
    ]).catch(() => {});

    clearPersonalCache();
    clearHidden();
    clearRecentSearches();
  };

  /* The three fields the backend requires, plus a verified number */
  const hasContactDetails =
    profile.name.trim().length > 1 &&
    hasVerifiedPhone() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim());

  return (
    <AuthContext.Provider
      value={{
        loginMethod,
        profile,
        isProfileSaved,
        isReady,
        hasContactDetails,
        setLoginMethod,
        updateProfile,
        markProfileSaved,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
