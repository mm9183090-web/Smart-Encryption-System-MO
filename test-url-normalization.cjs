// Test URL normalization functions
const { normalizeUrl, isValidUrl } = require('./server-utils.cjs');

console.log('Testing URL normalization and validation...\n');

// Test cases for normalization
const testUrls = [
  '  https://example.com/  ',  // spaces
  'https://EXAMPLE.COM/path/',  // uppercase hostname
  'https://example.com//path//',  // duplicate slashes
  'https://example.com/path/\r\n\t',  // hidden characters
  'https://example.com/path?query=value&other=test',  // query params
  'http://example.com',  // http protocol
  'https://example.com/',  // trailing slash
  'invalid-url',  // invalid
  '',  // empty
  '   ',  // whitespace only
];

console.log('URL Normalization Tests:');
testUrls.forEach((url, index) => {
  const normalized = normalizeUrl(url);
  const isValid = isValidUrl(normalized);
  console.log(`${index + 1}. "${url}" -> "${normalized}" (valid: ${isValid})`);
});

console.log('\nValidation Tests:');
const validationTests = [
  'https://example.com',
  'http://example.com',
  'ftp://example.com',
  'https://',
  '',
  'not-a-url',
  'https://example.com/path',
  'https://sub.example.com/path?query=value#fragment',
];

validationTests.forEach((url, index) => {
  const isValid = isValidUrl(url);
  console.log(`${index + 1}. "${url}" -> ${isValid ? 'VALID' : 'INVALID'}`);
});