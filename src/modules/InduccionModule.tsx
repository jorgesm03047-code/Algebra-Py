import { useEffect, useMemo, useState } from 'react';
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
  StudyGuide,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';

function HanoiVisual({ n }: { n: number }) {
  const shown = Math.min(n, 6);
  const simMoves = useMemo(() => hanoiMoves(shown), [shown]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [shown]);

  const pegs = useMemo(() => {
    const state: Record<'A' | 'B' | 'C', number[]> = {
      A: Array.from({ length: shown }, (_, i) => shown - i),
      B: [],
      C: [],
    };
    for (let i = 0; i < Math.min(step, simMoves.length); i++) {
      const m = simMoves[i];
      const disk = state[m.from].pop();
      if (disk !== undefined) state[m.to].push(disk);
    }
    return state;
  }, [shown, simMoves, step]);

  const lastMove = step > 0 ? simMoves[step - 1] : null;
  const pegX: Record<'A' | 'B' | 'C', number> = { A: 80, B: 180, C: 280 };
  const colors = ['#176184', '#277aa1', '#4295ba', '#dc8307', '#e59d34', '#6d8a9c'];

  return (
    <div className="visual-card">
      <svg
        className="rank-graph"
        viewBox="0 0 360 192"
        role="img"
        aria-label={`Torre de Hanoi con ${shown} discos, paso ${step} de ${simMoves.length}.`}
      >
        <rect x="20" y="158" width="320" height="8" rx="3" fill="#406179" />
        {(['A', 'B', 'C'] as const).map((peg, idx) => (
          <g key={peg}>
            <rect x={pegX[peg] - 3} y="46" width="6" height="112" rx="3" fill="#8ca3b3" />
            <text
              x={pegX[peg]}
              y="180"
              textAnchor="middle"
              fontSize="12"
              fill="#1c3443"
              fontWeight="600"
            >
              {['A (origen)', 'B (auxiliar)', 'C (destino)'][idx]}
            </text>
          </g>
        ))}
        {lastMove && (
          <path
            d={`M ${pegX[lastMove.from]} 34 Q ${(pegX[lastMove.from] + pegX[lastMove.to]) / 2} 8 ${pegX[lastMove.to]} 34`}
            fill="none"
            stroke="#dc8307"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}
        {(['A', 'B', 'C'] as const).map((peg) =>
          pegs[peg].map((disk, stackIdx) => {
            const width = 26 + disk * 14;
            const y = 144 - stackIdx * 16;
            const isMoved = lastMove?.disk === disk && lastMove?.to === peg;
            return (
              <rect
                key={`${peg}-${disk}`}
                x={pegX[peg] - width / 2}
                y={y}
                width={width}
                height="13"
                rx="4"
                fill={isMoved ? '#dc8307' : colors[(shown - disk) % colors.length]}
              />
            );
          }),
        )}
      </svg>
      <div className="hanoi-controls">
        <span className="hanoi-status">
          {lastMove
            ? `Paso ${step} de ${simMoves.length} · Disco ${lastMove.disk}: ${lastMove.from} → ${lastMove.to}`
            : `Estado inicial · 0 de ${simMoves.length} movimientos${n > 6 ? ' (simulación con 6 discos)' : ''}`}
        </span>
        <div className="hanoi-buttons">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={step === 0}
            onClick={() => setStep((v) => Math.max(0, v - 1))}
          >
            ← Anterior
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={step >= simMoves.length}
            onClick={() => setStep((v) => Math.min(simMoves.length, v + 1))}
          >
            Siguiente →
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={step === 0}
            onClick={() => setStep(0)}
          >
            Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}

function PascalVisual({ rowsData, highlightRow }: { rowsData: bigint[][]; highlightRow: number }) {
  const maxShown = Math.min(rowsData.length, 8);
  const shown = rowsData.slice(0, maxShown);
  const rowGap = 32;
  const colGap = 42;
  const width = Math.max(340, maxShown * colGap + 48);
  const height = maxShown * rowGap + 44;
  const posOf = (r: number, k: number) => ({
    x: width / 2 + (k - r / 2) * colGap,
    y: 26 + r * rowGap,
  });
  const demoRow = Math.min(highlightRow, maxShown - 1);

  return (
    <svg
      className="rank-graph"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Triángulo de Pascal hasta la fila ${maxShown - 1} con la fila ${highlightRow} resaltada.`}
    >
      {demoRow >= 2 && (
        <>
          <line
            x1={posOf(demoRow - 1, 0).x}
            y1={posOf(demoRow - 1, 0).y + 11}
            x2={posOf(demoRow, 1).x - 4}
            y2={posOf(demoRow, 1).y - 12}
            stroke="#dc8307"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
          <line
            x1={posOf(demoRow - 1, 1).x}
            y1={posOf(demoRow - 1, 1).y + 11}
            x2={posOf(demoRow, 1).x + 4}
            y2={posOf(demoRow, 1).y - 12}
            stroke="#dc8307"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
        </>
      )}
      {shown.map((row, r) =>
        row.map((val, k) => {
          const { x, y } = posOf(r, k);
          const isTarget = r === highlightRow;
          const isDemoSum = demoRow >= 2 && r === demoRow && k === 1;
          return (
            <g key={`${r}-${k}`}>
              <rect
                x={x - 16}
                y={y - 11}
                width="32"
                height="22"
                rx="11"
                fill={isDemoSum ? '#fff8ed' : isTarget ? '#e0eaf0' : '#f4f7f9'}
                stroke={isDemoSum ? '#dc8307' : isTarget ? '#145779' : '#d8e2e8'}
                strokeWidth={isTarget || isDemoSum ? '1.5' : '1'}
              />
              <text
                x={x}
                y={y}
                dy=".35em"
                textAnchor="middle"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={isTarget || isDemoSum ? '700' : '500'}
                fill={isDemoSum ? '#8b5100' : isTarget ? '#145779' : '#23323d'}
              >
                {val.toString()}
              </text>
            </g>
          );
        }),
      )}
      <text x={width / 2} y={height - 10} textAnchor="middle" fontSize="10.5" fill="#526572">
        {highlightRow >= maxShown
          ? `Se muestran filas 0–${maxShown - 1}; la fila ${highlightRow} se usa en la expansión.`
          : 'Cada número interior es la suma de los dos superiores · Fila n resaltada'}
      </text>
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
              <StudyGuide
                title="Demostrar una proposición por inducción matemática"
                summary="La inducción prueba que una afirmación P(n) vale para todos los naturales como una fila infinita de fichas de dominó."
                formula="P(1) \;\land\; \bigl(P(k) \Rightarrow P(k+1)\bigr) \;\Longrightarrow\; \forall n \in \mathbb{N},\; P(n)"
                steps={[
                  'Caso base: sustituye el valor inicial (usualmente n = 1) en ambos lados y verifica que se cumpla.',
                  'Hipótesis inductiva: supone explícitamente que la fórmula es verdadera para un natural arbitrario n = k.',
                  'Paso inductivo: parte del lado izquierdo para k + 1, separa el término de la hipótesis y usa álgebra hasta llegar exactamente al lado derecho con k + 1.',
                ]}
                tip="Error común: probar solo con 2 o 3 números (eso verifica casos, no demuestra) o asumir lo que quieres probar para k + 1."
              />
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
                <StudyGuide
                  title={
                    s.sumKind === 'sumatoria'
                      ? 'Evaluar una sumatoria (Σ)'
                      : 'Evaluar una productoria (Π)'
                  }
                  summary="El índice k recorre todos los enteros desde el límite inferior hasta el superior; en cada paso se evalúa el término general y se acumula."
                  formula={
                    s.sumKind === 'sumatoria'
                      ? '\\sum_{k=a}^{b} f(k) = f(a) + f(a+1) + \\cdots + f(b)'
                      : '\\prod_{k=a}^{b} f(k) = f(a) \\cdot f(a+1) \\cdots f(b)'
                  }
                  steps={[
                    'Identifica el límite inferior a, el límite superior b y la expresión general f(k).',
                    'Sustituye k = a, a + 1, …, b para generar la lista completa de términos.',
                    s.sumKind === 'sumatoria'
                      ? 'Suma todos los términos generados (o aplica fórmulas cerradas si a = 1).'
                      : 'Multiplica todos los factores generados.',
                  ]}
                  tip="Error común: contar mal cuántos términos hay; de a hasta b siempre existen (b − a + 1) términos."
                />
                <StepAccordion steps={series.steps} />
              </>
            ))}

          {s.tab === 'binomio' &&
            (!binomial.valid ? (
              <EmptyResult />
            ) : (
              <>
                <PascalVisual rowsData={binomial.pascal} highlightRow={s.binomN} />
                <Result label="Expansión exacta" math={binomial.expansionLatex} />
                <StudyGuide
                  title="Expandir (a + b)ⁿ con Pascal y el teorema del binomio"
                  summary="Cada término del desarrollo combina un coeficiente binomial C(n, k) con potencias cuya suma de exponentes siempre es n."
                  formula="(a + b)^{n} = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^{k},\qquad \binom{n}{k} = \frac{n!}{k!(n-k)!}"
                  steps={[
                    'Construye el triángulo de Pascal hasta la fila n (cada número es la suma de los dos que tiene encima) o usa C(n, k).',
                    'Para k = 0, 1, …, n, disminuye el exponente de a desde n hasta 0 mientras aumentas el de b desde 0 hasta n.',
                    'Multiplica cada coeficiente binomial por a^(n−k)·b^k y suma los n + 1 términos.',
                  ]}
                  tip="Error común: escribir (a + b)ⁿ = aⁿ + bⁿ olvidando los términos cruzados."
                />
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
                <StudyGuide
                  title="Resolver la recurrencia de la Torre de Hanoi"
                  summary="Para mover n discos de A a C debes resolver primero el problema con n − 1 discos dos veces, más un movimiento para el disco mayor."
                  formula="H(1) = 1,\qquad H(n) = 2H(n-1) + 1 = 2^{n} - 1"
                  steps={[
                    'Mueve los n − 1 discos superiores de la varilla A a la auxiliar B (esto toma H(n − 1) pasos).',
                    'Mueve el disco más grande (disco n) directamente de A a C (1 paso).',
                    'Mueve los n − 1 discos de B a C (otros H(n − 1) pasos) y verifica por inducción que 2(2ᵏ − 1) + 1 = 2ᵏ⁺¹ − 1.',
                  ]}
                  tip="Al aumentar solo 1 disco, el número de movimientos prácticamente se duplica."
                />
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
                      title: 'Evaluación paso a paso desde n = 1',
                      detail: 'Cada término duplica al anterior y suma 1.',
                      math: Array.from({ length: Math.min(s.recurrenceN, 8) }, (_, idx) => {
                        const k = idx + 1;
                        if (k === 1) return 'H(1) = 1';
                        const prev = (1n << BigInt(k - 1)) - 1n;
                        const curr = (1n << BigInt(k)) - 1n;
                        return `H(${k}) = 2(${prev}) + 1 = ${curr}`;
                      }),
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
                <StudyGuide
                  title="Calcular términos de Fibonacci por recurrencia"
                  summary="Cada término a partir de F(2) se obtiene sumando los dos términos inmediatamente anteriores."
                  formula="F_{0} = 0,\quad F_{1} = 1,\quad F_{n} = F_{n-1} + F_{n-2}"
                  steps={[
                    'Fija los dos casos base F(0) = 0 y F(1) = 1.',
                    'Calcula iterativamente cada nuevo término sumando los dos previos.',
                    'Comprueba que el cociente F(n)/F(n−1) se acerca a la razón áurea φ = (1 + √5)/2.',
                  ]}
                  tip="En programación, calcular F(n) recursivamente sin memorización repite subproblemas y crece exponencialmente."
                />
                <StepAccordion
                  title="Términos de la sucesión paso a paso"
                  steps={[
                    {
                      title: 'Definición recursiva',
                      math: ['F_{0} = 0,\\quad F_{1} = 1,\\quad F_{n} = F_{n-1} + F_{n-2}'],
                    },
                    {
                      title: 'Construcción iterativa de cada término',
                      math: fib.slice(2, Math.min(fib.length, 12)).map((val, idx) => {
                        const k = idx + 2;
                        return `F_{${k}} = F_{${k - 1}} + F_{${k - 2}} = ${fib[k - 1]} + ${fib[k - 2]} = ${val}`;
                      }),
                    },
                    {
                      title: `Lista completa hasta F(${s.recurrenceN})`,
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
