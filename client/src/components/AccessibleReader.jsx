import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { ProfileContext } from '../context/ProfileContext';
import { LANG_BCP47, getTranslations } from '../utils/translations';
import './AccessibleReader.css';

// Strip lingering Markdown symbols without removing in-word hyphens
const sanitizeForTTS = (str) => {
  if (!str) return '';
  return str
    .replace(/[#*_~`>]/g, '')
    .replace(/(^|\s)-+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

// Split long blocks into natural <=220 char chunks on sentence boundaries so Chrome never stalls past 15s
const splitTextIntoChunks = (fullText, startOffset = 0, maxLen = 220) => {
  const chunks = [];
  let cursor = Math.max(0, startOffset);
  const totalLen = fullText.length;

  while (cursor < totalLen) {
    while (cursor < totalLen && /\s/.test(fullText[cursor])) {
      cursor++;
    }
    if (cursor >= totalLen) break;

    if (totalLen - cursor <= maxLen + 30) {
      chunks.push({ text: fullText.slice(cursor), baseOffset: cursor });
      break;
    }

    const windowSlice = fullText.slice(cursor, cursor + maxLen);
    let splitAt = -1;

    // Prefer sentence endings (., !, ?, Hindi danda ।)
    for (let i = windowSlice.length - 1; i >= Math.floor(maxLen * 0.4); i--) {
      if ('.!?।;'.includes(windowSlice[i])) {
        splitAt = i + 1;
        break;
      }
    }

    // Fallback to whitespace boundary
    if (splitAt === -1) {
      const lastSpace = windowSlice.lastIndexOf(' ');
      splitAt = lastSpace > 20 ? lastSpace : maxLen;
    }

    const chunkText = fullText.slice(cursor, cursor + splitAt).trimEnd();
    if (chunkText) {
      chunks.push({ text: chunkText, baseOffset: cursor });
    }
    cursor += splitAt;
  }

  return chunks;
};

const matchWordLength = (slice) => {
  const match = slice.match(/^[\p{L}\p{M}\p{N}'-]+/u);
  return match ? match[0].length : 1;
};

export const AccessibleReader = ({ content }) => {
  const { profile } = useContext(ProfileContext);
  const lang = profile?.language || 'en';
  const t = getTranslations(lang);

  // Text formatting toolbar state
  const [format, setFormat] = useState({
    bold: false,
    italic: false,
    underline: false
  });

  // Audio & skimming state
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeLocation, setActiveLocation] = useState({
    blockIndex: -1,
    charIndex: 0,
    length: 0
  });

  const isStoppedRef = useRef(true);
  const isSeekingRef = useRef(false);
  const activeUtteranceRef = useRef(null);
  const selectedVoiceRef = useRef(null);
  const speechRateRef = useRef(profile?.speechRate || 1.0);
  const langRef = useRef(lang);

  useEffect(() => {
    speechRateRef.current = profile?.speechRate || 1.0;
  }, [profile?.speechRate]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    selectedVoiceRef.current = selectedVoice;
  }, [selectedVoice]);

  // Build ordered blocks (title, paragraphs, and inline AI image descriptions)
  const textBlocks = useMemo(() => {
    if (!content) return [];
    const blocks = [];

    if (content.title) {
      blocks.push({ type: 'title', text: sanitizeForTTS(content.title) });
    }

    content.paragraphs?.forEach((p, idx) => {
      blocks.push({ type: 'paragraph', text: sanitizeForTTS(p) });
      if (content.images && content.images[idx]) {
        const img = content.images[idx];
        const desc = sanitizeForTTS(img.description);
        blocks.push({
          type: 'image',
          src: img.src,
          description: desc,
          text: desc
        });
      }
    });

    return blocks;
  }, [content, t.visualDescriptionPrefix]);

  const blockStartOffsets = useMemo(() => {
    const offsets = [];
    let acc = 0;
    for (const block of textBlocks) {
      offsets.push(acc);
      acc += block.text.length;
    }
    return offsets;
  }, [textBlocks]);

  const totalChars = useMemo(
    () => textBlocks.reduce((sum, block) => sum + block.text.length, 0),
    [textBlocks]
  );

  // Filter voices matching the selected language
  const matchingVoices = useMemo(() => {
    const prefix = lang.toLowerCase();
    return voices.filter((v) => v.lang?.toLowerCase().startsWith(prefix));
  }, [voices, lang]);

  // Load browser voices & re-select best voice for active language
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const avail = window.speechSynthesis.getVoices();
      setVoices(avail);
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      isStoppedRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    const best =
      matchingVoices.find(
        (v) =>
          v.name.includes('Natural') ||
          v.name.includes('Google') ||
          v.name.includes('Online')
      ) ||
      matchingVoices[0] ||
      null;
    setSelectedVoice(best);
  }, [matchingVoices, lang]);

  // Stop speech cleanly whenever content or active language changes
  useEffect(() => {
    isStoppedRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setActiveLocation({ blockIndex: -1, charIndex: 0, length: 0 });
  }, [content, lang]);

  const speakChunkSequentially = (blockIndex, chunkIndex, chunks) => {
    if (isStoppedRef.current) return;

    if (blockIndex >= textBlocks.length) {
      setIsPlaying(false);
      setIsPaused(false);
      setActiveLocation({ blockIndex: -1, charIndex: 0, length: 0 });
      setProgress(totalChars);
      return;
    }

    if (!chunks || chunkIndex >= chunks.length) {
      const nextBlockIdx = blockIndex + 1;
      if (nextBlockIdx >= textBlocks.length) {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveLocation({ blockIndex: -1, charIndex: 0, length: 0 });
        setProgress(totalChars);
        return;
      }
      const nextChunks = splitTextIntoChunks(textBlocks[nextBlockIdx].text, 0);
      speakChunkSequentially(nextBlockIdx, 0, nextChunks);
      return;
    }

    const block = textBlocks[blockIndex];
    const blockText = block.text;
    const chunk = chunks[chunkIndex];
    if (!chunk.text.trim()) {
      speakChunkSequentially(blockIndex, chunkIndex + 1, chunks);
      return;
    }

    const spokenPrefix =
      block.type === 'image' && chunkIndex === 0 && chunk.baseOffset === 0
        ? `${t.visualDescriptionPrefix} `
        : '';
    const utterance = new SpeechSynthesisUtterance(`${spokenPrefix}${chunk.text}`);
    const activeLang = langRef.current;
    utterance.lang = LANG_BCP47[activeLang] || 'en-US';
    if (
      selectedVoiceRef.current &&
      selectedVoiceRef.current.lang?.toLowerCase().startsWith(activeLang)
    ) {
      utterance.voice = selectedVoiceRef.current;
    }
    utterance.rate = speechRateRef.current;
    activeUtteranceRef.current = utterance;

    utterance.onstart = () => {
      if (isStoppedRef.current) return;
      setActiveLocation({
        blockIndex,
        charIndex: chunk.baseOffset,
        length: 0
      });
      if (!isSeekingRef.current) {
        setProgress((blockStartOffsets[blockIndex] || 0) + chunk.baseOffset);
      }
    };

    utterance.onboundary = (e) => {
      if (isStoppedRef.current) return;
      if (e.name === 'word' || e.charIndex !== undefined) {
        const adjustedLocal = e.charIndex - spokenPrefix.length;
        if (adjustedLocal < 0) return;
        const actualCharIndex = chunk.baseOffset + adjustedLocal;
        const wordLen =
          e.charLength && e.charLength > 0
            ? e.charLength
            : matchWordLength(blockText.slice(actualCharIndex));

        setActiveLocation({
          blockIndex,
          charIndex: actualCharIndex,
          length: wordLen
        });
        if (!isSeekingRef.current) {
          setProgress((blockStartOffsets[blockIndex] || 0) + actualCharIndex);
        }
      }
    };

    utterance.onend = () => {
      if (!isStoppedRef.current) {
        speakChunkSequentially(blockIndex, chunkIndex + 1, chunks);
      }
    };

    utterance.onerror = () => {
      if (!isStoppedRef.current) {
        speakChunkSequentially(blockIndex, chunkIndex + 1, chunks);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const playFromPosition = (absoluteTarget) => {
    isSeekingRef.current = false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (textBlocks.length === 0) return;

    isStoppedRef.current = true;
    window.speechSynthesis.cancel();

    setTimeout(() => {
      isStoppedRef.current = false;
      setIsPlaying(true);
      setIsPaused(false);

      let targetBlock = 0;
      let localOffset = 0;

      for (let i = 0; i < textBlocks.length; i++) {
        const start = blockStartOffsets[i];
        const end = start + textBlocks[i].text.length;
        if (absoluteTarget >= start && absoluteTarget < end) {
          targetBlock = i;
          localOffset = absoluteTarget - start;
          break;
        }
      }

      const chunks = splitTextIntoChunks(textBlocks[targetBlock].text, localOffset);
      speakChunkSequentially(targetBlock, 0, chunks);
    }, 50);
  };

  const handlePlayPause = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPlaying && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      playFromPosition(0);
    }
  };

  const handleStop = () => {
    isStoppedRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setActiveLocation({ blockIndex: -1, charIndex: 0, length: 0 });
    setProgress(0);
  };

  const dynamicTextStyle = {
    fontWeight: format.bold ? 'bold' : 'normal',
    fontStyle: format.italic ? 'italic' : 'normal',
    textDecoration: format.underline ? 'underline' : 'none',
    fontSize: `${profile?.fontSize || 18}px`,
    lineHeight: profile?.lineSpacing || 1.6,
    fontFamily: 'var(--user-font-family)'
  };

  const renderHighlightedText = (text, blockIndex) => {
    if (activeLocation.blockIndex === blockIndex && activeLocation.length > 0) {
      const before = text.slice(0, activeLocation.charIndex);
      const highlight = text.slice(
        activeLocation.charIndex,
        activeLocation.charIndex + activeLocation.length
      );
      const after = text.slice(activeLocation.charIndex + activeLocation.length);
      return (
        <>
          {before}
          <mark className="tts-highlight">{highlight}</mark>
          {after}
        </>
      );
    }
    return text;
  };

  if (!content) return null;

  return (
    <div className="accessible-reader-container">
      {/* 1. Text Formatting Toolbar */}
      <div className="format-toolbar">
        <span className="toolbar-label">{t.formatLabel}</span>
        <button
          type="button"
          className={`format-btn ${format.bold ? 'active' : ''}`}
          onClick={() => setFormat((p) => ({ ...p, bold: !p.bold }))}
          aria-pressed={format.bold}
          title={t.boldLabel}
        >
          <b>B</b> {t.boldLabel}
        </button>
        <button
          type="button"
          className={`format-btn ${format.italic ? 'active' : ''}`}
          onClick={() => setFormat((p) => ({ ...p, italic: !p.italic }))}
          aria-pressed={format.italic}
          title={t.italicLabel}
        >
          <i>I</i> {t.italicLabel}
        </button>
        <button
          type="button"
          className={`format-btn ${format.underline ? 'active' : ''}`}
          onClick={() => setFormat((p) => ({ ...p, underline: !p.underline }))}
          aria-pressed={format.underline}
          title={t.underlineLabel}
        >
          <u>U</u> {t.underlineLabel}
        </button>
      </div>

      {/* 2. Audio Assistant & Skimmable Progress Bar */}
      <div className="audio-control-bar">
        <div className="audio-buttons">
          <span className="audio-label">
            {t.audioAssistant} <span className="lang-badge">{lang.toUpperCase()}</span>
          </span>

          <select
            className="voice-select"
            aria-label={t.audioAssistant}
            value={selectedVoice?.name || ''}
            onChange={(e) =>
              setSelectedVoice(
                matchingVoices.find((v) => v.name === e.target.value) || null
              )
            }
          >
            {matchingVoices.length > 0 ? (
              matchingVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))
            ) : (
              <option value="">{t.voiceDefaultLabel}</option>
            )}
          </select>

          <button
            type="button"
            onClick={handlePlayPause}
            className="audio-btn play"
          >
            {!isPlaying
              ? t.playSpeech
              : isPaused
              ? t.resumeSpeech
              : t.pauseSpeech}
          </button>
          <button type="button" onClick={handleStop} className="audio-btn stop">
            {t.stopSpeech}
          </button>
        </div>

        {voices.length > 0 && matchingVoices.length === 0 && (
          <small className="voice-warning">{t.noVoiceWarning}</small>
        )}

        <div className="progress-container">
          <label htmlFor="tts-progress-slider" className="progress-label">
            {t.progressLabel}
          </label>
          <input
            id="tts-progress-slider"
            type="range"
            className="progress-slider"
            min="0"
            max={totalChars || 100}
            value={Math.min(progress, totalChars || 100)}
            disabled={totalChars === 0}
            onMouseDown={() => {
              isSeekingRef.current = true;
            }}
            onTouchStart={() => {
              isSeekingRef.current = true;
            }}
            onChange={(e) => setProgress(Number(e.target.value))}
            onMouseUp={(e) => playFromPosition(Number(e.target.value))}
            onTouchEnd={(e) => playFromPosition(Number(e.target.value))}
          />
          <small className="progress-percent">
            {totalChars > 0 ? `${Math.round((progress / totalChars) * 100)}%` : '0%'}
          </small>
        </div>
      </div>

      {/* 3. Reader Content with Word-Level Highlighting & Visual Media */}
      <article className="reader-content" style={dynamicTextStyle}>
        {textBlocks.map((block, i) => {
          const isSpeakingBlock = activeLocation.blockIndex === i;

          if (block.type === 'title') {
            return (
              <h1
                key={`block-${i}`}
                className={`article-title ${isSpeakingBlock ? 'active-speaking-block' : ''}`}
              >
                {renderHighlightedText(block.text, i)}
              </h1>
            );
          }

          if (block.type === 'image') {
            return (
              <figure
                key={`block-${i}`}
                className={`adapted-image-container ${
                  isSpeakingBlock ? 'active-speaking-block' : ''
                }`}
              >
                <img src={block.src} alt={block.description} />
                <figcaption>
                  <strong>{t.aiImageDescriptionLabel}</strong>{' '}
                  {renderHighlightedText(block.text, i)}
                </figcaption>
              </figure>
            );
          }

          return (
            <p
              key={`block-${i}`}
              className={`adapted-paragraph ${
                isSpeakingBlock ? 'active-speaking-block' : ''
              }`}
            >
              {renderHighlightedText(block.text, i)}
            </p>
          );
        })}
      </article>
    </div>
  );
};
