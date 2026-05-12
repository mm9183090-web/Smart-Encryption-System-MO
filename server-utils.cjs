/**
 * Normalizes a URL for consistent scanning and hashing
 * - Trims spaces and removes hidden characters
 * - Removes duplicate trailing slashes
 * - Normalizes http/https formatting
 * - Lowercases hostname
 * - Removes unnecessary whitespace
 */
function normalizeUrl(url) {
  if (!url) return '';

  // Trim spaces and remove hidden characters (newlines, tabs, etc.)
  let normalized = url.trim().replace(/[\r\n\t]/g, '');

  // Remove unnecessary whitespace
  normalized = normalized.replace(/\s+/g, '');

  try {
    // Parse the URL to ensure it's valid and get components
    const urlObj = new URL(normalized);

    // Lowercase the hostname
    urlObj.hostname = urlObj.hostname.toLowerCase();

    // Remove duplicate trailing slashes from pathname
    urlObj.pathname = urlObj.pathname.replace(/\/+/g, '/');

    // Reconstruct the URL
    normalized = urlObj.toString();

    // Remove trailing slash if it's just the root path
    if (normalized.endsWith('/') && !urlObj.pathname.includes('/', 1)) {
      normalized = normalized.slice(0, -1);
    }

  } catch (error) {
    // If URL parsing fails, return the cleaned string as-is
    // This allows for relative URLs or malformed ones to still be processed
    return normalized;
  }

  return normalized;
}

/**
 * Validates if a URL is properly formatted and safe to scan
 */
function isValidUrl(url) {
  if (!url || url.trim().length === 0) return false;

  try {
    const urlObj = new URL(url);

    // Must have a valid protocol
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return false;
    }

    // Must have a hostname
    if (!urlObj.hostname) {
      return false;
    }

    // Hostname should not be empty or just dots
    if (!urlObj.hostname || urlObj.hostname.replace(/\./g, '').length === 0) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
}

module.exports = {
  normalizeUrl,
  isValidUrl
};