import { useMemo } from 'react';
import {
  buildInductionProof,
  evaluateSeries,
  expandBinomial,
  fibonacciSequence,
  hanoiMoves,
} from '../core/induction';
import { DEFAULTS, useExercise, type ModuleProps } from '../core/exercise';
import { StepAccordion } from '../components/math/StepAccordion';
import { Latex } from '../components/math/Latex';
import {
  EmptyResult,
  ModuleHeading,
  Note,
  Result,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';

function HanoiVisual({ n }: { n: number }) {
  const shown = Math.min(n, 6);
  const colors = ['#176184', '#277aa1', '#4295ba', '#dc8307', '#e59d34', '#6d8a9c'];
  return (
    <svg
      className="rank-graph"
      viewBox="0 0 360 180"
      role="img"
      aria-label={`Torre de Hanoi con ${shown} discos en la varilla A.`}
    >
      <rect x="20" y="150" width="320" height="8" rx="3" fill="#406179" />
      {[80, 180, 280].map((x, idx) => (
        <g key={x}>
          <rect x={x - 3} y="38" width="6" height="112" rx="3" fill="#8ca3b3" />
          <text x={x} y="172" textAnchor="middle" fontSize="13" fill="#1c3443" fontWeight="600">
            {['A (origen)', 'B (auxiliar)', 'C (destino)'][idx]}
          </text>
        </g>
      ))}
      {Array.from({ length: shown }, (_, i) => {
        const disk = shown - i;
        const width = 26 + disk * 14;
        const y = 136 - i * 16;
        return (
          <rect
            key={disk}
            x={80 - width / 2}
            y={y}
            width={width}
            height="13"
            rx="4"
            fill={colors[i % colors.length]}
          />
        );
      })}
    </svg>
  );
}

export function InduccionModule(props: ModuleProps) {
  const [s, update] = useExercise('induccion', props);

  const proof = useMemo(() => buildInductionProof(s.template, s.checkN), [s.template, s.checkN]);
  const series = useMemo(
    () => evaluateSeries(s.sumKind, s.sumFormula, s.sumStart, s.sumEnd),
    [s.sumKind, s.sumFormula, s.sumStart, s.sumEnd],
  );
  const binomial = useMemo(
    () => expandBinomial(s.binomA, s.binomB, s.binomN),
    [s.binomA, s.binomB, s.binomN],
  );
  const hanoiTotal = useMemo(() => (1n << BigInt(s.recurrenceN)) - 1n, [s.recurrenceN]);
  const moves = useMemo(() => hanoiMoves(s.recurrenceN), [s.recurrenceN]);
  const fib = useMemo(() => fibonacciSequence(s.recurrenceN), [s.recurrenceN]);

  return (
    <div>
      <ModuleHeading section="Unidad 3" title="Principio de inducción matemática">
        Comprende la estructura de una demostración inductiva, evalúa sumatorias y productorias
        exactas, explora el triángulo de Pascal y analiza relaciones de recurrencia.
      </ModuleHeading>
      <Tabs
        value={s.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'induccion', label: 'Inducción matemática' },
          { id: 'sumatorias', label: 'Sumatorias y productos' },
          { id: 'binomio', label: 'Pascal y binomio' },
          { id: 'recurrencias', label: 'Hanoi y Fibonacci' },
        ]}
      />
      <Workbench>
        <aside className="editor-panel">
          {s.tab === 'induccion' && (
            <>
              <div className="panel-heading">
                <h2>Proposición a demostrar</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      template: DEFAULTS.induccion.template,
                      checkN: DEFAULTS.induccion.checkN,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Teorema clásico
                <select
                  value={s.template}
                  onChange={(e) => update({ template: e.target.value as typeof s.template })}
                >
                  <option value="suma-n">Suma de los primeros n naturales</option>
                  <option value="suma-cuadrados">Suma de cuadrados 1² + … + n²</option>
                  <option value="suma-impares">Suma de los primeros n impares</option>
                  <option value="potencias-dos">Suma geométrica de potencias de 2</option>
                  <option value="divisible-3">Divisibilidad: 3 divide a n³ − n</option>
                </select>
              </label>
              <label className="slider-control" htmlFor="induction-n">
                <span>
                  Comprobar con n = <output aria-hidden="true">{s.checkN}</output>
                </span>
                <input
                  id="induction-n"
                  type="range"
                  min={1}
                  max={30}
                  value={s.checkN}
                  onChange={(e) => update({ checkN: Number(e.target.value) })}
                />
              </label>
              <Note>
                Verificar casos particulares ayuda a ganar intuición, pero solo el paso inductivo
                garantiza la validez para todos los naturales.
              </Note>
            </>
          )}

          {s.tab === 'sumatorias' && (
            <>
              <div className="panel-heading">
                <h2>Notación sigma y pi</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      sumKind: DEFAULTS.induccion.sumKind,
                      sumFormula: DEFAULTS.induccion.sumFormula,
                      sumStart: DEFAULTS.induccion.sumStart,
                      sumEnd: DEFAULTS.induccion.sumEnd,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Tipo de operación
                <select
                  value={s.sumKind}
                  onChange={(e) => update({ sumKind: e.target.value as typeof s.sumKind })}
                >
                  <option value="sumatoria">Sumatoria (Σ)</option>
                  <option value="productoria">Productoria (Π)</option>
                </select>
              </label>
              <label className="control-label">
                Término general
                <select
                  value={s.sumFormula}
                  onChange={(e) => update({ sumFormula: e.target.value as typeof s.sumFormula })}
                >
                  <option value="k">k</option>
                  <option value="k2">k²</option>
                  <option value="k3">k³</option>
                  <option value="2k-1">2k − 1 (impares)</option>
                  <option value="2k">2k (pares)</option>
                </select>
              </label>
              <label className="slider-control" htmlFor="sum-start">
                <span>
                  Límite inferior <output aria-hidden="true">{s.sumStart}</output>
                </span>
                <input
                  id="sum-start"
                  type="range"
                  min={1}
                  max={15}
                  value={s.sumStart}
                  onChange={(e) => update({ sumStart: Number(e.target.value) })}
                />
              </label>
              <label className="slider-control" htmlFor="sum-end">
                <span>
                  Límite superior <output aria-hidden="true">{s.sumEnd}</output>
                </span>
                <input
                  id="sum-end"
                  type="range"
                  min={1}
                  max={20}
                  value={s.sumEnd}
                  onChange={(e) => update({ sumEnd: Number(e.target.value) })}
                />
              </label>
              <Note>
                Los resultados se calculan con enteros exactos de precisión arbitraria (BigInt).
              </Note>
            </>
          )}

          {s.tab === 'binomio' && (
            <>
              <div className="panel-heading">
                <h2>Teorema del binomio</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      binomA: DEFAULTS.induccion.binomA,
                      binomB: DEFAULTS.induccion.binomB,
                      binomN: DEFAULTS.induccion.binomN,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Primer término (a)
                <input
                  type="text"
                  value={s.binomA}
                  maxLength={16}
                  aria-invalid={!s.binomA.trim()}
                  onChange={(e) => update({ binomA: e.target.value })}
                />
              </label>
              <label className="control-label">
                Segundo término (b)
                <input
                  type="text"
                  value={s.binomB}
                  maxLength={16}
                  aria-invalid={!s.binomB.trim()}
                  onChange={(e) => update({ binomB: e.target.value })}
                />
              </label>
              <label className="slider-control" htmlFor="binom-n">
                <span>
                  Exponente n = <output aria-hidden="true">{s.binomN}</output>
                </span>
                <input
                  id="binom-n"
                  type="range"
                  min={0}
                  max={10}
                  value={s.binomN}
                  onChange={(e) => update({ binomN: Number(e.target.value) })}
                />
              </label>
              <Note>
                La fila n del triángulo de Pascal entrega directamente los coeficientes binomiales
                C(n, k).
              </Note>
            </>
          )}

          {s.tab === 'recurrencias' && (
            <>
              <div className="panel-heading">
                <h2>Relaciones de recurrencia</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      recurrence: DEFAULTS.induccion.recurrence,
                      recurrenceN: DEFAULTS.induccion.recurrenceN,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Problema clásico
                <select
                  value={s.recurrence}
                  onChange={(e) => update({ recurrence: e.target.value as typeof s.recurrence })}
                >
                  <option value="hanoi">Torre de Hanoi</option>
                  <option value="fibonacci">Sucesión de Fibonacci</option>
                </select>
              </label>
              <label className="slider-control" htmlFor="recurrence-n">
                <span>
                  Tamaño n = <output aria-hidden="true">{s.recurrenceN}</output>
                </span>
                <input
                  id="recurrence-n"
                  type="range"
                  min={1}
                  max={20}
                  value={s.recurrenceN}
                  onChange={(e) => update({ recurrenceN: Number(e.target.value) })}
                />
              </label>
              <Note>
                La inducción matemática es el fundamento formal de la recursión y del análisis de
                complejidad en computación.
              </Note>
            </>
          )}
        </aside>

        <div className="results-column">
          {s.tab === 'induccion' && (
            <>
              <Result label={proof.title} math={proof.statementLatex}>
                <Latex math={proof.checkLatex} block />
              </Result>
              <StepAccordion title="Demostración por inducción" steps={proof.steps} />
            </>
          )}

          {s.tab === 'sumatorias' &&
            (!series.valid ? (
              <Note warning>{series.error}</Note>
            ) : (
              <>
                <Result label="Resultado exacto" math={series.notationLatex}>
                  <p className="result-footnote">{series.terms.length} términos evaluados</p>
                </Result>
                <StepAccordion steps={series.steps} />
              </>
            ))}

          {s.tab === 'binomio' &&
            (!binomial.valid ? (
              <EmptyResult />
            ) : (
              <>
                <Result label="Expansión exacta" math={binomial.expansionLatex}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.88rem',
                    }}
                    aria-label="Triángulo de Pascal"
                  >
                    {binomial.pascal.map((row, r) => (
                      <div
                        key={r}
                        style={{
                          display: 'flex',
                          gap: '10px',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: r === s.binomN ? '#dbeaf2' : 'transparent',
                          fontWeight: r === s.binomN ? 600 : 400,
                        }}
                      >
                        {row.map((val, k) => (
                          <span key={k}>{val.toString()}</span>
                        ))}
                      </div>
                    ))}
                  </div>
                </Result>
                <StepAccordion steps={binomial.steps} />
              </>
            ))}

          {s.tab === 'recurrencias' &&
            (s.recurrence === 'hanoi' ? (
              <>
                <HanoiVisual n={s.recurrenceN} />
                <Result
                  label="Número mínimo de movimientos"
                  math={`H(${s.recurrenceN}) = 2^{${s.recurrenceN}} - 1 = ${hanoiTotal}`}
                >
                  <p className="result-footnote">
                    Recurrencia H(n) = 2H(n − 1) + 1 con H(1) = 1 · Complejidad O(2ⁿ)
                  </p>
                </Result>
                <StepAccordion
                  title="Demostración y secuencia de movimientos"
                  steps={[
                    {
                      title: 'Relación de recurrencia y fórmula cerrada',
                      detail:
                        'Mover n discos requiere mover n − 1 a la varilla auxiliar, mover el disco mayor al destino y repetir con los n − 1 discos.',
                      math: [
                        'H(1) = 1,\\qquad H(n) = 2H(n-1) + 1',
                        'H(k+1) = 2(2^{k} - 1) + 1 = 2^{k+1} - 1',
                      ],
                    },
                    {
                      title:
                        s.recurrenceN <= 6
                          ? `Secuencia completa para n = ${s.recurrenceN} (${moves.length} pasos)`
                          : 'Primeros movimientos (mostramos la traza completa hasta n = 6)',
                      detail: moves
                        .slice(0, 15)
                        .map((m, i) => `${i + 1}. Disco ${m.disk}: ${m.from} → ${m.to}`)
                        .join(' · '),
                      tone: 'result',
                    },
                  ]}
                />
              </>
            ) : (
              <>
                <Result
                  label={`Término F(${s.recurrenceN}) de Fibonacci`}
                  math={`F_{${s.recurrenceN}} = ${fib[s.recurrenceN]}`}
                >
                  <p className="result-footnote">
                    {s.recurrenceN >= 2
                      ? `Razón aproximada F(${s.recurrenceN}) / F(${s.recurrenceN - 1}) ≈ ${(
                          Number(fib[s.recurrenceN]) / Number(fib[s.recurrenceN - 1])
                        ).toFixed(6)} (converge a φ ≈ 1.618034)`
                      : 'Casos base F(0) = 0 y F(1) = 1'}
                  </p>
                </Result>
                <StepAccordion
                  title="Términos de la sucesión"
                  steps={[
                    {
                      title: 'Definición recursiva',
                      math: ['F_{0} = 0,\\quad F_{1} = 1,\\quad F_{n} = F_{n-1} + F_{n-2}'],
                    },
                    {
                      title: `Términos desde F(0) hasta F(${s.recurrenceN})`,
                      detail: fib.map((v, i) => `F(${i}) = ${v}`).join(', '),
                      tone: 'result',
                    },
                  ]}
                />
              </>
            ))}
        </div>
      </Workbench>
    </div>
  );
}
