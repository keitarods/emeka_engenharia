import Image from 'next/image';
import Link from 'next/link';
import { brand } from '@/lib/site';

export function Brand({ footer = false }: { footer?: boolean }) {
  return <Link className={footer ? 'footer-brand brand-lockup' : 'brand brand-lockup'} href="/" aria-label={`${brand.name} — início`}>
    {brand.logoWithName ? <span className="brand-wordmark-frame"><Image className="brand-wordmark" src={brand.logoWithName} alt={brand.name} width={1774} height={887} sizes="270px" priority={!footer}/></span> : <>
      {brand.logoSymbol ? <img className="brand-mark" src={brand.logoSymbol} alt=""/> : <span className="brand-symbol" aria-hidden>＋</span>}
      <span>{brand.name}<span className="brand-sub">{brand.tagline}</span></span>
    </>}
  </Link>;
}
