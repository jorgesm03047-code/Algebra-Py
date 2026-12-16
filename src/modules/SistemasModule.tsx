import { useMemo } from 'react';
import { parseGrid, ratLatex } from '../core/matrix';
import { solutionSetLatex, solveCramer, solveSystem, systemEquationsLatex } from '../core/systems';
import { DEFAULTS, useExercise, type ModuleProps } from '../core/exercise';
import { MatrixGrid } from '../components/math/MatrixGrid';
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
import { buildSystemCommands, GeoGebraOnDemand } from '../components/visuals/GeoGebraCanvas';
import { PageRankModule } from './PageRankModule';

export function SistemasModule(props: ModuleProps) {
  const [s, update] = useExercise('sistemas', props);
  const { matrix: selMat } = useMemo(() => parseGrid(s.selGrid), [s.selGrid]);
  const { matrix: cramerMat } = useMemo(() => parseGrid(s.cramerGrid), [s.cramerGrid]);

  const gaussData = useMemo(() => {
    if (!selMat) return null;
    const system = solveSystem(selMat);
    const coefA = selMat.map((row) => row.slice(0, -1));
    const vecB = selMat.map((row) => [row[row.length - 1]]);
    const uniqueSol =
      system.kind === 'unica'
        ? system.reduction.rref.slice(0, system.unknowns).map((row) => row[system.unknowns])
        : undefined;
    const ggb = buildSystemCommands(selMat, uniqueSol);
    return { system, coefA, vecB, ggb };
  }, [selMat]);

  const cramerData = useMemo(() => {
    if (!cramerMat) return null;
    const res = solveCramer(cramerMat);
    const ggb = res.valid ? buildSystemCommands(cramerMat, res.values) : null;
    return { ...res, ggb };
  }, [cramerMat]);

  return (
    <div>
      <ModuleHeading section="Unidad 2" title="Sistemas de ecuaciones lineales">
        Representa sistemas en forma matricial, resuélvelos con Gauss-Jordan o la regla de Cramer y
        explora aplicaciones en redes, circuitos y PageRank.
      </ModuleHeading>
      <Tabs
        value={s.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'gauss', label: 'Gauss-Jordan y representación' },
          { id: 'cramer', label: 'Regla de Cramer' },
          { id: 'pagerank', label: 'Aplicación: PageRank' },
        ]}
      />

      {s.tab === 'pagerank' ? (
        <PageRankModule state={s.pageRank} onChange={(pageRank) => update({ pageRank })} />
      ) : (
        <Workbench>
          <aside className="editor-panel">
            {s.tab === 'gauss' ? (
              <>
                <div className="panel-heading">
                  <h2>Sistema aumentado [A | b]</h2>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => update({ selGrid: DEFAULTS.sistemas.selGrid })}
                  >
                    Restablecer
                  </button>
                </div>
                <MatrixGrid
                  grid={s.selGrid}
                  onChange={(selGrid) => update({ selGrid })}
                  augment={1}
                  minCols={3}
                  maxDim={4}
                  label="Sistema aumentado"
                  presets={[
                    { label: 'Solución única', values: DEFAULTS.sistemas.selGrid },
                    {
                      label: 'Circuito de 2 mallas',
                      values: [
                        ['5', '-2', '12'],
                        ['-2', '6', '4'],
                      ],
                    },
                    {
                      label: 'Infinitas soluciones',
                      values: [
                        ['1', '2', '3'],
                        ['2', '4', '6'],
                      ],
                    },
                    {
                      label: 'Incompatible',
                      values: [
                        ['1', '1', '1'],
                        ['1', '1', '2'],
                      ],
                    },
                  ]}
                />
                <Note>
                  La última columna corresponde al vector de términos independientes b. El sistema
                  se escribe como AX = b.
                </Note>
              </>
            ) : (
              <>
                <div className="panel-heading">
                  <h2>Sistema cuadrado [A | b]</h2>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => update({ cramerGrid: DEFAULTS.sistemas.cramerGrid })}
                  >
                    Restablecer
                  </button>
                </div>
                <MatrixGrid
                  grid={s.cramerGrid}
                  onChange={(cramerGrid) => update({ cramerGrid })}
                  augment={1}
                  minCols={3}
                  maxDim={4}
                  label="Sistema para Cramer"
                  presets={[
                    { label: 'Sistema 3 × 3', values: DEFAULTS.sistemas.cramerGrid },
                    {
                      label: 'Sistema 2 × 2',
                      values: [
                        ['3', '2', '12'],
                        ['1', '-1', '-1'],
                      ],
                    },
                  ]}
                />
                <Note>
                  La regla de Cramer requiere igual número de ecuaciones que de incógnitas y
                  determinante de coeficientes distinto de cero.
                </Note>
              </>
            )}
          </aside>

          <div className="results-column">
            {s.tab === 'gauss' &&
              (!gaussData ? (
                <EmptyResult />
              ) : (
                <>
                  <Result
                    label={
                      gaussData.system.kind === 'unica'
                        ? 'Solución única'
                        : gaussData.system.kind === 'infinitas'
                          ? 'Infinitas soluciones'
                          : 'Sistema incompatible'
                    }
                  >
                    <div className="result-metrics">
                      <span>
                        Rango A <strong>{gaussData.system.rankA}</strong>
                      </span>
                      <span>
                        Rango [A | b] <strong>{gaussData.system.rankAug}</strong>
                      </span>
                      <span>
                        Incógnitas <strong>{gaussData.system.unknowns}</strong>
                      </span>
                    </div>
                    <Latex
                      math={`A = ${ratLatex(gaussData.coefA)},\\quad b = ${ratLatex(gaussData.vecB)}`}
                      block
                    />
                    {gaussData.system.solution.length > 0 && (
                      <Latex math={systemEquationsLatex(gaussData.system)} block />
                    )}
                    <Latex math={solutionSetLatex(gaussData.system)} block />
                    {gaussData.system.kind === 'infinitas' && (
                      <p>
                        {gaussData.system.parameters.length === 1
                          ? 'El parámetro puede tomar cualquier valor real.'
                          : 'Cada parámetro puede tomar cualquier valor real de forma independiente.'}
                      </p>
                    )}
                    {gaussData.system.kind === 'incompatible' && (
                      <Note warning>
                        Aparece una contradicción en la reducción: cero igual a un número distinto
                        de cero.
                      </Note>
                    )}
                  </Result>
                  {gaussData.ggb && (
                    <GeoGebraOnDemand
                      mode={gaussData.ggb.mode}
                      commands={gaussData.ggb.commands}
                      label={
                        gaussData.ggb.mode === '2d'
                          ? 'Visualizar rectas del sistema en GeoGebra'
                          : 'Visualizar planos del sistema en GeoGebra 3D'
                      }
                      caption="Carga bajo demanda · Observa la intersección geométrica del sistema."
                    />
                  )}
                  <StudyGuide
                    title="Resolver un sistema con Gauss-Jordan"
                    summary="Transformamos la matriz aumentada [A | b] mediante operaciones elementales por fila hasta leer directamente cada incógnita."
                    formula="AX = b \iff [A \mid b] \xrightarrow{\text{Gauss-Jordan}} [\operatorname{RREF}(A) \mid b']"
                    steps={[
                      'Escribe los coeficientes en la matriz A y los términos independientes en la columna b.',
                      'Reduce por filas hasta obtener pivotes iguales a 1 y ceros arriba y abajo de cada pivote.',
                      'Aplica el teorema de Rouché–Frobenius: si aparece una fila [0 … 0 | c] con c ≠ 0, es incompatible; si el rango iguala las incógnitas, la solución es única; si es menor, asigna parámetros a las variables libres.',
                    ]}
                    tip="Error común: olvidarte de aplicar las operaciones de fila también a la columna aumentada b."
                  />
                  <StepAccordion steps={gaussData.system.reduction.steps} />
                </>
              ))}

            {s.tab === 'cramer' &&
              (!cramerData ? (
                <EmptyResult />
              ) : !cramerData.valid ? (
                <Note warning>{cramerData.error}</Note>
              ) : (
                <>
                  <Result label="Solución única por regla de Cramer">
                    <div className="result-metrics">
                      <span>
                        det(A) <strong>{cramerData.detA.toString()}</strong>
                      </span>
                      <span>
                        Incógnitas <strong>{cramerData.values.length}</strong>
                      </span>
                    </div>
                    <Latex math={cramerData.solutionLatex} block />
                  </Result>
                  {cramerData.ggb && (
                    <GeoGebraOnDemand
                      mode={cramerData.ggb.mode}
                      commands={cramerData.ggb.commands}
                      label={
                        cramerData.ggb.mode === '2d'
                          ? 'Visualizar rectas del sistema en GeoGebra'
                          : 'Visualizar planos del sistema en GeoGebra 3D'
                      }
                      caption="Carga bajo demanda · Punto rojo S marca la solución única."
                    />
                  )}
                  <StudyGuide
                    title="Resolver un sistema con la regla de Cramer"
                    summary="Cramer obtiene cada incógnita como el cociente entre dos determinantes: el de la matriz modificada y el determinante del sistema."
                    formula="x_{j} = \frac{\det(A_{j})}{\det(A)},\qquad \det(A) \neq 0"
                    steps={[
                      'Verifica que el sistema sea cuadrado (mismas ecuaciones que incógnitas) y calcula Δ = det(A).',
                      'Si Δ = 0, la regla de Cramer no se puede usar: cambia al método de Gauss-Jordan.',
                      'Para cada incógnita xⱼ, construye Aⱼ sustituyendo la columna j de A por el vector b y calcula Δⱼ = det(Aⱼ).',
                      'Divide Δⱼ entre Δ para obtener el valor exacto de xⱼ.',
                    ]}
                    tip="Error común: sustituir una fila en lugar de una columna al construir Aⱼ."
                  />
                  <StepAccordion steps={cramerData.steps} />
                </>
              ))}
          </div>
        </Workbench>
      )}
    </div>
  );
}
