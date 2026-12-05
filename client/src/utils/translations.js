export const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English', nativeLabel: 'English', bcp47: 'en-US' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', bcp47: 'kn-IN' }
];

export const LANG_BCP47 = {
  en: 'en-US',
  hi: 'hi-IN',
  kn: 'kn-IN'
};

export const TRANSLATIONS = {
  en: {
    appTitle: 'NeuroAccess',
    appSubtitle: 'Cognitive & Vision-Accessible Content Adapter',
    languageLabel: 'Language',
    urlPlaceholder: 'Paste web article URL here (e.g. https://en.wikipedia.org/wiki/Neurodiversity)',
    adaptButton: 'Adapt Content',
    adaptingButton: 'Adapting...',
    translatingNotice: 'Translating and simplifying content into English...',
    loadingMessage: 'Scraping web page and generating simple, clear content...',
    placeholderMessage:
      'Enter a web page URL above to view an accessible, simplified, and clutter-free version.',
    defaultError: 'Failed to adapt target URL.',
    settingsTitle: 'Accessibility Settings',
    contrastTheme: 'Contrast Theme',
    themes: {
      standard: 'Standard',
      dark: 'Dark',
      'high-contrast': 'High Contrast',
      sepia: 'Sepia'
    },
    fontSize: 'Font Size',
    lineSpacing: 'Line Spacing',
    fontFamily: 'Font Family',
    fonts: {
      'sans-serif': 'System Sans-Serif',
      'Arial, sans-serif': 'Arial',
      "'Courier New', monospace": 'Monospace',
      'Georgia, serif': 'Georgia'
    },
    speechRate: 'Speech Rate',
    formatLabel: 'Text Style:',
    boldLabel: 'Bold',
    italicLabel: 'Italic',
    underlineLabel: 'Underline',
    audioAssistant: 'Audio Assistant:',
    voiceDefaultLabel: 'Browser Default',
    noVoiceWarning: 'No dedicated English voice found in browser; using system default.',
    playSpeech: 'Play Speech',
    resumeSpeech: 'Resume',
    pauseSpeech: 'Pause',
    stopSpeech: 'Stop',
    progressLabel: 'Progress:',
    visualDescriptionPrefix: 'Visual Description:',
    aiImageDescriptionLabel: 'AI Image Description:'
  },
  hi: {
    appTitle: 'न्यूरोएक्सेस (NeuroAccess)',
    appSubtitle: 'संज्ञानात्मक और दृष्टि-सुलभ सामग्री अनुकूलक',
    languageLabel: 'भाषा',
    urlPlaceholder: 'वेब लेख का URL यहाँ पेस्ट करें (उदा. https://en.wikipedia.org/wiki/Neurodiversity)',
    adaptButton: 'सामग्री सरल बनाएं',
    adaptingButton: 'सरल बनाया जा रहा है...',
    translatingNotice: 'सामग्री को हिन्दी में अनुवादित और सरल बनाया जा रहा है...',
    loadingMessage: 'वेब पेज निकाला जा रहा है और सरल, स्पष्ट सामग्री तैयार की जा रही है...',
    placeholderMessage:
      'सरल, स्वच्छ और सुगम पाठ देखने के लिए ऊपर किसी वेब पेज का URL दर्ज करें।',
    defaultError: 'लक्ष्य URL को अनुकूलित करने में विफल।',
    settingsTitle: 'सुगम्यता सेटिंग्स',
    contrastTheme: 'कंट्रास्ट थीम',
    themes: {
      standard: 'मानक',
      dark: 'डार्क',
      'high-contrast': 'उच्च कंट्रास्ट',
      sepia: 'सेपिया'
    },
    fontSize: 'फ़ॉन्ट आकार',
    lineSpacing: 'पंक्ति अंतराल',
    fontFamily: 'फ़ॉन्ट शैली',
    fonts: {
      'sans-serif': 'सिस्टम सैन्स-सेरिफ़',
      'Arial, sans-serif': 'एरियल',
      "'Courier New', monospace": 'मोनोस्पेस',
      'Georgia, serif': 'जॉर्जिया'
    },
    speechRate: 'बोलने की गति',
    formatLabel: 'पाठ शैली:',
    boldLabel: 'बोल्ड',
    italicLabel: 'इटैलिक',
    underlineLabel: 'रेखांकित',
    audioAssistant: 'ऑडियो सहायक:',
    voiceDefaultLabel: 'ब्राउज़र डिफ़ॉल्ट (hi-IN)',
    noVoiceWarning:
      'इस ब्राउज़र में हिन्दी आवाज़ इंस्टॉल नहीं मिली; hi-IN डिफ़ॉल्ट का उपयोग किया जा रहा है (उत्तम परिणाम हेतु Edge/Chrome ऑनलाइन आवाज़ चुनें)।',
    playSpeech: 'ऑडियो चलाएं',
    resumeSpeech: 'फिर शुरू करें',
    pauseSpeech: 'रोकें',
    stopSpeech: 'बंद करें',
    progressLabel: 'प्रगति:',
    visualDescriptionPrefix: 'दृश्य विवरण:',
    aiImageDescriptionLabel: 'एआई चित्र विवरण:'
  },
  kn: {
    appTitle: 'ನ್ಯೂರೋಆಕ್ಸೆಸ್ (NeuroAccess)',
    appSubtitle: 'ಅರಿವು ಮತ್ತು ದೃಷ್ಟಿ-ಸುಲಭ ಪಠ್ಯ ರೂಪಾಂತರಕ',
    languageLabel: 'ಭಾಷೆ',
    urlPlaceholder: 'ವೆಬ್ ಲೇಖನದ URL ಅನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ (ಉದಾ. https://en.wikipedia.org/wiki/Neurodiversity)',
    adaptButton: 'ವಿಷಯ ಸರಳಗೊಳಿಸಿ',
    adaptingButton: 'ಸರಳಗೊಳಿಸಲಾಗುತ್ತಿದೆ...',
    translatingNotice: 'ವಿಷಯವನ್ನು ಕನ್ನಡಕ್ಕೆ ಅನುವಾದಿಸಿ ಸರಳಗೊಳಿಸಲಾಗುತ್ತಿದೆ...',
    loadingMessage: 'ವೆಬ್ ಪುಟವನ್ನು ಸಂಗ್ರಹಿಸಿ ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಪಠ್ಯವನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    placeholderMessage:
      'ಸುಲಭ, ಸ್ಪಷ್ಟ ಮತ್ತು ಅಸ್ತವ್ಯಸ್ತತೆಯಿಲ್ಲದ ಆವೃತ್ತಿಯನ್ನು ನೋಡಲು ಮೇಲೆ ವೆಬ್ ಪುಟದ URL ಅನ್ನು ನಮೂದಿಸಿ.',
    defaultError: 'ನೀಡಿದ URL ಅನ್ನು ರೂಪಾಂತರಿಸಲು ವಿಫಲವಾಗಿದೆ.',
    settingsTitle: 'ಪ್ರವೇಶಿಸುವಿಕೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    contrastTheme: 'ಕಾಂಟ್ರಾಸ್ಟ್ ಥೀಮ್',
    themes: {
      standard: 'ಸಾಮಾನ್ಯ',
      dark: 'ಡಾರ್ಕ್',
      'high-contrast': 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್',
      sepia: 'ಸೆಪಿಯಾ'
    },
    fontSize: 'ಫಾಂಟ್ ಗಾತ್ರ',
    lineSpacing: 'ಸಾಲಿನ ಅಂತರ',
    fontFamily: 'ಫಾಂಟ್ ಶೈಲಿ',
    fonts: {
      'sans-serif': 'ಸಿಸ್ಟಮ್ ಸ್ಯಾನ್ಸ್-ಸೆರಿಫ್',
      'Arial, sans-serif': 'ಏರಿಯಲ್',
      "'Courier New', monospace": 'ಮೊನೊಸ್ಪೇಸ್',
      'Georgia, serif': 'ಜಾರ್ಜಿಯಾ'
    },
    speechRate: 'ಮಾತಿನ ವೇಗ',
    formatLabel: 'ಪಠ್ಯ ಶೈಲಿ:',
    boldLabel: 'ದಪ್ಪ',
    italicLabel: 'ಓರೆ',
    underlineLabel: 'ಅಡಿ ಗೆರೆ',
    audioAssistant: 'ಆಡಿಯೋ ಸಹಾಯಕ:',
    voiceDefaultLabel: 'ಬ್ರೌಸರ್ ಡೀಫಾಲ್ಟ್ (kn-IN)',
    noVoiceWarning:
      'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಕನ್ನಡ ಧ್ವನಿ ಕಂಡುಬಂದಿಲ್ಲ; kn-IN ಸಿಸ್ಟಮ್ ಡೀಫಾಲ್ಟ್ ಬಳಸಲಾಗುತ್ತಿದೆ (ಉತ್ತಮ ಧ್ವನಿಗಾಗಿ Edge/Chrome ಆನ್‌ಲೈನ್ ಧ್ವನಿಗಳನ್ನು ಬಳಸಿ).',
    playSpeech: 'ಆಡಿಯೋ ಪ್ಲೇ ಮಾಡಿ',
    resumeSpeech: 'ಮುಂದುವರಿಸಿ',
    pauseSpeech: 'ವಿರಾಮ',
    stopSpeech: 'ನಿಲ್ಲಿಸಿ',
    progressLabel: 'ಪ್ರಗತಿ:',
    visualDescriptionPrefix: 'ದೃಶ್ಯ ವಿವರಣೆ:',
    aiImageDescriptionLabel: 'AI ಚಿತ್ರ ವಿವರಣೆ:'
  }
};

export const getTranslations = (lang = 'en') => TRANSLATIONS[lang] || TRANSLATIONS.en;
