import React, { useContext } from 'react';
import { ProfileContext } from '../context/ProfileContext';
import { LANGUAGE_OPTIONS, getTranslations } from '../utils/translations';
import './SettingsPanel.css';

const THEME_MODES = ['standard', 'dark', 'high-contrast', 'sepia'];

const FONT_OPTIONS = [
  'sans-serif',
  'Arial, sans-serif',
  "'Courier New', monospace",
  'Georgia, serif'
];

export const SettingsPanel = () => {
  const { profile, updateProfile } = useContext(ProfileContext);
  const lang = profile.language || 'en';
  const t = getTranslations(lang);

  return (
    <aside className="settings-panel">
      <h2>{t.settingsTitle}</h2>

      <div className="setting-group">
        <label>{t.languageLabel}</label>
        <div className="language-buttons" role="group" aria-label={t.languageLabel}>
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.code}
              type="button"
              className={`lang-btn ${lang === option.code ? 'active' : ''}`}
              onClick={() => updateProfile({ language: option.code })}
              aria-pressed={lang === option.code}
            >
              {option.nativeLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-group">
        <label>{t.contrastTheme}</label>
        <div className="theme-buttons">
          {THEME_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`theme-btn ${profile.contrastMode === mode ? 'active' : ''}`}
              onClick={() => updateProfile({ contrastMode: mode })}
              aria-pressed={profile.contrastMode === mode}
            >
              {t.themes[mode] || mode.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-group">
        <label htmlFor="font-size-range">
          {t.fontSize}: {profile.fontSize}px
        </label>
        <input
          id="font-size-range"
          type="range"
          min="14"
          max="32"
          value={profile.fontSize}
          onChange={(e) => updateProfile({ fontSize: Number(e.target.value) })}
        />
      </div>

      <div className="setting-group">
        <label htmlFor="line-spacing-range">
          {t.lineSpacing}: {profile.lineSpacing}
        </label>
        <input
          id="line-spacing-range"
          type="range"
          min="1.2"
          max="2.5"
          step="0.1"
          value={profile.lineSpacing}
          onChange={(e) => updateProfile({ lineSpacing: Number(e.target.value) })}
        />
      </div>

      <div className="setting-group">
        <label htmlFor="font-family-select">{t.fontFamily}</label>
        <select
          id="font-family-select"
          value={profile.fontFamily}
          onChange={(e) => updateProfile({ fontFamily: e.target.value })}
        >
          {FONT_OPTIONS.map((fontValue) => (
            <option key={fontValue} value={fontValue}>
              {t.fonts[fontValue] || fontValue}
            </option>
          ))}
        </select>
      </div>

      <div className="setting-group">
        <label htmlFor="speech-rate-range">
          {t.speechRate}: {profile.speechRate}x
        </label>
        <input
          id="speech-rate-range"
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={profile.speechRate}
          onChange={(e) => updateProfile({ speechRate: Number(e.target.value) })}
        />
      </div>
    </aside>
  );
};
