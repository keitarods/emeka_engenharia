const shared = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
];

// Mantém SSG e cache: nonce por requisição exigiria renderização dinâmica.
// unsafe-inline atende à hidratação do Next; unsafe-eval só é usado em desenvolvimento.
export function applicationCsp(development = false, storageBase?: string): string {
  let storage = '';
  try { const url = new URL(storageBase || ''); if (url.protocol === 'https:' && !url.username && !url.password) storage = ` ${url.origin}/storage/v1/object/public/`; } catch { /* Sem imagem remota em configuração inválida. */ }
  return [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "form-action 'self'", `img-src 'self' data: blob:${storage}`, "media-src 'self'", "font-src 'self'",
    "frame-src 'self'", `connect-src 'self'${development ? ' ws: wss:' : ''}`,
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
  ].join('; ');
}

export function simulatorCsp(): string {
  return [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'", "form-action 'none'",
    "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
    "frame-src 'self' about:", "connect-src 'none'", "frame-ancestors 'self'",
    'sandbox allow-scripts allow-downloads',
  ].join('; ');
}

export function securityHeaders(development = false, storageBase?: string) {
  return [
    { source: '/(.*)', headers: shared },
    { source: '/((?!repositorio/v1/).*)', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: applicationCsp(development, storageBase) },
    ] },
    { source: '/repositorio/v1/:tool.html', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    { source: '/repositorio/v1/:path*', headers: [
      { key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' },
      { key: 'Content-Security-Policy', value: simulatorCsp() },
    ] },
  ];
}
