import { lazy, Suspense, useMemo } from 'react';
import {
  determinant,
  determinantSteps,
  gaussJordan,
  inverseSteps,
  parseGrid,
  ratLatex,
  RationalRing,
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
  EmptyResult,
  ModuleHeading,
  Note,
  Result,
  Tabs,
  Workbench,
} from '../components/ui/Workspace';

const Parallelepiped3D = lazy(() =>
  import('../components/visuals/Parallelepiped3D').then((m) => ({
    default: m.Parallelepiped3D,
  })),
);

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
    if (s.singleOp === 'elementales') {
      const res = elementaryMatrixSteps(a);
      return {
        steps: res.steps,
        math: `\\operatorname{RREF}(A) = ${ratLatex(res.rref)}`,
        footnote: `${res.elementaries.length} matrices elementales aplicadas`,
        singular: false,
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
                  <option value="gauss">Reducción por filas (Gauss-Jordan)</option>
                  <option value="elementales">Matrices elementales paso a paso</option>
                  <option value="inversa">Matriz inversa por la adjunta</option>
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
                Las matrices elementales muestran la matriz E asociada a cada operación elemental
                por fila.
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
                  {s.detMethod === 'volumen' && detMat.length === 2 && (
                    <Area2D
                      v1={[detMat[0][0].toNumber(), detMat[1][0].toNumber()]}
                      v2={[detMat[0][1].toNumber(), detMat[1][1].toNumber()]}
                    />
                  )}
                  {s.detMethod === 'volumen' && detMat.length === 3 && (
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
