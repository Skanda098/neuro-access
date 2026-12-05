import React, { createContext, useState, useEffect } from 'react';
import { fetchProfile, updateProfileAPI } from '../services/api';

const STORAGE_KEY = 'neuroaccess_profile';

const DEFAULT_PROFILE = {
  fontSize: 18,
  fontFamily: 'sans-serif',
  lineSpacing: 1.6,
  contrastMode: 'standard',
  speechRate: 1.0,
  language: 'en'
};

const readLocalProfile = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
};

export const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(readLocalProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    const activeTheme = profile.contrastMode || 'standard';
    const activeLang = profile.language || 'en';
    const fontFamilyStack =
      profile.fontFamily === 'sans-serif'
        ? "'Segoe UI', 'Nirmala UI', 'Noto Sans Devanagari', 'Noto Sans Kannada', sans-serif"
        : `${profile.fontFamily}, 'Nirmala UI', 'Noto Sans Devanagari', 'Noto Sans Kannada', sans-serif`;

    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.setAttribute('lang', activeLang);
    document.documentElement.style.setProperty('--user-font-size', `${profile.fontSize || 18}px`);
    document.documentElement.style.setProperty('--user-line-spacing', profile.lineSpacing || 1.6);
    document.documentElement.style.setProperty('--user-font-family', fontFamilyStack);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  const loadProfile = async () => {
    try {
      const res = await fetchProfile();
      if (res.data) {
        setProfile((prev) => ({
          ...DEFAULT_PROFILE,
          ...prev,
          ...res.data
        }));
      }
    } catch (err) {
      console.error('Failed to load accessibility profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (newSettings) => {
    setProfile((prev) => ({ ...prev, ...newSettings }));
    try {
      await updateProfileAPI(newSettings);
    } catch (err) {
      console.error('Failed to sync profile with database:', err);
    }
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, loading }}>
      {children}
    </ProfileContext.Provider>
  );
};
