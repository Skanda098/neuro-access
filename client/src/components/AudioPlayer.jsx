import React, { useState, useContext, useEffect, useMemo } from 'react';
import { ProfileContext } from '../context/ProfileContext';
import { LANG_BCP47, getTranslations } from '../utils/translations';
import './AudioPlayer.css';

// Client-side sanitizer for speech synthesis
const sanitizeForTTS = (str) => {
  if (!str) return '';
  return str
    .replace(/[#*_~`>]/g, '')
    .replace(/(^|\s)-+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const AudioPlayer = ({ content }) => {
  const { profile } = useContext(ProfileContext);
  const lang = profile?.language || 'en';
  const t = getTranslations(lang);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  const matchingVoices = useMemo(
    () => voices.filter((v) => v.lang?.toLowerCase().startsWith(lang)),
    [voices, lang]
  );

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const naturalVoice =
      matchingVoices.find(
        (v) =>
          v.name.includes('Natural') ||
          v.name.includes('Google') ||
          v.name.includes('Online')
      ) ||
      matchingVoices[0] ||
      null;
    setSelectedVoice(naturalVoice);
  }, [matchingVoices, lang]);

  const handlePlay = () => {
    if (!('speechSynthesis' in window) || !content) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    const speechQueue = [];
    if (content.title) {
      speechQueue.push(sanitizeForTTS(content.title));
    }

    content.paragraphs?.forEach((p, idx) => {
      speechQueue.push(sanitizeForTTS(p));
      if (content.images?.[idx]) {
        speechQueue.push(
          `${t.visualDescriptionPrefix} ${sanitizeForTTS(content.images[idx].description)}`
        );
      }
    });

    speechQueue.forEach((text) => {
      if (!text) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_BCP47[lang] || 'en-US';
      if (selectedVoice && selectedVoice.lang?.toLowerCase().startsWith(lang)) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = profile.speechRate;

      utterance.onend = () => {
        if (!window.speechSynthesis.speaking) {
          setIsPlaying(false);
          setIsPaused(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    });

    setIsPlaying(true);
  };

  const handlePause = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="audio-player-bar">
      <span>{t.audioAssistant}</span>

      <select
        value={selectedVoice?.name || ''}
        onChange={(e) =>
          setSelectedVoice(matchingVoices.find((v) => v.name === e.target.value) || null)
        }
        style={{ padding: '6px', borderRadius: '4px' }}
      >
        {matchingVoices.length > 0 ? (
          matchingVoices.map((voice) => (
            <option key={voice.name} value={voice.name}>
              {voice.name} ({voice.lang})
            </option>
          ))
        ) : (
          <option value="">{t.voiceDefaultLabel}</option>
        )}
      </select>

      {!isPlaying ? (
        <button className="audio-btn play" onClick={handlePlay}>
          {t.playSpeech}
        </button>
      ) : (
        <button className="audio-btn pause" onClick={handlePause}>
          {t.pauseSpeech}
        </button>
      )}
      <button className="audio-btn stop" onClick={handleStop}>
        {t.stopSpeech}
      </button>
    </div>
  );
};
