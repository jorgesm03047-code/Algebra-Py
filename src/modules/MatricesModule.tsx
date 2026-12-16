import { lazy, Suspense, useId, useMemo } from 'react';
import {
  determinant,
  determinantSteps,
  gaussJordan,
  inverseByIdentitySteps,
  inverseSteps,
  parseGrid,
  ratLatex,
  RationalRing,
  rowEchelon,
  type Matrix,
} from '../core/matrix';
import {
  binaryOperationSteps,
  classifyMatrix,
  elementaryMatrixSteps,
  hillCipher,
  sarrusSteps,
} from '../core/matrices-extra';
import { Rational } from '../core/rational';
import { DEFAULTS, useExercise, type ModuleProps } from '../core/exercise';
import { MatrixGrid } from '../components/math/MatrixGrid';
import { StepAccordion } from '../components/math/StepAccordion';
import {
  buildVectorCommands2D,
  buildVectorCommands3D,
  GeoGebraOnDemand,
} from '../components/visuals/GeoGebraCanvas';
import {
  EmptyResult,
  ModuleHeading,
  Note,
  Result,
  StudyGuide,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';

const Parallelepiped3D = lazy(() =>
  import('../components/visuals/Parallelepiped3D').then((m) => ({
    default: m.Parallelepiped3D,
  })),
);

function DeterminantArrows({ matrix }: { matrix: Matrix }) {
  const id = useId();
  const posId = `${id}-pos`;
  const negId = `${id}-neg`;
  const is3x3 = matrix.length === 3;

  if (is3x3) {
    const extended = matrix.map((row) => [...row, row[0], row[1]]);
    const xOf = (c: number) => 54 + c * 68;
    const yOf = (r: number) => 70 + r * 54;
    return (
      <svg
        className="rank-graph"
        viewBox="0 0 380 264"
        role="img"
        aria-label="Diagrama de la regla de Sarrus con flechas azules descendentes para diagonales positivas y flechas naranjas ascendentes para diagonales negativas."
      >
        <defs>
          <marker
            id={posId}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#145779" />
          </marker>
          <marker
            id={negId}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc8307" />
          </marker>
        </defs>
        <line x1="22" y1="42" x2="22" y2="206" stroke="#1c3443" strokeWidth="2" />
        <line
          x1="224"
          y1="42"
          x2="224"
          y2="206"
          stroke="#8da6b5"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        {[0, 1, 2].map((k) => {
          const x1 = xOf(k) - 16;
          const y1 = yOf(0) - 13;
          const x2 = xOf(k + 2) + 22;
          const y2 = yOf(2) + 18;
          return (
            <g key={`pos-${k}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#145779"
                strokeWidth="2.4"
                strokeOpacity="0.85"
                markerEnd={`url(#${posId})`}
              />
              <text
                x={x2 + 6}
                y={y2 + 12}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#145779"
              >
                +
              </text>
            </g>
          );
        })}
        {[0, 1, 2].map((k) => {
          const x1 = xOf(k) - 16;
          const y1 = yOf(2) + 13;
          const x2 = xOf(k + 2) + 22;
          const y2 = yOf(0) - 18;
          return (
            <g key={`neg-${k}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#dc8307"
                strokeWidth="2.4"
                strokeOpacity="0.85"
                strokeDasharray="6 3"
                markerEnd={`url(#${negId})`}
              />
              <text
                x={x2 + 6}
                y={y2 - 6}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#8b5100"
              >
                −
              </text>
            </g>
          );
        })}
        {extended.map((row, r) =>
          row.map((val, c) => (
            <g key={`${r}-${c}`}>
              <circle
                cx={xOf(c)}
                cy={yOf(r)}
                r="16"
                fill={c >= 3 ? '#f4f7f9' : '#ffffff'}
                stroke={c >= 3 ? '#b7c4cc' : '#8da6b5'}
                strokeWidth="1.4"
              />
              <text
                x={xOf(c)}
                y={yOf(r)}
                dy=".35em"
                textAnchor="middle"
                fontSize="12"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
                fill={c >= 3 ? '#526572' : '#1c3443'}
              >
                {val.toString()}
              </text>
            </g>
          )),
        )}
        <text x="54" y="248" fontSize="11" fontWeight="600" fill="#145779">
          ↘ Diagonales positivas (+)
        </text>
        <text x="212" y="248" fontSize="11" fontWeight="600" fill="#8b5100">
          ↗ Diagonales negativas (−)
        </text>
      </svg>
    );
  }

  const xOf = (c: number) => 122 + c * 96;
  const yOf = (r: number) => 68 + r * 74;
  return (
    <svg
      className="rank-graph"
      viewBox="0 0 340 220"
      role="img"
      aria-label="Diagrama de diagonales para determinante 2×2 con flecha azul positiva y flecha naranja negativa."
    >
      <defs>
        <marker
          id={posId}
          viewBox="0 0 10 10"
          refX="7.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#145779" />
        </marker>
        <marker
          id={negId}
          viewBox="0 0 10 10"
          refX="7.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc8307" />
        </marker>
      </defs>
      <line x1="82" y1="36" x2="82" y2="174" stroke="#1c3443" strokeWidth="2" />
      <line x1="258" y1="36" x2="258" y2="174" stroke="#1c3443" strokeWidth="2" />
      <line
        x1={xOf(0) - 18}
        y1={yOf(0) - 14}
        x2={xOf(1) + 24}
        y2={yOf(1) + 18}
        stroke="#145779"
        strokeWidth="2.5"
        markerEnd={`url(#${posId})`}
      />
      <text x={xOf(1) + 34} y={yOf(1) + 24} fontSize="14" fontWeight="700" fill="#145779">
        +
      </text>
      <line
        x1={xOf(0) - 18}
        y1={yOf(1) + 14}
        x2={xOf(1) + 24}
        y2={yOf(0) - 18}
        stroke="#dc8307"
        strokeWidth="2.5"
        strokeDasharray="6 3"
        markerEnd={`url(#${negId})`}
      />
      <text x={xOf(1) + 34} y={yOf(0) - 14} fontSize="15" fontWeight="700" fill="#8b5100">
        −
      </text>
      {matrix.map((row, r) =>
        row.map((val, c) => (
          <g key={`${r}-${c}`}>
            <circle
              cx={xOf(c)}
              cy={yOf(r)}
              r="18"
              fill="#ffffff"
              stroke="#8da6b5"
              strokeWidth="1.4"
            />
            <text
              x={xOf(c)}
              y={yOf(r)}
              dy=".35em"
              textAnchor="middle"
              fontSize="13"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#1c3443"
            >
              {val.toString()}
            </text>
          </g>
        )),
      )}
      <text x="48" y="205" fontSize="11" fontWeight="600" fill="#145779">
        ↘ Diagonal principal (+)
      </text>
      <text x="192" y="205" fontSize="11" fontWeight="600" fill="#8b5100">
        ↗ Diagonal secundaria (−)
      </text>
    </svg>
  );
}

function Area2D({ v1, v2 }: { v1: [number, number]; v2: [number, number] }) {
  const pts: [number, number][] = [[0, 0], v1, [v1[0] + v2[0], v1[1] + v2[1]], v2];
  const maxCoord = Math.max(...pts.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)]), 3);
  const scale = 110 / maxCoord;
  const toSvg = ([x, y]: [number, number]) => `${160 + x * scale},${150 - y * scale}`;
  return (
    <svg
      className="rank-graph"
      viewBox="0 0 320 300"
      role="img"
      aria-label="Paralelogramo generado por las columnas de la matriz 2×2."
    >
      <path d="M 20 150 H 300 M 160 20 V 280" stroke="#b7c4cc" strokeWidth="1.2" fill="none" />
      <polygon points={pts.map(toSvg).join(' ')} fill="#dbeaf2" stroke="#176184" strokeWidth="2" />
      <line
        x1="160"
        y1="150"
        x2={160 + v1[0] * scale}
        y2={150 - v1[1] * scale}
        stroke="#176184"
        strokeWidth="2.5"
      />
      <line
        x1="160"
        y1="150"
        x2={160 + v2[0] * scale}
        y2={150 - v2[1] * scale}
        stroke="#dc8307"
        strokeWidth="2.5"
      />
      <circle cx="160" cy="150" r="3.5" fill="#176184" />
    </svg>
  );
}

export function MatricesModule(props: ModuleProps) {
  const [s, update] = useExercise('matrices', props);
  const { matrix: a } = useMemo(() => parseGrid(s.matrixA), [s.matrixA]);
  const { matrix: b } = useMemo(() => parseGrid(s.matrixB), [s.matrixB]);
  const { matrix: detMat } = useMemo(() => parseGrid(s.detGrid), [s.detGrid]);
  const { matrix: hillMat } = useMemo(() => parseGrid(s.hillKey), [s.hillKey]);
  const scalar = useMemo(() => Rational.parse(s.scalar), [s.scalar]);

  const tagsA = useMemo(() => (a ? classifyMatrix(a) : []), [a]);

  const binaryData = useMemo(() => {
    if (!a) return null;
    if (s.binaryOp === 'escalar') {
      if (!scalar) return null;
      return binaryOperationSteps('escalar', a, a, scalar);
    }
    if (s.binaryOp === 'transpuesta') {
      return binaryOperationSteps('transpuesta', a, a, Rational.ONE);
    }
    if (!b) return null;
    return binaryOperationSteps(s.binaryOp, a, b, Rational.ONE);
  }, [a, b, s.binaryOp, scalar]);

  const singleData = useMemo(() => {
    if (!a) return null;
    if (s.singleOp === 'escalonada') {
      const ref = rowEchelon(a);
      return {
        steps: ref.steps,
        math: `\\operatorname{REF}(A) = ${ratLatex(ref.ref)}`,
        footnote: `Forma escalonada · ${ref.pivots.length} pivotes · Matriz de ${a.length} × ${a[0].length}`,
        singular: false,
      };
    }
    if (s.singleOp === 'elementales') {
      const res = elementaryMatrixSteps(a);
      return {
        steps: res.steps,
        math: `\\operatorname{RREF}(A) = ${ratLatex(res.rref)}`,
        footnote: `${res.elementaries.length} matrices elementales aplicadas`,
        singular: false,
      };
    }
    if (s.singleOp === 'inversa-identidad') {
      if (a.length !== a[0].length) return { needSquare: true as const };
      const inv = inverseByIdentitySteps(a);
      return {
        steps: inv.steps,
        math: inv.inverse ? `A^{-1} = ${ratLatex(inv.inverse)}` : undefined,
        footnote: inv.inverse
          ? `Inversa obtenida por [A | I] → [I | A⁻¹] (${a.length} × ${a.length})`
          : 'Apareció una fila de ceros en el bloque izquierdo (det(A) = 0)',
        singular: !inv.inverse,
      };
    }
    if (s.singleOp === 'inversa') {
      if (a.length !== a[0].length) return { needSquare: true as const };
      const inv = inverseSteps(a);
      return {
        steps: inv.steps,
        math: inv.inverse ? `A^{-1} = ${ratLatex(inv.inverse)}` : undefined,
        footnote: inv.inverse
          ? `Matriz invertible de ${a.length} × ${a.length}`
          : 'Determinante igual a cero',
        singular: !inv.inverse,
      };
    }
    const gj = gaussJordan(a);
    return {
      steps: gj.steps,
      math: `\\operatorname{RREF}(A) = ${ratLatex(gj.rref)}`,
      footnote: `Rango ${gj.pivots.length} · Matriz de ${a.length} × ${a[0].length}`,
      singular: false,
    };
  }, [a, s.singleOp]);

  const detData = useMemo(() => {
    if (!detMat) return null;
    if (detMat.length !== detMat[0].length) return { needSquare: true as const };
    if (s.detMethod === 'sarrus') {
      if (detMat.length !== 3) return { need3x3: true as const };
      const res = sarrusSteps(detMat);
      return { value: res.value, steps: res.steps };
    }
    const res = determinantSteps(detMat, RationalRing);
    return { value: res.value, steps: res.steps };
  }, [detMat, s.detMethod]);

  const hillData = useMemo(() => {
    if (!hillMat) return null;
    return hillCipher(hillMat, s.hillText, s.hillMode);
  }, [hillMat, s.hillText, s.hillMode]);

  const needsB = s.binaryOp === 'suma' || s.binaryOp === 'resta' || s.binaryOp === 'producto';

  return (
    <div>
      <ModuleHeading section="Unidad 1" title="Matrices y determinantes">
        Opera matrices con fracciones exactas, descompón en matrices elementales, interpreta
        determinantes como áreas o volúmenes y practica el cifrado de Hill.
      </ModuleHeading>
      <Tabs
        value={s.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'operaciones', label: 'Operaciones y tipos' },
          { id: 'reduccion', label: 'Elementales e inversa' },
          { id: 'determinantes', label: 'Determinantes y áreas' },
          { id: 'hill', label: 'Cifrado de Hill' },
        ]}
      />
      <Workbench>
        <aside className="editor-panel">
          {s.tab === 'operaciones' && (
            <>
              <div className="panel-heading">
                <h2>Matrices de entrada</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      matrixA: DEFAULTS.matrices.matrixA,
                      matrixB: DEFAULTS.matrices.matrixB,
                      scalar: DEFAULTS.matrices.scalar,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Operación
                <select
                  value={s.binaryOp}
                  onChange={(e) => update({ binaryOp: e.target.value as typeof s.binaryOp })}
                >
                  <option value="producto">Multiplicación A · B</option>
                  <option value="suma">Suma A + B</option>
                  <option value="resta">Resta A − B</option>
                  <option value="escalar">Producto por escalar k · A</option>
                  <option value="transpuesta">Transpuesta Aᵀ</option>
                </select>
              </label>
              <MatrixGrid
                grid={s.matrixA}
                onChange={(matrixA) => update({ matrixA })}
                label="Matriz A"
                maxDim={4}
              />
              {s.binaryOp === 'escalar' && (
                <label className="control-label">
                  Escalar k
                  <input
                    type="text"
                    value={s.scalar}
                    maxLength={32}
                    aria-invalid={!scalar}
                    onChange={(e) => update({ scalar: e.target.value })}
                  />
                </label>
              )}
              {needsB && (
                <MatrixGrid
                  grid={s.matrixB}
                  onChange={(matrixB) => update({ matrixB })}
                  label="Matriz B"
                  maxDim={4}
                />
              )}
              <Note>
                Al editar A identificamos automáticamente sus propiedades (simétrica, diagonal,
                triangular, identidad o nula).
              </Note>
            </>
          )}

          {s.tab === 'reduccion' && (
            <>
              <div className="panel-heading">
                <h2>Tu matriz A</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => update({ matrixA: DEFAULTS.matrices.matrixA })}
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Procedimiento
                <select
                  value={s.singleOp}
                  onChange={(e) => update({ singleOp: e.target.value as typeof s.singleOp })}
                >
                  <option value="escalonada">Matriz escalonada (eliminación gaussiana)</option>
                  <option value="gauss">Matriz escalonada reducida (Gauss-Jordan)</option>
                  <option value="inversa-identidad">Matriz inversa por identidad [A | I]</option>
                  <option value="inversa">Matriz inversa por la adjunta</option>
                  <option value="elementales">Matrices elementales paso a paso</option>
                </select>
              </label>
              <MatrixGrid
                grid={s.matrixA}
                onChange={(matrixA) => update({ matrixA })}
                label="Matriz A"
                maxDim={4}
                presets={[
                  { label: 'Invertible 2 × 2', values: DEFAULTS.matrices.matrixA },
                  {
                    label: 'Ejemplo 3 × 3',
                    values: [
                      ['1', '2', '0'],
                      ['0', '1', '3'],
                      ['2', '0', '1'],
                    ],
                  },
                ]}
              />
              <Note>
                Elige entre forma escalonada (REF), escalonada reducida (RREF), inversa mediante la
                matriz aumentada [A | I], inversa por la adjunta o matrices elementales.
              </Note>
            </>
          )}

          {s.tab === 'determinantes' && (
            <>
              <div className="panel-heading">
                <h2>Matriz cuadrada A</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => update({ detGrid: DEFAULTS.matrices.detGrid })}
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Método o enfoque
                <select
                  value={s.detMethod}
                  onChange={(e) => update({ detMethod: e.target.value as typeof s.detMethod })}
                >
                  <option value="cofactores">Expansión por cofactores</option>
                  <option value="sarrus">Regla de Sarrus (3 × 3)</option>
                  <option value="volumen">Área (2 × 2) o volumen 3D (3 × 3)</option>
                </select>
              </label>
              <MatrixGrid
                grid={s.detGrid}
                onChange={(detGrid) => update({ detGrid })}
                label="Matriz A"
                maxDim={4}
                presets={[
                  { label: 'Paralelepípedo 3 × 3', values: DEFAULTS.matrices.detGrid },
                  {
                    label: 'Paralelogramo 2 × 2',
                    values: [
                      ['3', '1'],
                      ['1', '2'],
                    ],
                  },
                ]}
              />
              <Note>
                El valor absoluto del determinante mide el área del paralelogramo en 2D o el volumen
                del paralelepípedo en 3D.
              </Note>
            </>
          )}

          {s.tab === 'hill' && (
            <>
              <div className="panel-heading">
                <h2>Cifrado de Hill (mod 26)</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      hillKey: DEFAULTS.matrices.hillKey,
                      hillText: DEFAULTS.matrices.hillText,
                      hillMode: DEFAULTS.matrices.hillMode,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Acción
                <select
                  value={s.hillMode}
                  onChange={(e) => update({ hillMode: e.target.value as typeof s.hillMode })}
                >
                  <option value="cifrar">Cifrar mensaje</option>
                  <option value="descifrar">Descifrar mensaje</option>
                </select>
              </label>
              <label className="control-label">
                Mensaje (letras A–Z)
                <input
                  type="text"
                  value={s.hillText}
                  maxLength={48}
                  onChange={(e) => update({ hillText: e.target.value })}
                />
              </label>
              <MatrixGrid
                grid={s.hillKey}
                onChange={(hillKey) => {
                  if (hillKey.length === hillKey[0].length && hillKey.length <= 3) {
                    update({ hillKey });
                  }
                }}
                label="Matriz clave K"
                maxDim={3}
                square
                presets={[
                  { label: 'Clave 2 × 2 válida', values: DEFAULTS.matrices.hillKey },
                  {
                    label: 'Clave 3 × 3 válida',
                    values: [
                      ['6', '24', '1'],
                      ['13', '16', '10'],
                      ['20', '17', '15'],
                    ],
                  },
                ]}
              />
              <Note>
                Usa el alfabeto inglés de 26 letras (A = 0, …, Z = 25). Si falta una letra para
                completar el bloque se rellena con X.
              </Note>
            </>
          )}
        </aside>

        <div className="results-column">
          {s.tab === 'operaciones' && (
            <>
              {!binaryData ? (
                <EmptyResult />
              ) : binaryData.error ? (
                <Note warning>{binaryData.error}</Note>
              ) : (
                <>
                  <Result label="Resultado exacto" math={binaryData.label}>
                    <p className="result-footnote">Tipos detectados en A: {tagsA.join(' · ')}</p>
                  </Result>
                  <StudyGuide
                    title={
                      s.binaryOp === 'producto'
                        ? 'Multiplicar dos matrices'
                        : s.binaryOp === 'transpuesta'
                          ? 'Calcular la transpuesta'
                          : s.binaryOp === 'escalar'
                            ? 'Multiplicar una matriz por un escalar'
                            : 'Sumar o restar matrices'
                    }
                    summary={
                      s.binaryOp === 'producto'
                        ? 'Cada entrada (i, j) del producto AB es el producto punto de la fila i de A con la columna j de B.'
                        : s.binaryOp === 'transpuesta'
                          ? 'La transpuesta intercambia las filas de la matriz por columnas sin alterar el orden de los elementos.'
                          : s.binaryOp === 'escalar'
                            ? 'Se multiplica cada una de las entradas de la matriz por el mismo número escalar k.'
                            : 'Solo se pueden sumar o restar matrices del mismo tamaño operando entradas en la misma posición.'
                    }
                    formula={
                      s.binaryOp === 'producto'
                        ? '(AB)_{ij} = \\sum_{k=1}^{p} a_{ik}\\,b_{kj}'
                        : s.binaryOp === 'transpuesta'
                          ? '(A^{T})_{ij} = a_{ji}'
                          : s.binaryOp === 'escalar'
                            ? '(kA)_{ij} = k\\,a_{ij}'
                            : '(A \\pm B)_{ij} = a_{ij} \\pm b_{ij}'
                    }
                    steps={
                      s.binaryOp === 'producto'
                        ? [
                            'Comprueba que el número de columnas de A coincida con el número de filas de B.',
                            'El resultado tendrá tantas filas como A y tantas columnas como B.',
                            'Para cada posición (i, j), multiplica par a par la fila i de A con la columna j de B y suma.',
                          ]
                        : s.binaryOp === 'transpuesta'
                          ? [
                              'Toma la primera fila de A y escríbela verticalmente como la primera columna de Aᵀ.',
                              'Repite el proceso con cada fila restante de A.',
                            ]
                          : [
                              'Comprueba las dimensiones antes de operar.',
                              'Aplica la operación entrada por entrada conservando fracciones exactas.',
                            ]
                    }
                    tip={
                      s.binaryOp === 'producto'
                        ? 'Error común: multiplicar entrada por entrada o asumir que AB = BA. El producto matricial no es conmutativo.'
                        : 'Error común: olvidar distribuir el signo negativo en todas las entradas al restar.'
                    }
                  />
                  <StepAccordion steps={binaryData.steps} />
                </>
              )}
            </>
          )}

          {s.tab === 'reduccion' && (
            <>
              {!singleData ? (
                <EmptyResult />
              ) : 'needSquare' in singleData ? (
                <Note warning>Elige una matriz cuadrada para calcular la inversa.</Note>
              ) : (
                <>
                  <Result
                    label={singleData.singular ? 'La matriz no es invertible' : 'Resultado exacto'}
                    math={singleData.math}
                  >
                    <p className="result-footnote">{singleData.footnote}</p>
                  </Result>
                  <StudyGuide
                    title={
                      s.singleOp === 'escalonada'
                        ? 'Llevar una matriz a su forma escalonada (REF)'
                        : s.singleOp === 'inversa-identidad'
                          ? 'Hallar la matriz inversa por identidad [A | I]'
                          : s.singleOp === 'inversa'
                            ? 'Hallar la matriz inversa por la adjunta'
                            : s.singleOp === 'elementales'
                              ? 'Construir matrices elementales'
                              : 'Reducir una matriz por Gauss-Jordan (RREF)'
                    }
                    summary={
                      s.singleOp === 'escalonada'
                        ? 'En la forma escalonada por filas (eliminación gaussiana) solo se hacen ceros debajo de cada pivote, avanzando de izquierda a derecha y de arriba hacia abajo.'
                        : s.singleOp === 'inversa-identidad'
                          ? 'Al colocar la matriz identidad junto a A y aplicar Gauss-Jordan sobre toda la matriz aumentada [A | I], las mismas operaciones que transforman A en I transforman I en A⁻¹.'
                          : s.singleOp === 'inversa'
                            ? 'Una matriz cuadrada es invertible si y solo si su determinante es distinto de cero.'
                            : s.singleOp === 'elementales'
                              ? 'Cada operación elemental por fila equivale a aplicar la misma operación a la matriz identidad I y multiplicar por la izquierda.'
                              : 'Reducimos columna por columna usando operaciones elementales hasta dejar pivotes iguales a 1 y ceros arriba y abajo.'
                    }
                    formula={
                      s.singleOp === 'escalonada'
                        ? 'A \\xrightarrow{\\text{Gauss}} \\operatorname{REF}(A)'
                        : s.singleOp === 'inversa-identidad'
                          ? '[A \\mid I_{n}] \\xrightarrow{\\text{Gauss-Jordan}} [I_{n} \\mid A^{-1}]'
                          : s.singleOp === 'inversa'
                            ? 'A^{-1} = \\frac{1}{\\det(A)}\\operatorname{Adj}(A)'
                            : s.singleOp === 'elementales'
                              ? 'E_{k}\\cdots E_{2}E_{1}A = \\operatorname{RREF}(A)'
                              : 'R_{i} \\leftrightarrow R_{j},\\quad R_{i} \\leftarrow cR_{i},\\quad R_{i} \\leftarrow R_{i} + cR_{j}'
                    }
                    steps={
                      s.singleOp === 'escalonada'
                        ? [
                            'Busca la primera columna con una entrada distinta de cero desde la fila actual y llévala a la posición del pivote (intercambiando filas si hace falta).',
                            'Divide la fila del pivote entre su valor para que el pivote líder sea 1.',
                            'Resta múltiplos de la fila pivote a las filas inferiores para hacer cero todas las entradas debajo del pivote (sin tocar las filas superiores).',
                            'Repite con la submatriz que queda abajo y a la derecha hasta terminar.',
                          ]
                        : s.singleOp === 'inversa-identidad'
                          ? [
                              'Construye la matriz aumentada [A | I] colocando la identidad del mismo tamaño a la derecha de A.',
                              'Aplica operaciones elementales por fila sobre las 2n columnas hasta convertir el bloque izquierdo en I.',
                              'Si aparece una fila nula a la izquierda, A no tiene inversa; si llegas a [I | B], entonces A⁻¹ = B.',
                            ]
                          : s.singleOp === 'inversa'
                            ? [
                                'Calcula det(A). Si es 0, detente: la matriz no tiene inversa.',
                                'Calcula la matriz de cofactores C con signos alternados (−1)^(i+j).',
                                'Transpone C para obtener la adjunta Adj(A) = Cᵀ y divide cada entrada entre det(A).',
                              ]
                            : s.singleOp === 'elementales'
                              ? [
                                  'Aplica una operación elemental por fila a A.',
                                  'Aplica exactamente esa misma operación a la matriz identidad I del mismo tamaño para obtener E.',
                                  'Verifica que multiplicar E por la matriz anterior produce el nuevo paso.',
                                ]
                              : [
                                  'Elige la primera columna no nula y lleva una entrada distinta de cero a la fila pivote.',
                                  'Divide toda la fila pivote entre su valor para convertir el pivote en 1.',
                                  'Usa múltiplos de la fila pivote para hacer cero todas las demás entradas de esa columna.',
                                ]
                    }
                    tip={
                      s.singleOp === 'inversa-identidad'
                        ? 'Error común: aplicar la operación elemental solo al bloque izquierdo A y olvidar aplicarla también al bloque derecho I.'
                        : 'Error común: aplicar una operación elemental solo al pivote y olvidar aplicarla al resto de la fila.'
                    }
                  />
                  <StepAccordion steps={singleData.steps} />
                </>
              )}
            </>
          )}

          {s.tab === 'determinantes' && (
            <>
              {!detData || !detMat ? (
                <EmptyResult />
              ) : 'needSquare' in detData ? (
                <Note warning>El determinante solo está definido para matrices cuadradas.</Note>
              ) : 'need3x3' in detData ? (
                <Note warning>La regla de Sarrus aplica únicamente a matrices de 3 × 3.</Note>
              ) : (
                <>
                  {s.detMethod === 'sarrus' && detMat.length === 3 && (
                    <DeterminantArrows matrix={detMat} />
                  )}
                  {s.detMethod === 'cofactores' && detMat.length === 2 && (
                    <DeterminantArrows matrix={detMat} />
                  )}
                  {s.detMethod === 'volumen' && detMat.length === 2 && (
                    <>
                      <Area2D
                        v1={[detMat[0][0].toNumber(), detMat[1][0].toNumber()]}
                        v2={[detMat[0][1].toNumber(), detMat[1][1].toNumber()]}
                      />
                      <GeoGebraOnDemand
                        mode="2d"
                        commands={buildVectorCommands2D(
                          [detMat[0][0].toNumber(), detMat[1][0].toNumber()],
                          [detMat[0][1].toNumber(), detMat[1][1].toNumber()],
                        )}
                        label="Explorar vectores y paralelogramo en GeoGebra 2D"
                        caption="Carga bajo demanda · Ejes graduados y zoom interactivo."
                      />
                    </>
                  )}
                  {s.detMethod === 'volumen' && detMat.length === 3 && (
                    <>
                      <Suspense fallback={<div className="loading">Cargando escena 3D…</div>}>
                        <Parallelepiped3D
                          v1={[
                            detMat[0][0].toNumber(),
                            detMat[1][0].toNumber(),
                            detMat[2][0].toNumber(),
                          ]}
                          v2={[
                            detMat[0][1].toNumber(),
                            detMat[1][1].toNumber(),
                            detMat[2][1].toNumber(),
                          ]}
                          v3={[
                            detMat[0][2].toNumber(),
                            detMat[1][2].toNumber(),
                            detMat[2][2].toNumber(),
                          ]}
                        />
                      </Suspense>
                      <GeoGebraOnDemand
                        mode="3d"
                        commands={buildVectorCommands3D(
                          [
                            detMat[0][0].toNumber(),
                            detMat[1][0].toNumber(),
                            detMat[2][0].toNumber(),
                          ],
                          [
                            detMat[0][1].toNumber(),
                            detMat[1][1].toNumber(),
                            detMat[2][1].toNumber(),
                          ],
                          [
                            detMat[0][2].toNumber(),
                            detMat[1][2].toNumber(),
                            detMat[2][2].toNumber(),
                          ],
                        )}
                        label="Explorar vectores y paralelepípedo en GeoGebra 3D"
                        caption="Carga bajo demanda · Gira y mide el sólido con ejes graduados."
                      />
                    </>
                  )}
                  <Result
                    label={
                      s.detMethod === 'volumen'
                        ? detMat.length === 2
                          ? 'Área del paralelogramo'
                          : detMat.length === 3
                            ? 'Volumen del paralelepípedo'
                            : 'Determinante exacto'
                        : 'Determinante exacto'
                    }
                    math={
                      s.detMethod === 'volumen' && (detMat.length === 2 || detMat.length === 3)
                        ? `\\det(A) = ${detData.value.toLatex()},\\quad |\\det(A)| = ${detData.value.abs().toLatex()}`
                        : `\\det(A) = ${detData.value.toLatex()}`
                    }
                  >
                    <p className="result-footnote">
                      {determinant(detMat).isZero()
                        ? 'Matriz singular: las columnas son linealmente dependientes.'
                        : 'Matriz no singular: el determinante es distinto de cero.'}
                    </p>
                  </Result>
                  <StudyGuide
                    title={
                      s.detMethod === 'sarrus'
                        ? 'Aplicar la regla de Sarrus (3 × 3)'
                        : s.detMethod === 'volumen'
                          ? 'Calcular áreas y volúmenes con determinantes'
                          : 'Calcular un determinante por cofactores'
                    }
                    summary={
                      s.detMethod === 'sarrus'
                        ? 'La regla de Sarrus suma los productos de las tres diagonales descendentes y resta los de las tres diagonales ascendentes.'
                        : s.detMethod === 'volumen'
                          ? 'El valor absoluto del determinante mide el área (2×2) o el volumen (3×3) generado por las columnas de la matriz.'
                          : 'La expansión por cofactores reduce un determinante de tamaño n×n a varios determinantes de tamaño (n−1)×(n−1).'
                    }
                    formula={
                      s.detMethod === 'volumen'
                        ? '\\text{Área o Volumen} = |\\det(A)|'
                        : '\\det(A) = \\sum_{j=1}^{n} (-1)^{1+j}\\,a_{1j}\\det(M_{1j})'
                    }
                    steps={
                      s.detMethod === 'sarrus'
                        ? [
                            'Copia las dos primeras columnas a la derecha de la matriz 3×3.',
                            'Multiplica las tres diagonales que bajan hacia la derecha y súmalas (D₊).',
                            'Multiplica las tres diagonales que suben hacia la derecha, súmalas (D₋) y calcula D₊ − D₋.',
                          ]
                        : [
                            'Elige una fila (aquí la fila 1) y respeta el patrón alternado de signos (+, −, +, …).',
                            'Para cada entrada a₁ⱼ, tacha su fila y su columna para formar el menor M₁ⱼ.',
                            'Multiplica cada entrada por su signo y el determinante de su menor, y suma los términos.',
                          ]
                    }
                    tip="Error común: usar la regla de Sarrus en matrices de 4×4 o mayores (solo funciona para 3×3)."
                  />
                  <StepAccordion steps={detData.steps} />
                </>
              )}
            </>
          )}

          {s.tab === 'hill' && (
            <>
              {!hillData ? (
                <EmptyResult />
              ) : !hillData.valid ? (
                <Note warning>{hillData.error}</Note>
              ) : (
                <>
                  <Result
                    label={s.hillMode === 'cifrar' ? 'Texto cifrado' : 'Texto descifrado'}
                    math={`\\text{${hillData.cleaned}} \\longrightarrow \\text{${hillData.output}}`}
                  >
                    <p className="result-footnote">
                      det(K) ≡ {hillData.detMod26} (mod 26) · inverso modular {hillData.invDetMod26}
                    </p>
                  </Result>
                  <StudyGuide
                    title="Cifrar y descifrar con el cifrado de Hill"
                    summary="El cifrado de Hill convierte bloques de letras en vectores numéricos y los multiplica por una matriz clave K módulo 26."
                    formula="c \equiv K\,p \pmod{26},\qquad p \equiv K^{-1}\,c \pmod{26}"
                    steps={[
                      'Asigna a cada letra un número del 0 al 25 (A = 0, B = 1, …, Z = 25) y divide el texto en bloques de tamaño n.',
                      'Comprueba que det(K) sea coprimo con 26 (no divisible entre 2 ni entre 13) para que exista clave inversa.',
                      'Multiplica cada vector bloque por K (para cifrar) o por K⁻¹ mod 26 (para descifrar) y reduce cada resultado módulo 26.',
                      'Convierte los números resultantes de vuelta a letras.',
                    ]}
                    tip="Error común: elegir una clave con determinante par o múltiplo de 13; en ese caso no se puede descifrar de forma única."
                  />
                  <StepAccordion steps={hillData.steps} />
                </>
              )}
            </>
          )}
        </div>
      </Workbench>
    </div>
  );
}
