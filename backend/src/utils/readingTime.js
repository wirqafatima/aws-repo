/**
 * Calculate estimated reading time in minutes based on ~200 WPM
 * @param {string} content
 * @returns {number} minutes
 */
export const calculateReadingTime = (content) => {
  if (!content) return 1;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return Math.max(1, minutes);
};

