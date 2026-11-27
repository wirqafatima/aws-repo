import crypto from 'crypto';

/**
 * Creates a clean URL slug from a title string.
 * Appends a 6-character random hex string to ensure uniqueness.
 *
 * @param {string} text
 * @returns {string}
 */
export const createSlug = (text) => {
  if (!text) return '';
  
  const base = text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '')             // Trim - from end
    .slice(0, 80);                  // Limit slug length

  const randomSuffix = crypto.randomBytes(3).toString('hex');
  return base ? `${base}-${randomSuffix}` : `article-${randomSuffix}`;
};

