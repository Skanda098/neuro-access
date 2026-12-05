import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

let aiClient = null;
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'YOUR_ACTUAL_GEMINI_API_KEY_HERE') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

// Fallback chain prioritizing Gemini 3.x Flash models and standard Flash endpoints
const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.8-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash'
];

const LANGUAGE_INSTRUCTIONS = {
  en: {
    name: 'English',
    directive: 'Write the output in clear, conversational plain English.',
    defaultImageFallback: 'An illustrative image from the article.'
  },
  hi: {
    name: 'Hindi (Devanagari)',
    directive:
      'Translate and simplify the entire output into natural, conversational Hindi written strictly in Devanagari script (हिन्दी). Avoid complex Sanskritized words; keep it easy to read aloud by a Hindi text-to-speech engine.',
    defaultImageFallback: 'लेख में शामिल एक व्याख्यात्मक चित्र।'
  },
  kn: {
    name: 'Kannada',
    directive:
      'Translate and simplify the entire output into natural, conversational Kannada written strictly in Kannada script (ಕನ್ನಡ). Use clear everyday Kannada phrasing suitable for reading aloud by a Kannada text-to-speech engine.',
    defaultImageFallback: 'ಲೇಖನದಲ್ಲಿ ಒಳಗೊಂಡಿರುವ ವಿವರಣಾತ್ಮಕ ಚಿತ್ರ.'
  }
};

export const normalizeLanguage = (lang) =>
  LANGUAGE_INSTRUCTIONS[lang] ? lang : 'en';

// Strip Markdown symbols so TTS does not read punctuation literally
export const stripMarkdown = (text) => {
  if (!text) return '';
  return text
    .replace(/^#+\s+/gm, '')
    .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
    .replace(/^[\*\-\+]\s+/gm, '')
    .replace(/^---\s*$/gm, '')
    .replace(/[`~_]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const generateContentWithFallback = async (prompt) => {
  const ai = getAIClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }

  for (const modelName of FALLBACK_MODELS) {
    try {
      console.log(`--- Calling Gemini API (${modelName}) ---`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });
      console.log(`--- Gemini successfully responded using ${modelName} ---`);
      return response.text;
    } catch (error) {
      console.warn(
        `⚠️ Endpoint ${modelName} unavailable or failed (${error.message}). Trying fallback model...`
      );
    }
  }
  throw new Error('All Gemini model endpoints failed or experienced high demand. Please try again.');
};

export const simplifyTitle = async (title, language = 'en') => {
  const langKey = normalizeLanguage(language);
  const cleanTitle = stripMarkdown(title || '');
  if (!cleanTitle || langKey === 'en') {
    return cleanTitle;
  }

  try {
    const { name, directive } = LANGUAGE_INSTRUCTIONS[langKey];
    const prompt = `Translate this article headline into ${name}. ${directive}
Return ONLY the translated headline as plain text with no quotes or markdown.

Headline:
${cleanTitle}`;
    const result = await generateContentWithFallback(prompt);
    return stripMarkdown(result) || cleanTitle;
  } catch (error) {
    console.warn('⚠️ Gemini Title Translation Fallback:', error.message);
    return cleanTitle;
  }
};

export const simplifyTextContent = async (paragraphs, language = 'en') => {
  const langKey = normalizeLanguage(language);
  const { name, directive } = LANGUAGE_INSTRUCTIONS[langKey];

  try {
    const rawText = paragraphs.join('\n\n');

    const prompt = `You are a supportive, high-clarity accessibility assistant designed for neurodivergent readers (ADHD, Dyslexia, and cognitive fatigue).

Rephrase, simplify, and restructure the following article content into natural, clear paragraphs in ${name}.
LANGUAGE INSTRUCTION:
- ${directive}

CRITICAL FORMATTING INSTRUCTIONS:
- DO NOT use any Markdown syntax.
- DO NOT use hashtags (# or ###), asterisks (* or **), bullet points (- or *), or horizontal lines (---).
- Write in plain, conversational sentences and normal paragraphs separated by blank lines.
- Preserve all primary facts and meaning while keeping sentences concise and in active voice.
- The output will be read aloud by a text-to-speech engine, so ensure it sounds smooth and natural.

Original Text:
${rawText}`;

    const textResult = await generateContentWithFallback(prompt);
    const cleanedText = stripMarkdown(textResult);
    const blocks = cleanedText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    return blocks.length > 0 ? blocks : paragraphs.map((p) => stripMarkdown(p));
  } catch (error) {
    console.error('⚠️ Gemini API Error:', error.message);
    return paragraphs.map((p) => stripMarkdown(p));
  }
};

export const generateImageDescription = async (imageUrl, language = 'en') => {
  const langKey = normalizeLanguage(language);
  const { name, directive, defaultImageFallback } = LANGUAGE_INSTRUCTIONS[langKey];

  try {
    const prompt = `Describe this image in 2 concise, plain-text sentences in ${name} for a user listening via an audio assistant.
${directive}
Do NOT use markdown symbols or formatting.
Image URL: ${imageUrl}`;

    const textResult = await generateContentWithFallback(prompt);
    return stripMarkdown(textResult.trim()) || defaultImageFallback;
  } catch (error) {
    console.error('⚠️ Gemini Vision Error:', error.message);
    return defaultImageFallback;
  }
};

export const translateAdaptedContent = async (
  { title = '', paragraphs = [], images = [] },
  targetLanguage = 'en'
) => {
  const langKey = normalizeLanguage(targetLanguage);
  const { name, directive, defaultImageFallback } = LANGUAGE_INSTRUCTIONS[langKey];

  const translatedTitle = await simplifyTitle(title, langKey);
  const translatedParagraphs = await simplifyTextContent(paragraphs, langKey);

  const translatedImages = await Promise.all(
    (images || []).map(async (img) => {
      if (!img?.description) {
        return { ...img, description: defaultImageFallback };
      }
      try {
        const prompt = `Translate this short image description into clear, natural ${name}. ${directive}
Return ONLY plain text with no markdown symbols.

Description:
${img.description}`;
        const result = await generateContentWithFallback(prompt);
        return {
          ...img,
          description: stripMarkdown(result) || img.description
        };
      } catch {
        return img;
      }
    })
  );

  return {
    title: translatedTitle,
    paragraphs: translatedParagraphs,
    images: translatedImages,
    language: langKey
  };
};
