import React, { useState, useContext, useEffect, useRef } from 'react';
import { ProfileContext } from './context/ProfileContext';
import { SettingsPanel } from './components/SettingsPanel';
import { AccessibleReader } from './components/AccessibleReader';
import { processUrlAPI, translateContentAPI } from './services/api';
import { LANGUAGE_OPTIONS, getTranslations } from './utils/translations';
import './App.css';

export default function App() {
  const { profile, updateProfile } = useContext(ProfileContext);
  const lang = profile?.language || 'en';
  const t = getTranslations(lang);

  const [url, setUrl] = useState('');
  const [adaptedData, setAdaptedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');

  // Cache per-URL translations so toggling between EN/HI/KN is instant once fetched
  const translationCacheRef = useRef({});
  const sourceArticleRef = useRef(null);
  const activeUrlRef = useRef('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    try {
      const res = await processUrlAPI(url, lang);
      const data = res.data;
      activeUrlRef.current = url.trim();
      sourceArticleRef.current = data;
      translationCacheRef.current = {
        [url.trim()]: {
          [lang]: data
        }
      };
      setAdaptedData(data);
    } catch (err) {
      setError(err.response?.data?.error || t.defaultError);
    } finally {
      setLoading(false);
    }
  };

  // Automatically translate/adapt active article when language changes
  useEffect(() => {
    const activeUrl = activeUrlRef.current;
    const baseData = sourceArticleRef.current;
    if (!activeUrl || !baseData || !adaptedData) return;
    if (adaptedData.language === lang) return;

    const cached = translationCacheRef.current[activeUrl]?.[lang];
    if (cached) {
      setAdaptedData(cached);
      return;
    }

    let cancelled = false;
    const translateActiveArticle = async () => {
      setTranslating(true);
      setError('');
      try {
        const res = await translateContentAPI({
          title: baseData.title,
          paragraphs: baseData.paragraphs,
          images: baseData.images,
          targetLanguage: lang
        });
        if (!cancelled && res.data) {
          translationCacheRef.current[activeUrl] = {
            ...(translationCacheRef.current[activeUrl] || {}),
            [lang]: res.data
          };
          setAdaptedData(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || t.defaultError);
        }
      } finally {
        if (!cancelled) {
          setTranslating(false);
        }
      }
    };

    translateActiveArticle();
    return () => {
      cancelled = true;
    };
  }, [lang]);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-brand">
          <h1>{t.appTitle}</h1>
          <p>{t.appSubtitle}</p>
        </div>

        <div className="header-lang-switcher" role="group" aria-label={t.languageLabel}>
          <span className="header-lang-label">{t.languageLabel}:</span>
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.code}
              type="button"
              className={`header-lang-btn ${lang === option.code ? 'active' : ''}`}
              onClick={() => updateProfile({ language: option.code })}
              aria-pressed={lang === option.code}
            >
              {option.nativeLabel}
            </button>
          ))}
        </div>
      </header>

      <form className="url-form" onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder={t.urlPlaceholder}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button type="submit" disabled={loading || translating}>
          {loading ? t.adaptingButton : t.adaptButton}
        </button>
      </form>

      {error && <div className="error-banner">{error}</div>}
      {translating && <div className="status-banner">{t.translatingNotice}</div>}

      <div className="main-layout">
        <SettingsPanel />
        <main className="content-area">
          {loading ? (
            <div className="placeholder-card">{t.loadingMessage}</div>
          ) : adaptedData ? (
            <AccessibleReader content={adaptedData} />
          ) : (
            <div className="placeholder-card">{t.placeholderMessage}</div>
          )}
        </main>
      </div>
    </div>
  );
}
