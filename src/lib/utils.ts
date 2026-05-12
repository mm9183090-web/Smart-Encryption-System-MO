import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: number | Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function truncateText(text: string, length: number) {
  if (text.length <= length) return text;
  return text.slice(0, length) + "...";
}

/**
 * Normalizes a URL for consistent scanning and hashing
 * - Trims spaces and removes hidden characters
 * - Removes duplicate trailing slashes
 * - Normalizes http/https formatting
 * - Lowercases hostname
 * - Removes unnecessary whitespace
 */
export function normalizeUrl(url: string): string {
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
export function isValidUrl(url: string): boolean {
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
