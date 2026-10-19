export const quantities = {
  comprimento: { label: 'Comprimento', units: { m: 1, mm: .001, cm: .01, km: 1000, in: .0254, ft: .3048 } },
  area: { label: 'Área', units: { 'm²': 1, 'mm²': 1e-6, 'cm²': 1e-4, 'in²': .0254 ** 2, 'ft²': .3048 ** 2 } },
  volume: { label: 'Volume', units: { 'm³': 1, 'mm³': 1e-9, 'cm³': 1e-6, L: .001, mL: 1e-6, 'in³': .0254 ** 3 } },
  massa: { label: 'Massa', units: { kg: 1, g: .001, t: 1000, lb: .45359237 } },
  forca: { label: 'Força', units: { N: 1, kN: 1000, lbf: 4.4482216152605, kgf: 9.80665 } },
  pressao: { label: 'Pressão', units: { Pa: 1, kPa: 1000, MPa: 1e6, bar: 1e5, psi: 6894.757293168, 'N/mm²': 1e6 } },
  torque: { label: 'Torque', units: { 'N·m': 1, 'N·mm': .001, 'kN·m': 1000, 'lbf·ft': 1.3558179483314, 'kgf·m': 9.80665 } }
} as const;
export type Quantity = keyof typeof quantities;
export function convert(value: number, quantity: Quantity, from: string, to: string) {
  if (!Number.isFinite(value) || !Object.hasOwn(quantities, quantity)) throw new Error('Informe um valor finito e uma grandeza válida.');
  const units = quantities[quantity].units as Record<string, number>;
  if (!Object.hasOwn(units, from) || !Object.hasOwn(units, to)) throw new Error('Unidades incompatíveis com a grandeza.');
  const result = value * units[from] / units[to];
  if (!Number.isFinite(result)) throw new Error('Resultado fora do intervalo numérico.');
  return result;
}
export type Shape = 'chapa' | 'barra' | 'tubo-redondo' | 'tubo-retangular';
export type MassInput = { shape: Shape; length: number; width?: number; height?: number; diameter?: number; thickness?: number; density: number };
export const shapes: Record<Shape, string> = { chapa: 'Chapa retangular', barra: 'Barra redonda maciça', 'tubo-redondo': 'Tubo redondo', 'tubo-retangular': 'Tubo retangular' };
export const formulas: Record<Shape, string> = { chapa: 'V = largura × espessura × comprimento', barra: 'V = π × diâmetro² / 4 × comprimento', 'tubo-redondo': 'V = π / 4 × [D² − (D − 2e)²] × comprimento', 'tubo-retangular': 'V = [largura × altura − (largura − 2e) × (altura − 2e)] × comprimento' };
function positive(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) throw new Error('Todas as dimensões e a densidade devem ser positivas e finitas.');
  return value;
}
export function calculateMass(input: MassInput) {
  const length = positive(input.length) / 1000;
  const density = positive(input.density);
  let area: number;
  switch (input.shape) {
    case 'chapa': area = positive(input.width) * positive(input.thickness) / 1e6; break;
    case 'barra': area = Math.PI * (positive(input.diameter) / 1000) ** 2 / 4; break;
    case 'tubo-redondo': {
      const d = positive(input.diameter) / 1000, e = positive(input.thickness) / 1000;
      if (2 * e >= d) throw new Error('A espessura deve ser menor que metade do diâmetro externo.');
      area = Math.PI * e * (d - e); break;
    }
    case 'tubo-retangular': {
      const w = positive(input.width) / 1000, h = positive(input.height) / 1000, e = positive(input.thickness) / 1000;
      if (2 * e >= Math.min(w, h)) throw new Error('A espessura deve ser menor que metade de cada dimensão externa.');
      area = 2 * e * (w + h - 2 * e); break;
    }
    default: throw new Error('Perfil inválido.');
  }
  const volume = area * length, mass = volume * density;
  if (!Number.isFinite(mass) || mass <= 0) throw new Error('Resultado fora do intervalo numérico.');
  return { volume, mass, massPerMeter: area * density };
}
export function formatNumber(value: number) {
  return new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 7 }).format(value);
}
