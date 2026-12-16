export function safeSourceUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

export function safeImageUrl(value: string, storageBase?: string): boolean {
  if (/^\/[a-zA-Z0-9_./-]+$/.test(value)) return !value.startsWith('//') && !value.includes('..');
  if (!storageBase || !safeSourceUrl(value) || !safeSourceUrl(storageBase)) return false;
  const url = new URL(value), base = new URL(storageBase);
  return url.protocol === 'https:' && url.origin === base.origin &&
    url.pathname.startsWith('/storage/v1/object/public/') && !/%(?:2f|5c|2e)/i.test(url.pathname);
}
