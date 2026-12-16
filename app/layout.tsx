import { siteOrigin } from '@/lib/seo';
import { Brand } from '@/components/brand';
import { brand, identity } from '@/lib/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
export const metadata: Metadata = { icons: brand.logoSymbol ? { icon: brand.logoSymbol } : undefined, metadataBase: new URL(siteOrigin() || 'http://localhost:3000'), title: { default: `${identity.name} | Engenharia aplicada`, template: `%s | ${identity.name}` }, description: 'Matheus Keitaro: engenharia mecânica, desenvolvimento de produtos e robótica agrícola. Conheça a trajetória e explore ferramentas gratuitas de engenharia.', robots: { index: Boolean(siteOrigin()), follow: true }, openGraph: { locale: 'pt_BR', type: 'website', title: `${identity.name} | Engenharia aplicada`, description: 'Do conceito à prática. Engenharia mecânica, máquinas e robótica agrícola.', images: [{ url: '/images/matheus-keitaro.png', width: 1672, height: 941, alt: 'Matheus Keitaro' }] } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><a className="skip" href="#conteudo">Pular para o conteúdo</a><header className="site-header"><Brand/><nav aria-label="Navegação principal"><Link href="/">Início</Link><Link href="/atuacao">Atuação</Link><Link href="/trajetoria">Trajetória</Link><Link href="/ferramentas">Ferramentas</Link><Link href="/repositorio">Repositório</Link><Link href="/contato" className="nav-contact">Contato <span aria-hidden>↗</span></Link></nav></header><main id="conteudo">{children}</main><footer><div><Brand footer/><p>Engenharia mecânica com Matheus Keitaro.</p></div><p>Ferramentas abertas · Sem cadastro</p><a href="#conteudo">Voltar ao topo ↑</a></footer></body></html>;
}
