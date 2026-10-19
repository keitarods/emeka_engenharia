'use client';
import { useId, useState } from 'react';
import { calculate, fieldsFor, findCalculator, type CalculatorSlug } from '@/lib/calculators/catalog';
import { parseInput, type Calculation } from '@/lib/calculators/engine';
import { formatNumber } from '@/lib/engineering';

export function Calculator({ slug }: { slug: CalculatorSlug }) {
  const definition = findCalculator(slug)!;
  const firstMode = definition.modes?.[0].key || 'default';
  const defaults = (mode: string) => Object.fromEntries(fieldsFor(definition, mode).map(field => [field.key, field.initial]));
  const [mode, setMode] = useState(firstMode);
  const [inputs, setInputs] = useState<Record<string, string>>(() => defaults(firstMode));
  const id = useId();
  let answer: Calculation | undefined, error = '';
  try {
    const parsed = Object.fromEntries(fieldsFor(definition, mode).map(field => [field.key, parseInput(inputs[field.key] || '')]));
    answer = calculate(slug, mode, parsed);
  } catch (e) { error = e instanceof Error ? e.message : 'Revise as entradas.'; }
  return (
    <div className="tool-grid calculation-grid">
      <section className="panel" aria-label="Entradas do cálculo">
        <p className="eyebrow">DADOS DE ENTRADA</p>
        <p className="fine">Valores iniciais são exemplos. Aceita vírgula ou ponto decimal, sem separador de milhar.</p>
        {definition.modes && <label htmlFor={`${id}-mode`}>O que você conhece ou deseja calcular<select id={`${id}-mode`} value={mode} onChange={event => { setMode(event.target.value); setInputs(defaults(event.target.value)); }}>{definition.modes.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>}
        {fieldsFor(definition, mode).map(field => <div key={field.key}>
          <label htmlFor={`${id}-${field.key}`}>{field.label} ({field.unit})
            <input id={`${id}-${field.key}`} type="text" inputMode="decimal" autoComplete="off" value={inputs[field.key] || ''} aria-describedby={field.hint ? `${id}-${field.key}-hint` : undefined} onChange={event => setInputs({ ...inputs, [field.key]: event.target.value })}/>
          </label>
          {field.hint && <p className="field-hint fine" id={`${id}-${field.key}-hint`}>{field.hint}</p>}
        </div>)}
        <button type="button" className="secondary" onClick={() => setInputs(defaults(mode))}>Restaurar exemplo</button>
      </section>
      <section className="result calculation-result" aria-label="Resultados do cálculo" aria-live="polite" aria-atomic="true">
        <span className="eyebrow">RESULTADO</span>
        {error ? <p role="alert">{error}</p> : answer && <>
          <p className="result-label">{answer.values[0].label}</p>
          <output>{formatNumber(answer.values[0].value)} <small>{answer.values[0].unit}</small></output>
          <dl className="result-list">{answer.values.slice(1).map(item => <div key={item.label}><dt>{item.label}</dt><dd>{formatNumber(item.value)} <span>{item.unit}</span></dd></div>)}</dl>
          {answer.notes.map(note => <p className="calculation-note" key={note}>{note}</p>)}
          <p className="fine">Exibição com até 7 algarismos significativos. Os cálculos intermediários usam a precisão completa.</p>
        </>}
      </section>
    </div>
  );
}
