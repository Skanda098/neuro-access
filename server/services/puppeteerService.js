import fs from 'node:fs';
import puppeteer from 'puppeteer';

/**
 * Clean and normalize target URLs before navigation (strips trailing slashes on article paths).
 */
export const normalizeUrl = (rawUrl) => {
  if (!rawUrl) return '';
  let cleanedUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(cleanedUrl)) {
    cleanedUrl = `https://${cleanedUrl}`;
  }

  try {
    const parsed = new URL(cleanedUrl);
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, '');
    }
    return parsed.toString();
  } catch {
    while (cleanedUrl.length > 10 && cleanedUrl.endsWith('/')) {
      cleanedUrl = cleanedUrl.slice(0, -1);
    }
    return cleanedUrl;
  }
};

const launchHeadlessBrowser = async () => {
  const launchArgs = ['--no-sandbox', '--disable-setuid-sandbox'];

  try {
    return await puppeteer.launch({ headless: true, args: launchArgs });
  } catch {
    console.warn('⚠️ Bundled Chromium not found. Falling back to system Chrome...');
  }

  try {
    return await puppeteer.launch({
      headless: true,
      channel: 'chrome',
      args: launchArgs
    });
  } catch {
    const windowsChromePaths = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];
    const executablePath = windowsChromePaths.find((p) => fs.existsSync(p));
    if (!executablePath) {
      throw new Error('Could not find Puppeteer Chromium or system Google Chrome.');
    }
    return await puppeteer.launch({
      headless: true,
      executablePath,
      args: launchArgs
    });
  }
};

export const scrapeWebPage = async (targetUrl) => {
  const sanitizedUrl = normalizeUrl(targetUrl);
  if (!sanitizedUrl) {
    throw new Error('A valid target URL is required.');
  }

  console.log(`--- Scraping sanitized URL: ${sanitizedUrl} ---`);
  let browser;
  try {
    browser = await launchHeadlessBrowser();

    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
    await page.goto(sanitizedUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

    const extractedData = await page.evaluate(() => {
      // Remove noisy elements
      const selectorsToRemove = [
        'header', 'footer', 'nav', 'aside', 'script', 'style', 'iframe',
        '.ad', '.ads', '.advertisement', '.social-share', '#comments',
        '[role="navigation"]', '[role="banner"]'
      ];
      selectorsToRemove.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => el.remove());
      });

      const contentRoot =
        document.querySelector('article') ||
        document.querySelector('main') ||
        document.body;

      // Extract main heading
      const title =
        document.querySelector('h1')?.innerText?.trim() ||
        document.title ||
        'Extracted Article';

      // Extract readable paragraphs
      const paragraphs = Array.from((contentRoot || document).querySelectorAll('p'))
        .map((p) => p.innerText.trim())
        .filter((text) => text.length > 25);

      // Extract primary images
      const images = Array.from((contentRoot || document).querySelectorAll('img'))
        .map((img) => img.src)
        .filter(
          (src) =>
            src &&
            src.startsWith('http') &&
            !src.includes('.svg') &&
            !src.toLowerCase().includes('logo') &&
            !src.toLowerCase().includes('icon')
        )
        .slice(0, 3);

      return { title, paragraphs, images };
    });

    return extractedData;
  } catch (error) {
    throw new Error(`Puppeteer Scraping Failed: ${error.message}`);
  } finally {
    if (browser) await browser.close();
  }
};

export const scrapeArticle = scrapeWebPage;
