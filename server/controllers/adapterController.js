import { scrapeWebPage } from '../services/puppeteerService.js';
import {
  simplifyTitle,
  simplifyTextContent,
  generateImageDescription,
  translateAdaptedContent,
  normalizeLanguage
} from '../services/geminiService.js';

export const adaptWebPage = async (req, res) => {
  try {
    const { url, language = 'en' } = req.body;
    const targetLanguage = normalizeLanguage(language);

    if (!url) {
      return res.status(400).json({ error: 'A valid target URL is required.' });
    }

    // 1. Scrape raw page
    const scrapedData = await scrapeWebPage(url);

    if (!scrapedData.paragraphs || scrapedData.paragraphs.length === 0) {
      return res
        .status(422)
        .json({ error: 'Could not extract readable text from the provided URL.' });
    }

    // 2. Simplify & localize title and paragraphs via Gemini
    const [adaptedTitle, simplifiedParagraphs, imageObjects] = await Promise.all([
      simplifyTitle(scrapedData.title, targetLanguage),
      simplifyTextContent(scrapedData.paragraphs, targetLanguage),
      Promise.all(
        (scrapedData.images || []).map(async (src) => ({
          src,
          description: await generateImageDescription(src, targetLanguage)
        }))
      )
    ]);

    res.status(200).json({
      title: adaptedTitle,
      paragraphs: simplifiedParagraphs,
      images: imageObjects,
      language: targetLanguage
    });
  } catch (error) {
    console.error('Adapter Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process content.' });
  }
};

export const translateWebContent = async (req, res) => {
  try {
    const { title, paragraphs, images, targetLanguage = 'en' } = req.body;
    if (!Array.isArray(paragraphs) || paragraphs.length === 0) {
      return res.status(400).json({ error: 'Content paragraphs are required for translation.' });
    }

    const translated = await translateAdaptedContent(
      { title, paragraphs, images },
      targetLanguage
    );

    res.status(200).json(translated);
  } catch (error) {
    console.error('Translation Error:', error);
    res.status(500).json({ error: error.message || 'Failed to translate content.' });
  }
};
