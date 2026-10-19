import type { Metadata } from 'next';
import { brand, identity } from './site';

export function siteOrigin(value = process.env.SITE_URL): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    if (url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '[::1]' || /^127\./.test(url.hostname) || url.hostname.endsWith('.local')) return null;
    return url.origin;
  } catch { return null; }
}
export function pageMetadata(title: string, description: string, path: string, image = '/images/matheus-keitaro.png', type: 'website' | 'article' = 'website'): Metadata {
  const origin = siteOrigin();
  const url = origin ? new URL(path, origin).href : undefined;
  const fullTitle = `${title} | ${identity.name}`;
  return {
    title: { absolute: fullTitle }, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title: fullTitle, description, url, siteName: brand.name, locale: 'pt_BR', type, images: [{ url: image, alt: title }] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image] },
  };
}
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
