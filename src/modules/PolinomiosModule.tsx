import { useMemo } from 'react';
import { analyzeRoots, type Poly } from '../core/polynomial';
import {
  derivative,
  dividePolynomials,
  lagrangeInterpolation,
  newtonRaphson,
  parseDescendingPoly,
  polyGcd,
  syntheticDivision,
} from '../core/polynomials-extra';
import { Rational } from '../core/rational';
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

function PolyGraph({
  poly,
  points = [],
  highlightX,
}: {
  poly: Poly;
  points?: [number, number][];
  highlightX?: number;
}) {
  const xs = points.map(([x]) => x);
  if (highlightX !== undefined && Number.isFinite(highlightX)) xs.push(highlightX);
  const minX = Math.min(-3, ...xs) - 1;
  const maxX = Math.max(3, ...xs) + 1;

  const samples: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const x = minX + (i / 120) * (maxX - minX);
    const y = poly.evaluateNumber(x);
    if (Number.isFinite(y)) samples.push([x, Math.max(-40, Math.min(40, y))]);
  }
  const ys = [...samples.map(([, y]) => y), ...points.map(([, y]) => y), 0];
  const minY = Math.min(...ys, -2);
  const maxY = Math.max(...ys, 2);
  const spanY = Math.max(maxY - minY, 2);

  const toX = (x: number) => 24 + ((x - minX) / (maxX - minX)) * 292;
  const toY = (y: number) => 200 - ((y - minY) / spanY) * 176;
  const d = samples
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`)
    .join(' ');

  return (
    <svg
      className="rank-graph"
      viewBox="0 0 340 220"
      role="img"
      aria-label="Gráfica del polinomio real sobre el plano cartesiano."
    >
      <line x1="20" y1={toY(0)} x2="320" y2={toY(0)} stroke="#b7c4cc" strokeWidth="1.2" />
      <line x1={toX(0)} y1="16" x2={toX(0)} y2="204" stroke="#b7c4cc" strokeWidth="1.2" />
      <path d={d} fill="none" stroke="#176184" strokeWidth="2.4" />
      {points.map(([x, y], idx) => (
        <circle key={idx} cx={toX(x)} cy={toY(y)} r="4.5" fill="#dc8307" />
      ))}
      {highlightX !== undefined && Number.isFinite(highlightX) && (
        <circle
          cx={toX(highlightX)}
          cy={toY(Math.max(-40, Math.min(40, poly.evaluateNumber(highlightX))))}
          r="5"
          fill="#1b7a52"
        />
      )}
    </svg>
  );
}

function PolyInput({
  label,
  values,
  onChange,
  minTerms = 2,
  maxTerms = 6,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  minTerms?: number;
  maxTerms?: number;
}) {
  const degree = values.length - 1;
  return (
    <fieldset className="vector-input">
      <legend>
        {label} (grado {degree})
      </legend>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <button
          type="button"
          className="text-button"
          disabled={values.length >= maxTerms}
          onClick={() => onChange(['1', ...values])}
        >
          + Subir grado
        </button>
        <button
          type="button"
          className="text-button"
          disabled={values.length <= minTerms}
          onClick={() => onChange(values.slice(1))}
        >
          − Bajar grado
        </button>
      </div>
      <div>
        {values.map((v, i) => {
          const exp = degree - i;
          const tag = exp === 0 ? 'c' : exp === 1 ? 'x' : `x^${exp}`;
          return (
            <label key={i}>
              <span>{tag}</span>
              <input
                type="text"
                value={v}
                maxLength={16}
                aria-invalid={!Rational.parse(v)}
                onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PolinomiosModule(props: ModuleProps) {
  const [s, update] = useExercise('polinomios', props);
  const polyP = useMemo(() => parseDescendingPoly(s.polyP), [s.polyP]);
  const polyD = useMemo(() => parseDescendingPoly(s.polyD), [s.polyD]);
  const ruffiniC = useMemo(() => Rational.parse(s.ruffiniC), [s.ruffiniC]);
  const evalX = useMemo(() => Rational.parse(s.evalX), [s.evalX]);
  const newtonX0 = useMemo(() => Rational.parse(s.newtonX0), [s.newtonX0]);

  const divData = useMemo(() => {
    if (!polyP) return null;
    if (s.divMode === 'sintetica') {
      if (!ruffiniC) return null;
      return { kind: 'sintetica' as const, result: syntheticDivision(polyP, ruffiniC) };
    }
    if (!polyD) return null;
    return { kind: 'larga' as const, result: dividePolynomials(polyP, polyD) };
  }, [polyP, polyD, ruffiniC, s.divMode]);

  const gcdData = useMemo(() => {
    if (!polyP || !polyD) return null;
    return polyGcd(polyP, polyD);
  }, [polyP, polyD]);

  const rootsData = useMemo(() => {
    if (!polyP || polyP.degree < 1) return null;
    return analyzeRoots(polyP);
  }, [polyP]);

  const interpData = useMemo(() => {
    if (!evalX) return null;
    const parsed: [Rational, Rational][] = [];
    for (const [xs, ys] of s.points) {
      const xr = Rational.parse(xs);
      const yr = Rational.parse(ys);
      if (!xr || !yr) return null;
      parsed.push([xr, yr]);
    }
    return lagrangeInterpolation(parsed, evalX);
  }, [s.points, evalX]);

  const newtonData = useMemo(() => {
    if (!polyP || polyP.degree < 1 || !newtonX0) return null;
    return newtonRaphson(polyP, newtonX0.toNumber(), s.newtonSteps);
  }, [polyP, newtonX0, s.newtonSteps]);

  return (
    <div>
      <ModuleHeading section="Unidad 5" title="Polinomios reales">
        Aplica el algoritmo de la división, división sintética de Ruffini, máximo común divisor por
        Euclides, raíces reales y complejas, interpolación y Newton-Raphson.
      </ModuleHeading>
      <Tabs
        value={s.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'division', label: 'División y Ruffini' },
          { id: 'euclides', label: 'MCD (Euclides)' },
          { id: 'raices', label: 'Raíces y TFA' },
          { id: 'aplicaciones', label: 'Interpolación y Newton' },
        ]}
      />
      <Workbench>
        <aside className="editor-panel">
          {s.tab === 'division' && (
            <>
              <div className="panel-heading">
                <h2>Polinomios de entrada</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      polyP: DEFAULTS.polinomios.polyP,
                      polyD: DEFAULTS.polinomios.polyD,
                      ruffiniC: DEFAULTS.polinomios.ruffiniC,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Método
                <select
                  value={s.divMode}
                  onChange={(e) => update({ divMode: e.target.value as typeof s.divMode })}
                >
                  <option value="larga">Algoritmo de la división P(x) ÷ D(x)</option>
                  <option value="sintetica">División sintética (Ruffini) entre x − c</option>
                </select>
              </label>
              <PolyInput
                label="Dividendo P(x)"
                values={s.polyP}
                onChange={(polyP) => update({ polyP })}
              />
              {s.divMode === 'larga' ? (
                <PolyInput
                  label="Divisor D(x)"
                  values={s.polyD}
                  onChange={(polyD) => update({ polyD })}
                  maxTerms={5}
                />
              ) : (
                <label className="control-label">
                  Valor c en (x − c)
                  <input
                    type="text"
                    value={s.ruffiniC}
                    maxLength={16}
                    aria-invalid={!ruffiniC}
                    onChange={(e) => update({ ruffiniC: e.target.value })}
                  />
                </label>
              )}
            </>
          )}

          {s.tab === 'euclides' && (
            <>
              <div className="panel-heading">
                <h2>Polinomios P(x) y D(x)</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      polyP: ['1', '-3', '2'],
                      polyD: ['1', '-1'],
                    })
                  }
                >
                  Ejemplo con factor común
                </button>
              </div>
              <PolyInput
                label="Polinomio P(x)"
                values={s.polyP}
                onChange={(polyP) => update({ polyP })}
              />
              <PolyInput
                label="Polinomio D(x)"
                values={s.polyD}
                onChange={(polyD) => update({ polyD })}
                maxTerms={5}
              />
              <Note>
                El algoritmo de Euclides aplica divisiones sucesivas hasta obtener residuo cero y
                normaliza el resultado a un polinomio mónico.
              </Note>
            </>
          )}

          {s.tab === 'raices' && (
            <>
              <div className="panel-heading">
                <h2>Polinomio P(x)</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => update({ polyP: DEFAULTS.polinomios.polyP })}
                >
                  Restablecer
                </button>
              </div>
              <PolyInput
                label="Polinomio P(x)"
                values={s.polyP}
                onChange={(polyP) => update({ polyP })}
              />
              <Note>
                Buscamos todas las raíces racionales con el teorema de la raíz racional y
                aproximamos el resto en ℂ para ilustrar el Teorema Fundamental del Álgebra.
              </Note>
            </>
          )}

          {s.tab === 'aplicaciones' && (
            <>
              <div className="panel-heading">
                <h2>Aplicación numérica</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      points: DEFAULTS.polinomios.points,
                      evalX: DEFAULTS.polinomios.evalX,
                      newtonX0: DEFAULTS.polinomios.newtonX0,
                      newtonSteps: DEFAULTS.polinomios.newtonSteps,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Método
                <select
                  value={s.appMode}
                  onChange={(e) => update({ appMode: e.target.value as typeof s.appMode })}
                >
                  <option value="interpolacion">Interpolación (lineal / Lagrange)</option>
                  <option value="newton">Solución numérica (Newton-Raphson)</option>
                </select>
              </label>

              {s.appMode === 'interpolacion' ? (
                <>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <button
                      type="button"
                      className="text-button"
                      disabled={s.points.length >= 4}
                      onClick={() =>
                        update({ points: [...s.points, [String(s.points.length * 2), '1']] })
                      }
                    >
                      + Añadir punto
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      disabled={s.points.length <= 2}
                      onClick={() => update({ points: s.points.slice(0, -1) })}
                    >
                      − Quitar punto
                    </button>
                  </div>
                  {s.points.map(([x, y], idx) => (
                    <fieldset key={idx} className="vector-input">
                      <legend>Punto {idx + 1}</legend>
                      <div>
                        <label>
                          <span>x</span>
                          <input
                            type="text"
                            value={x}
                            aria-invalid={!Rational.parse(x)}
                            onChange={(e) =>
                              update({
                                points: s.points.map((pt, j) =>
                                  j === idx ? [e.target.value, pt[1]] : pt,
                                ),
                              })
                            }
                          />
                        </label>
                        <label>
                          <span>y</span>
                          <input
                            type="text"
                            value={y}
                            aria-invalid={!Rational.parse(y)}
                            onChange={(e) =>
                              update({
                                points: s.points.map((pt, j) =>
                                  j === idx ? [pt[0], e.target.value] : pt,
                                ),
                              })
                            }
                          />
                        </label>
                      </div>
                    </fieldset>
                  ))}
                  <label className="control-label">
                    Evaluar P(x) en x =
                    <input
                      type="text"
                      value={s.evalX}
                      aria-invalid={!evalX}
                      onChange={(e) => update({ evalX: e.target.value })}
                    />
                  </label>
                </>
              ) : (
                <>
                  <PolyInput
                    label="Polinomio P(x)"
                    values={s.polyP}
                    onChange={(polyP) => update({ polyP })}
                  />
                  <label className="control-label">
                    Aproximación inicial x₀
                    <input
                      type="text"
                      value={s.newtonX0}
                      aria-invalid={!newtonX0}
                      onChange={(e) => update({ newtonX0: e.target.value })}
                    />
                  </label>
                  <label className="slider-control" htmlFor="newton-steps">
                    <span>
                      Iteraciones <output aria-hidden="true">{s.newtonSteps}</output>
                    </span>
                    <input
                      id="newton-steps"
                      type="range"
                      min={1}
                      max={10}
                      value={s.newtonSteps}
                      onChange={(e) => update({ newtonSteps: Number(e.target.value) })}
                    />
                  </label>
                </>
              )}
            </>
          )}
        </aside>

        <div className="results-column">
          {s.tab === 'division' &&
            (!divData ? (
              <EmptyResult />
            ) : divData.kind === 'larga' ? (
              !divData.result.valid ? (
                <Note warning>{divData.result.error}</Note>
              ) : (
                <>
                  <Result
                    label="Cociente y residuo exactos"
                    math={`Q(x) = ${divData.result.quotient.toLatex('x')},\\qquad R(x) = ${divData.result.remainder.toLatex('x')}`}
                  />
                  <StepAccordion steps={divData.result.steps} />
                </>
              )
            ) : (
              <>
                <Result
                  label="Resultado por división sintética (Ruffini)"
                  math={`Q(x) = ${divData.result.quotient.toLatex('x')},\\qquad R = P\\left(${ruffiniC?.toLatex() ?? ''}\\right) = ${divData.result.remainder.toLatex()}`}
                >
                  <p className="result-footnote">
                    {divData.result.remainder.isZero()
                      ? 'Residuo cero: c es raíz exacta de P(x).'
                      : 'Residuo distinto de cero: c no es raíz de P(x).'}
                  </p>
                </Result>
                <StepAccordion steps={divData.result.steps} />
              </>
            ))}

          {s.tab === 'euclides' &&
            (!gcdData ? (
              <EmptyResult />
            ) : !gcdData.valid ? (
              <Note warning>{gcdData.error}</Note>
            ) : (
              <>
                <Result
                  label="Máximo común divisor mónico"
                  math={`\\gcd\\left(P(x), D(x)\\right) = ${gcdData.gcd.toLatex('x')}`}
                >
                  <p className="result-footnote">
                    {gcdData.gcd.degree === 0
                      ? 'Los polinomios son primos relativos.'
                      : `Factor común de grado ${gcdData.gcd.degree}.`}
                  </p>
                </Result>
                <StepAccordion steps={gcdData.steps} />
              </>
            ))}

          {s.tab === 'raices' &&
            (!rootsData || !polyP ? (
              <EmptyResult />
            ) : (
              <>
                <PolyGraph poly={polyP} />
                <Result
                  label={`Análisis de raíces (grado ${polyP.degree})`}
                  math={`P(x) = ${polyP.toLatex('x')}`}
                >
                  <div className="result-metrics">
                    <span>
                      Raíces totales en ℂ (con multiplicidad) <strong>{polyP.degree}</strong>
                    </span>
                    <span>
                      Raíces racionales distintas <strong>{rootsData.rational.length}</strong>
                    </span>
                  </div>
                  {rootsData.rational.length > 0 && (
                    <Latex
                      math={rootsData.rational
                        .map(
                          (r) =>
                            `x = ${r.value.toLatex()}${r.multiplicity > 1 ? `\\;(\\text{mult. }${r.multiplicity})` : ''}`,
                        )
                        .join(',\\quad ')}
                      block
                    />
                  )}
                  {rootsData.remainderLatex.length > 0 && (
                    <Latex math={`x = ${rootsData.remainderLatex.join(',\\quad ')}`} block />
                  )}
                  {rootsData.remainderNumeric.length > 0 && (
                    <p className="result-footnote">
                      Raíces del factor irreducible (aproximadas):{' '}
                      {rootsData.remainderNumeric
                        .map((z) =>
                          Math.abs(z.im) < 1e-6
                            ? z.re.toFixed(4)
                            : `${z.re.toFixed(3)} ${z.im < 0 ? '−' : '+'} ${Math.abs(z.im).toFixed(3)}i`,
                        )
                        .join(' · ')}
                    </p>
                  )}
                </Result>
              </>
            ))}

          {s.tab === 'aplicaciones' &&
            (s.appMode === 'interpolacion' ? (
              !interpData ? (
                <EmptyResult />
              ) : !interpData.valid ? (
                <Note warning>{interpData.error}</Note>
              ) : (
                <>
                  <PolyGraph
                    poly={interpData.poly}
                    points={s.points.map(([x, y]) => [
                      Rational.parse(x)!.toNumber(),
                      Rational.parse(y)!.toNumber(),
                    ])}
                    highlightX={evalX?.toNumber()}
                  />
                  <Result
                    label="Polinomio interpolador exacto"
                    math={`P(x) = ${interpData.poly.toLatex('x')}`}
                  >
                    <Latex
                      math={`P\\left(${evalX?.toLatex() ?? ''}\\right) = ${interpData.evalValue.toLatex()}`}
                      block
                    />
                  </Result>
                  <StepAccordion steps={interpData.steps} />
                </>
              )
            ) : !newtonData || !polyP ? (
              <EmptyResult />
            ) : (
              <>
                <PolyGraph poly={polyP} highlightX={newtonData.finalX} />
                <Result
                  label="Aproximación por Newton-Raphson"
                  math={`x_{${newtonData.rows.length}} \\approx ${newtonData.finalX.toFixed(6)},\\qquad P(x) \\approx ${polyP.evaluateNumber(newtonData.finalX).toExponential(2)}`}
                >
                  <p className="result-footnote">
                    Derivada usada: P′(x) = {derivative(polyP).toLatex('x')} · Resultado numérico
                    aproximado.
                  </p>
                </Result>
                <StepAccordion
                  title="Iteraciones de Newton-Raphson"
                  steps={newtonData.rows.map((row) => ({
                    title: `Iteración ${row.iter + 1}`,
                    detail:
                      row.nextX === null
                        ? 'La derivada se anuló; detuvimos el proceso.'
                        : `x${row.iter} = ${row.x.toFixed(6)}, P(x) = ${row.fx.toFixed(6)}, P′(x) = ${row.dfx.toFixed(6)}`,
                    math:
                      row.nextX !== null
                        ? [`x_{${row.iter + 1}} = ${row.nextX.toFixed(6)}`]
                        : undefined,
                  }))}
                />
              </>
            ))}
        </div>
      </Workbench>
    </div>
  );
}
