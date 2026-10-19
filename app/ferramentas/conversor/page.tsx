import { pageMetadata } from '@/lib/seo';
import { Converter } from '@/components/engineering-tools';
import { PageHeading } from '@/components/page-heading';
export default function Page() { return <div className="page"><PageHeading label="FERRAMENTAS / 01" title="Conversor de unidades.">Escolha a grandeza, informe o valor e selecione as unidades de origem e destino.</PageHeading><Converter/></div>; }

export const metadata = pageMetadata("Conversor de unidades de engenharia", "Converta comprimento, área, volume, massa, força, pressão e torque com fatores de conversão explícitos.", "/ferramentas/conversor");
