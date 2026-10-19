import { pageMetadata } from '@/lib/seo';
import { MassCalculator } from '@/components/engineering-tools';
import { PageHeading } from '@/components/page-heading';
export default function Page() { return <div className="page"><PageHeading label="FERRAMENTAS / 02" title="Da seção à massa.">Escolha o perfil, informe as dimensões em milímetros e confira a densidade do material.</PageHeading><MassCalculator/></div>; }

export const metadata = pageMetadata("Calculadora de massa teórica", "Calcule a massa teórica de chapas, barras e tubos a partir das dimensões e da densidade do material.", "/ferramentas/massa");
