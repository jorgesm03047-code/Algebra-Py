import { useId, useMemo } from 'react';
import { analyzeRoots, type Poly } from '../core/polynomial';
import {
  buildRootSteps,
  derivative,
  dividePolynomials,
  lagrangeInterpolation,
  newtonRaphson,
  parseDescendingPoly,
  polyGcd,
  syntheticDivision,
  type RuffiniResult,
} from '../core/polynomials-extra';
import { Rational } from '../core/rational';
import { DEFAULTS, useExercise, type ModuleProps } from '../core/exercise';
import { StepAccordion } from '../components/math/StepAccordion';
import { Latex } from '../components/math/Latex';
import { buildPolyCommands, GeoGebraOnDemand } from '../components/visuals/GeoGebraCanvas';
import {
  EmptyResult,
  ModuleHeading,
  Note,
  Result,
  StudyGuide,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';

function RuffiniTable({ result, c }: { result: RuffiniResult; c: Rational }) {
  const id = useId();
  const downId = `${id}-down`;
  const mulId = `${id}-mul`;
  const cols = result.topRow.length;
  const colW = 72;
  const leftW = 86;
  const width = Math.max(360, leftW + cols * colW + 34);
  const xOf = (idx: number) => leftW + idx * colW + colW / 2;
  const yHeader = 26;
  const yTop = 58;
  const yMul = 112;
  const yLine = 136;
  const yBot = 166;
  const deg = cols - 1;

  return (
    <svg
      className="rank-graph"
      viewBox={`0 0 ${width} 242`}
      role="img"
      aria-label={`Cuadro de división sintética de Ruffini para c = ${c.toString()}.`}
    >
      <defs>
        <marker
          id={downId}
          viewBox="0 0 10 10"
          refX="7.5"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#145779" />
        </marker>
        <marker
          id={mulId}
          viewBox="0 0 10 10"
          refX="7.5"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc8307" />
        </marker>
      </defs>

      {/* Estructura clásica del cuadrito de Ruffini */}
      <line x1={leftW - 6} y1="36" x2={leftW - 6} y2={yLine} stroke="#1c3443" strokeWidth="2.2" />
      <line x1="20" y1={yLine} x2={width - 18} y2={yLine} stroke="#1c3443" strokeWidth="2.2" />

      {/* Valor c a la izquierda */}
      <rect
        x="18"
        y={yMul - 18}
        width={leftW - 34}
        height="32"
        rx="8"
        fill="#fff8ed"
        stroke="#dc8307"
        strokeWidth="1.5"
      />
      <text
        x={18 + (leftW - 34) / 2}
        y={yMul - 2}
        dy=".35em"
        textAnchor="middle"
        fontSize="13"
        fontFamily="IBM Plex Mono, monospace"
        fontWeight="700"
        fill="#8b5100"
      >
        {c.toString()}
      </text>
      <text
        x={18 + (leftW - 34) / 2}
        y={yTop - 2}
        dy=".35em"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#526572"
      >
        c =
      </text>

      {/* Flecha azul vertical para bajar el primer coeficiente */}
      <line
        x1={xOf(0)}
        y1={yTop + 16}
        x2={xOf(0)}
        y2={yBot - 22}
        stroke="#145779"
        strokeWidth="2"
        strokeDasharray="4 3"
        markerEnd={`url(#${downId})`}
      />

      {/* Flechas diagonales naranjas (× c) de cada resultado hacia la siguiente columna */}
      {result.bottomRow.slice(0, -1).map((_, idx) => (
        <g key={`arrow-${idx}`}>
          <line
            x1={xOf(idx) + 14}
            y1={yBot - 14}
            x2={xOf(idx + 1) - 18}
            y2={yMul + 8}
            stroke="#dc8307"
            strokeWidth="1.8"
            strokeDasharray="4 3"
            markerEnd={`url(#${mulId})`}
          />
        </g>
      ))}

      {/* Encabezados de potencias y valores de las 3 filas */}
      {result.topRow.map((val, idx) => {
        const exp = deg - idx;
        const label = exp === 0 ? 'c' : exp === 1 ? 'x' : `x^${exp}`;
        const isLast = idx === cols - 1;
        const mul = result.mulRow[idx];
        const bot = result.bottomRow[idx];
        return (
          <g key={`col-${idx}`}>
            <text
              x={xOf(idx)}
              y={yHeader}
              textAnchor="middle"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              fill="#526572"
            >
              {label}
            </text>
            <text
              x={xOf(idx)}
              y={yTop}
              dy=".35em"
              textAnchor="middle"
              fontSize="14"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#1c3443"
            >
              {val.toString()}
            </text>
            {mul !== null && (
              <>
                <text
                  x={xOf(idx) - 22}
                  y={(yTop + yMul) / 2}
                  dy=".35em"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#52768c"
                >
                  +
                </text>
                <text
                  x={xOf(idx)}
                  y={yMul}
                  dy=".35em"
                  textAnchor="middle"
                  fontSize="13"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                  fill="#8b5100"
                >
                  {mul.toString()}
                </text>
              </>
            )}
            {isLast ? (
              <rect
                x={xOf(idx) - 24}
                y={yBot - 16}
                width="48"
                height="32"
                rx="8"
                fill="#fff8ed"
                stroke="#dc8307"
                strokeWidth="1.8"
              />
            ) : (
              <rect
                x={xOf(idx) - 22}
                y={yBot - 15}
                width="44"
                height="30"
                rx="7"
                fill="#f4f7f9"
                stroke="#d6e0e8"
                strokeWidth="1.2"
              />
            )}
            <text
              x={xOf(idx)}
              y={yBot}
              dy=".35em"
              textAnchor="middle"
              fontSize="14"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              fill={isLast ? '#8b5100' : '#145779'}
            >
              {bot.toString()}
            </text>
          </g>
        );
      })}

      {/* Leyenda inferior en dos filas para evitar colisiones en cualquier grado */}
      <text x={width / 2} y="208" textAnchor="middle" fontSize="11" fontWeight="600" fill="#145779">
        ↓ Baja el primero · Cociente Q(x)
      </text>
      <text x={width / 2} y="226" textAnchor="middle" fontSize="11" fontWeight="600" fill="#8b5100">
        ↗ Multiplica por c · Residuo R
      </text>
    </svg>
  );
}

function PolyGraph({
  poly,
  points = [],
  highlightX,
  tangents = [],
}: {
  poly: Poly;
  points?: [number, number][];
  highlightX?: number;
  tangents?: { x: number; fx: number; nextX: number; iter: number }[];
}) {
  const xs = [...points.map(([x]) => x), ...tangents.flatMap((t) => [t.x, t.nextX])];
  if (highlightX !== undefined && Number.isFinite(highlightX)) xs.push(highlightX);
  const minX = Math.min(-3, ...xs) - 1;
  const maxX = Math.max(3, ...xs) + 1;

  const samples: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const x = minX + (i / 120) * (maxX - minX);
    const y = poly.evaluateNumber(x);
    if (Number.isFinite(y)) samples.push([x, Math.max(-40, Math.min(40, y))]);
  }
  const ys = [
    ...samples.map(([, y]) => y),
    ...points.map(([, y]) => y),
    ...tangents.map((t) => Math.max(-40, Math.min(40, t.fx))),
    0,
  ];
  const minY = Math.min(...ys, -2);
  const maxY = Math.max(...ys, 2);
  const spanY = Math.max(maxY - minY, 2);

  const toX = (x: number) => 24 + ((x - minX) / (maxX - minX)) * 292;
  const toY = (y: number) => 196 - ((y - minY) / spanY) * 172;
  const d = samples
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`)
    .join(' ');
  const hasTangents = tangents.length > 0;

  return (
    <svg
      className="rank-graph"
      viewBox={`0 0 340 ${hasTangents ? 238 : 220}`}
      role="img"
      aria-label="Gráfica del polinomio real sobre el plano cartesiano."
    >
      <line x1="20" y1={toY(0)} x2="320" y2={toY(0)} stroke="#b7c4cc" strokeWidth="1.2" />
      <line x1={toX(0)} y1="16" x2={toX(0)} y2="200" stroke="#b7c4cc" strokeWidth="1.2" />
      <path d={d} fill="none" stroke="#176184" strokeWidth="2.4" />
      {tangents.map((t) => {
        const clampedFx = Math.max(-40, Math.min(40, t.fx));
        return (
          <g key={`tan-${t.iter}`}>
            <line
              x1={toX(t.x)}
              y1={toY(0)}
              x2={toX(t.x)}
              y2={toY(clampedFx)}
              stroke="#9ab4c4"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <line
              x1={toX(t.x)}
              y1={toY(clampedFx)}
              x2={toX(t.nextX)}
              y2={toY(0)}
              stroke="#dc8307"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
            <circle cx={toX(t.x)} cy={toY(clampedFx)} r="3.5" fill="#dc8307" />
            <text
              x={toX(t.x)}
              y={Math.min(208, toY(0) + 13)}
              textAnchor="middle"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#8b5100"
            >
              x{t.iter}
            </text>
          </g>
        );
      })}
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
      {hasTangents && (
        <text x="170" y="228" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#526572">
          — P(x) · -- Tangentes de Newton · ● Raíz aproximada
        </text>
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
                  <StudyGuide
                    title="Dividir polinomios con el algoritmo de la división"
                    summary="Repetimos eliminar el término de mayor grado del dividendo hasta que el residuo tenga grado estrictamente menor que el divisor."
                    formula="P(x) = Q(x)\,D(x) + R(x),\qquad \deg(R) < \deg(D)"
                    steps={[
                      'Ordena P(x) y D(x) en potencias descendentes de x.',
                      'Divide el término líder del resto actual entre el término líder de D(x) para obtener el siguiente término del cociente.',
                      'Multiplica ese término por todo D(x) y réstalo del resto actual.',
                      'Detente cuando el grado del resto sea menor que el grado de D(x) o el resto sea 0.',
                    ]}
                    tip="Error común: cambiar el signo solo al primer término cuando restas el producto al dividendo."
                  />
                  <StepAccordion steps={divData.result.steps} />
                </>
              )
            ) : (
              <>
                {ruffiniC && <RuffiniTable result={divData.result} c={ruffiniC} />}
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
                <StudyGuide
                  title="Aplicar división sintética (regla de Ruffini)"
                  summary="Cuando divides entre (x − c), Ruffini reduce la división larga a una tabla rápida de multiplicaciones y sumas."
                  formula="P(x) = (x - c)\,Q(x) + P(c)"
                  steps={[
                    'Escribe los coeficientes de P(x) en orden descendente, colocando 0 en cualquier potencia faltante.',
                    'Baja el primer coeficiente sin cambios.',
                    'Multiplica el número de abajo por c, colócalo en la siguiente columna y súmalo con el coeficiente superior.',
                    'Repite hasta la última columna: el último número es el residuo P(c) y los anteriores son los coeficientes de Q(x).',
                  ]}
                  tip="Error común: olvidar poner un 0 cuando falta un término (por ejemplo, en x³ − 4 falta 0x² y 0x)."
                />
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
                <StudyGuide
                  title="Calcular el MCD de polinomios con el algoritmo de Euclides"
                  summary="El máximo común divisor de dos polinomios coincide con el MCD del divisor y el residuo de su división."
                  formula="\gcd(A, B) = \gcd(B, R)\quad \text{donde } A = QB + R"
                  steps={[
                    'Divide el primer polinomio entre el segundo para obtener el residuo R₁.',
                    'Reemplaza el par (A, B) por (B, R₁) y repite las divisiones hasta llegar a residuo 0.',
                    'Toma el último residuo distinto de cero y divídelo entre su coeficiente principal para dejarlo mónico.',
                  ]}
                  tip="Si el último residuo no nulo es una constante, el MCD mónico es 1 (polinomios primos relativos)."
                />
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
                <StudyGuide
                  title="Encontrar las raíces de un polinomio real"
                  summary="Combinamos el teorema de la raíz racional con división sintética para reducir el grado hasta resolver todos los factores."
                  formula="\text{Posibles raíces racionales: } \pm\frac{p}{q},\quad p \mid a_{0},\; q \mid a_{n}"
                  steps={[
                    'Saca factor común x si el término independiente a₀ es 0.',
                    'Lista los divisores p de a₀ y q de aₙ y prueba candidatos ±p/q con Ruffini.',
                    'Cada vez que obtengas residuo 0, reduce el grado del polinomio y continúa con el cociente.',
                    'Cuando llegues a grado 2 aplica la fórmula general; en grados mayores sin raíces racionales se requieren métodos numéricos.',
                  ]}
                  tip="Por el Teorema Fundamental del Álgebra, si los coeficientes son reales, las raíces complejas siempre aparecen en pares conjugados."
                />
                <StepAccordion
                  title="Procedimiento para encontrar las raíces"
                  steps={buildRootSteps(polyP, rootsData)}
                />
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
                  <GeoGebraOnDemand
                    mode="2d"
                    commands={buildPolyCommands(
                      interpData.poly,
                      s.points.map(([x, y]) => [
                        Rational.parse(x)!.toNumber(),
                        Rational.parse(y)!.toNumber(),
                      ]),
                      evalX?.toNumber(),
                    )}
                    label="Explorar polinomio interpolador en GeoGebra"
                    caption="Carga bajo demanda · Haz zoom libre sobre los puntos y la curva."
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
                  <StudyGuide
                    title="Construir un polinomio interpolador de Lagrange"
                    summary="Dados n puntos con abscisas distintas, existe un único polinomio de grado a lo sumo n − 1 que pasa exactamente por todos ellos."
                    formula="P(x) = \sum_{i=0}^{n-1} y_{i}\,L_{i}(x),\qquad L_{i}(x) = \prod_{j\neq i} \frac{x - x_{j}}{x_{i} - x_{j}}"
                    steps={[
                      'Para cada punto (xᵢ, yᵢ), construye su polinomio base Lᵢ(x) que vale 1 en xᵢ y 0 en todos los demás xⱼ.',
                      'Multiplica cada Lᵢ(x) por su ordenada yᵢ y suma todos los términos.',
                      'Simplifica el polinomio y evalúalo en el valor x deseado.',
                    ]}
                    tip="Con 2 puntos obtienes interpolación lineal (una recta); con 3 puntos, una parábola."
                  />
                  <StepAccordion steps={interpData.steps} />
                </>
              )
            ) : !newtonData || !polyP ? (
              <EmptyResult />
            ) : (
              <>
                <PolyGraph
                  poly={polyP}
                  highlightX={newtonData.finalX}
                  tangents={newtonData.rows
                    .slice(0, 3)
                    .filter((r): r is typeof r & { nextX: number } => r.nextX !== null)
                    .map((r) => ({ x: r.x, fx: r.fx, nextX: r.nextX, iter: r.iter }))}
                />
                <GeoGebraOnDemand
                  mode="2d"
                  commands={buildPolyCommands(polyP, [], newtonData.finalX)}
                  label="Explorar P(x) y raíz aproximada en GeoGebra"
                  caption="Carga bajo demanda · Inspecciona el cruce con el eje x con zoom libre."
                />
                <Result
                  label="Aproximación por Newton-Raphson"
                  math={`x_{${newtonData.rows.length}} \\approx ${newtonData.finalX.toFixed(6)},\\qquad P(x) \\approx ${polyP.evaluateNumber(newtonData.finalX).toExponential(2)}`}
                >
                  <p className="result-footnote">
                    Derivada usada: <Latex math={`P'(x) = ${derivative(polyP).toLatex('x')}`} /> ·
                    Resultado numérico aproximado.
                  </p>
                </Result>
                <StudyGuide
                  title="Aproximar una raíz con el método de Newton-Raphson"
                  summary="En cada paso trazamos la recta tangente en xₖ y tomamos su cruce con el eje x como la siguiente aproximación."
                  formula="x_{k+1} = x_{k} - \frac{P(x_{k})}{P'(x_{k})}"
                  steps={[
                    'Calcula la derivada P′(x) del polinomio y elige un valor inicial x₀ cercano a la raíz.',
                    'Evalúa P(xₖ) y P′(xₖ) en la aproximación actual.',
                    'Aplica xₖ₊₁ = xₖ − P(xₖ)/P′(xₖ) y repite hasta que el cambio entre iteraciones sea muy pequeño.',
                  ]}
                  tip="Error común: empezar en un punto donde P′(x₀) = 0 (tangente horizontal), lo cual divide entre cero."
                />
                <StepAccordion
                  title="Iteraciones de Newton-Raphson"
                  steps={newtonData.rows.map((row) => ({
                    title: `Iteración ${row.iter + 1}`,
                    detail:
                      row.nextX === null
                        ? 'La derivada se anuló; detuvimos el proceso.'
                        : `Evaluamos P(${row.x.toFixed(4)}) = ${row.fx.toFixed(4)} y P′(${row.x.toFixed(4)}) = ${row.dfx.toFixed(4)}.`,
                    math:
                      row.nextX !== null
                        ? [
                            `x_{${row.iter + 1}} = ${row.x.toFixed(4)} - \\frac{${row.fx.toFixed(4)}}{${row.dfx.toFixed(4)}} = ${row.nextX.toFixed(6)}`,
                          ]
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
