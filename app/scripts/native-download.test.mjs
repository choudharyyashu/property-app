import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const apiFilePath = path.resolve(process.cwd(), 'src/config/api.ts');
const apiSource = fs.readFileSync(apiFilePath, 'utf8');

test('downloadBackendFile removes unauthenticated WebBrowser fallback on native', () => {
  assert.equal(apiSource.includes('WebBrowser.openBrowserAsync'), false);
  assert.equal(apiSource.includes("import('expo-file-system')"), true);
  assert.equal(apiSource.includes("import('expo-sharing')"), true);
});

test('downloadBackendFile uses Authorization Bearer header and never puts token in URL', () => {
  assert.equal(apiSource.includes('headers: { Authorization: `Bearer ${token}` }'), true);
  assert.equal(apiSource.includes('token='), false);
  assert.equal(apiSource.includes('access_token='), false);
});

test('downloadBackendFile saves to Paths.cache, cleans up on error, and handles 401/403/404', () => {
  assert.equal(apiSource.includes('new File(Paths.cache, safeFilename)'), true);
  assert.equal(apiSource.includes('File.downloadFileAsync(targetUrl, targetFile'), true);
  assert.equal(apiSource.includes('targetFile.delete()'), true);
  assert.equal(apiSource.includes("msg.includes('401')"), true);
  assert.equal(apiSource.includes("msg.includes('403')"), true);
  assert.equal(apiSource.includes("msg.includes('404')"), true);
});

test('downloadBackendFile infers MIME types and iOS UTIs for PDF and image files', () => {
  assert.equal(apiSource.includes("mimeType: 'application/pdf', UTI: 'com.adobe.pdf'"), true);
  assert.equal(apiSource.includes("mimeType: 'image/png', UTI: 'public.png'"), true);
  assert.equal(apiSource.includes("mimeType: 'image/jpeg', UTI: 'public.jpeg'"), true);
  assert.equal(apiSource.includes("mimeType: 'image/webp', UTI: 'public.image'"), true);
});
