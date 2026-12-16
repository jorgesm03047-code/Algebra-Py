import { useMemo } from 'react';
import { Complex, complexArithmeticSteps, nthRoots } from '../core/complex';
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

interface ArgandPoint {
  re: number;
  im: number;
  label: string;
  color: string;
}

function ArgandPlane({
  points,
  polygon = false,
  circleRadius,
  parallelogram,
  angleArc,
}: {
  points: ArgandPoint[];
  polygon?: boolean;
  circleRadius?: number;
  parallelogram?: { a: [number, number]; b: [number, number]; sum: [number, number] };
  angleArc?: { deg: number; rad: number; r: number };
}) {
  const maxVal = Math.max(
    ...points.flatMap((p) => [Math.abs(p.re), Math.abs(p.im)]),
    circleRadius ?? 0,
    3,
  );
  const scale = 115 / maxVal;
  const cx = 170;
  const cy = 150;
  const toX = (re: number) => cx + re * scale;
  const toY = (im: number) => cy - im * scale;

  const arcPath = (() => {
    if (!angleArc || angleArc.r <= 1e-6 || Math.abs(angleArc.rad) < 1e-3) return null;
    const arcR = Math.min(34, Math.max(18, angleArc.r * scale * 0.42));
    const endX = cx + arcR * Math.cos(angleArc.rad);
    const endY = cy - arcR * Math.sin(angleArc.rad);
    const largeArc = Math.abs(angleArc.rad) > Math.PI ? 1 : 0;
    const sweep = angleArc.rad >= 0 ? 0 : 1;
    const midAngle = angleArc.rad / 2;
    const labelX = cx + (arcR + 14) * Math.cos(midAngle);
    const labelY = cy - (arcR + 14) * Math.sin(midAngle);
    return {
      d: `M ${(cx + arcR).toFixed(1)} ${cy} A ${arcR.toFixed(1)} ${arcR.toFixed(1)} 0 ${largeArc} ${sweep} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      labelX,
      labelY,
    };
  })();

  return (
    <svg
      className="rank-graph"
      viewBox="0 0 340 300"
      role="img"
      aria-label="Plano complejo de Argand con ejes real e imaginario."
    >
      <path d="M 20 150 H 320 M 170 15 V 285" stroke="#b7c4cc" strokeWidth="1.2" fill="none" />
      <text x="306" y="142" fontSize="11" fill="#506575">
        Re
      </text>
      <text x="176" y="26" fontSize="11" fill="#506575">
        Im
      </text>
      {circleRadius && circleRadius > 0 && (
        <circle
          cx={cx}
          cy={cy}
          r={circleRadius * scale}
          fill="none"
          stroke="#9ab4c4"
          strokeDasharray="4 4"
          strokeWidth="1.4"
        />
      )}
      {parallelogram && (
        <g stroke="#8da6b5" strokeWidth="1.4" strokeDasharray="4 3">
          <line
            x1={toX(parallelogram.a[0])}
            y1={toY(parallelogram.a[1])}
            x2={toX(parallelogram.sum[0])}
            y2={toY(parallelogram.sum[1])}
          />
          <line
            x1={toX(parallelogram.b[0])}
            y1={toY(parallelogram.b[1])}
            x2={toX(parallelogram.sum[0])}
            y2={toY(parallelogram.sum[1])}
          />
        </g>
      )}
      {arcPath && (
        <g>
          <path d={arcPath.d} fill="none" stroke="#dc8307" strokeWidth="2" />
          <text
            x={arcPath.labelX}
            y={arcPath.labelY}
            dy=".35em"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#8b5100"
          >
            θ
          </text>
        </g>
      )}
      {polygon && points.length >= 3 && (
        <polygon
          points={points.map((p) => `${toX(p.re)},${toY(p.im)}`).join(' ')}
          fill="#dbeaf2"
          fillOpacity="0.65"
          stroke="#176184"
          strokeWidth="1.8"
        />
      )}
      {points.map((p, idx) => (
        <g key={`${p.label}-${idx}`}>
          <line x1={cx} y1={cy} x2={toX(p.re)} y2={toY(p.im)} stroke={p.color} strokeWidth="2.2" />
          <circle cx={toX(p.re)} cy={toY(p.im)} r="4" fill={p.color} />
          <text x={toX(p.re) + 7} y={toY(p.im) - 6} fontSize="11" fontWeight="600" fill="#1c3443">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SignalVisual({
  amp1,
  phase1,
  amp2,
  phase2,
}: {
  amp1: number;
  phase1: number;
  amp2: number;
  phase2: number;
}) {
  const p1 = (phase1 * Math.PI) / 180;
  const p2 = (phase2 * Math.PI) / 180;
  const maxAmp = Math.max(amp1 + amp2, 2);
  const pathFor = (fn: (t: number) => number) =>
    Array.from({ length: 121 }, (_, i) => {
      const t = (i / 120) * 2 * Math.PI;
      const x = 20 + (i / 120) * 300;
      const y = 110 - (fn(t) / maxAmp) * 78;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

  return (
    <svg
      className="rank-graph"
      viewBox="0 0 340 244"
      role="img"
      aria-label="Superposición de dos ondas sinusoidales sumadas mediante fasores complejos."
    >
      <path d="M 20 110 H 320 M 20 20 V 200" stroke="#b7c4cc" strokeWidth="1.2" fill="none" />
      <path
        d={pathFor((t) => amp1 * Math.cos(t + p1))}
        fill="none"
        stroke="#7aa8c2"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      <path
        d={pathFor((t) => amp2 * Math.cos(t + p2))}
        fill="none"
        stroke="#e5a13d"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      <path
        d={pathFor((t) => amp1 * Math.cos(t + p1) + amp2 * Math.cos(t + p2))}
        fill="none"
        stroke="#176184"
        strokeWidth="2.6"
      />
      <g fontSize="10.5" fontWeight="600">
        <line
          x1="28"
          y1="226"
          x2="46"
          y2="226"
          stroke="#7aa8c2"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        <text x="52" y="230" fill="#526572">
          Onda 1
        </text>
        <line
          x1="118"
          y1="226"
          x2="136"
          y2="226"
          stroke="#e5a13d"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        <text x="142" y="230" fill="#8b5100">
          Onda 2
        </text>
        <line x1="210" y1="226" x2="228" y2="226" stroke="#176184" strokeWidth="2.6" />
        <text x="234" y="230" fill="#145779">
          Suma resultante
        </text>
      </g>
    </svg>
  );
}

function ComplexPairInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: [string, string];
  onChange: (next: [string, string]) => void;
}) {
  const valid = Complex.parse(value[0], value[1]) !== null;
  return (
    <fieldset className="vector-input">
      <legend>{label} = a + bi</legend>
      <div>
        <label>
          <span>a (Re)</span>
          <input
            type="text"
            value={value[0]}
            maxLength={32}
            aria-invalid={!valid}
            onChange={(e) => onChange([e.target.value, value[1]])}
          />
        </label>
        <label>
          <span>b (Im)</span>
          <input
            type="text"
            value={value[1]}
            maxLength={32}
            aria-invalid={!valid}
            onChange={(e) => onChange([value[0], e.target.value])}
          />
        </label>
      </div>
    </fieldset>
  );
}

export function ComplejosModule(props: ModuleProps) {
  const [s, update] = useExercise('complejos', props);
  const z1 = useMemo(() => Complex.parse(s.z1[0], s.z1[1]), [s.z1]);
  const z2 = useMemo(() => Complex.parse(s.z2[0], s.z2[1]), [s.z2]);

  const arith = useMemo(() => {
    if (!z1 || !z2) return null;
    return complexArithmeticSteps(s.op, z1, z2);
  }, [z1, z2, s.op]);

  const polarData = useMemo(() => {
    if (!z1) return null;
    const exactPow = z1.pow(s.powerN);
    const r = z1.modulusNumber();
    const thetaDeg = z1.argDegrees();
    const thetaRad = z1.argRadians();
    const powR = r === 0 && s.powerN < 0 ? null : Math.pow(r, s.powerN);
    const powAngle = thetaDeg * s.powerN;
    return { exactPow, r, thetaDeg, thetaRad, powR, powAngle };
  }, [z1, s.powerN]);

  const rootsData = useMemo(() => {
    if (!z1) return null;
    return nthRoots(z1, s.rootN);
  }, [z1, s.rootN]);

  const rotData = useMemo(() => {
    const rad = (s.rotAngle * Math.PI) / 180;
    const base: [number, number][] = [
      [1, 0],
      [2, 0],
      [2, 1],
      [1, 1],
    ];
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const transformed = base.map(([x, y]): [number, number] => [
      s.rotScale * (x * cos - y * sin),
      s.rotScale * (x * sin + y * cos),
    ]);
    return { base, transformed, cos, sin };
  }, [s.rotAngle, s.rotScale]);

  const signalSum = useMemo(() => {
    const r1 = (s.signalPhase1 * Math.PI) / 180;
    const r2 = (s.signalPhase2 * Math.PI) / 180;
    const re = s.signalAmp1 * Math.cos(r1) + s.signalAmp2 * Math.cos(r2);
    const im = s.signalAmp1 * Math.sin(r1) + s.signalAmp2 * Math.sin(r2);
    const amp = Math.hypot(re, im);
    const phase = (Math.atan2(im, re) * 180) / Math.PI;
    return { re, im, amp, phase };
  }, [s.signalAmp1, s.signalPhase1, s.signalAmp2, s.signalPhase2]);

  return (
    <div>
      <ModuleHeading section="Unidad 4" title="Números complejos y sus propiedades">
        Opera en forma binómica exacta, visualiza en el plano de Argand, aplica Euler y De Moivre
        para potencias y raíces n-ésimas, y explora rotaciones 2D y fasores.
      </ModuleHeading>
      <Tabs
        value={s.tab}
        onChange={(tab) => update({ tab })}
        items={[
          { id: 'aritmetica', label: 'Forma binómica y Argand' },
          { id: 'polar', label: 'Polar, Euler y De Moivre' },
          { id: 'raices', label: 'Raíces n-ésimas' },
          { id: 'aplicaciones', label: 'Gráficos y señales' },
        ]}
      />
      <Workbench>
        <aside className="editor-panel">
          {s.tab === 'aritmetica' && (
            <>
              <div className="panel-heading">
                <h2>Números complejos</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      z1: DEFAULTS.complejos.z1,
                      z2: DEFAULTS.complejos.z2,
                      op: DEFAULTS.complejos.op,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Operación
                <select
                  value={s.op}
                  onChange={(e) => update({ op: e.target.value as typeof s.op })}
                >
                  <option value="suma">Suma z₁ + z₂</option>
                  <option value="resta">Resta z₁ − z₂</option>
                  <option value="producto">Multiplicación z₁ · z₂</option>
                  <option value="division">División z₁ / z₂</option>
                </select>
              </label>
              <ComplexPairInput label="z₁" value={s.z1} onChange={(z1) => update({ z1 })} />
              <ComplexPairInput label="z₂" value={s.z2} onChange={(z2) => update({ z2 })} />
              <Note>
                Las partes real e imaginaria aceptan enteros, decimales o fracciones exactas.
              </Note>
            </>
          )}

          {s.tab === 'polar' && (
            <>
              <div className="panel-heading">
                <h2>Forma polar y potencia</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      z1: DEFAULTS.complejos.z1,
                      powerN: DEFAULTS.complejos.powerN,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <ComplexPairInput label="z" value={s.z1} onChange={(z1) => update({ z1 })} />
              <label className="slider-control" htmlFor="complex-power">
                <span>
                  Exponente n = <output aria-hidden="true">{s.powerN}</output>
                </span>
                <input
                  id="complex-power"
                  type="range"
                  min={-6}
                  max={10}
                  value={s.powerN}
                  onChange={(e) => update({ powerN: Number(e.target.value) })}
                />
              </label>
              <Note>
                La forma polar y de Euler muestran el ángulo aproximado; la potencia entera zⁿ se
                calcula con aritmética exacta.
              </Note>
            </>
          )}

          {s.tab === 'raices' && (
            <>
              <div className="panel-heading">
                <h2>Raíces n-ésimas de z</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      z1: ['1', '0'],
                      rootN: DEFAULTS.complejos.rootN,
                    })
                  }
                >
                  Raíces de la unidad
                </button>
              </div>
              <ComplexPairInput label="z" value={s.z1} onChange={(z1) => update({ z1 })} />
              <label className="slider-control" htmlFor="complex-roots">
                <span>
                  Índice n = <output aria-hidden="true">{s.rootN}</output>
                </span>
                <input
                  id="complex-roots"
                  type="range"
                  min={2}
                  max={12}
                  value={s.rootN}
                  onChange={(e) => update({ rootN: Number(e.target.value) })}
                />
              </label>
              <Note>
                Las n raíces forman un polígono regular inscrito en una circunferencia centrada en
                el origen.
              </Note>
            </>
          )}

          {s.tab === 'aplicaciones' && (
            <>
              <div className="panel-heading">
                <h2>Aplicación computacional</h2>
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    update({
                      rotAngle: DEFAULTS.complejos.rotAngle,
                      rotScale: DEFAULTS.complejos.rotScale,
                      signalAmp1: DEFAULTS.complejos.signalAmp1,
                      signalPhase1: DEFAULTS.complejos.signalPhase1,
                      signalAmp2: DEFAULTS.complejos.signalAmp2,
                      signalPhase2: DEFAULTS.complejos.signalPhase2,
                    })
                  }
                >
                  Restablecer
                </button>
              </div>
              <label className="control-label">
                Escenario
                <select
                  value={s.appMode}
                  onChange={(e) => update({ appMode: e.target.value as typeof s.appMode })}
                >
                  <option value="rotacion">Gráficos 2D: rotación compleja</option>
                  <option value="senales">Procesamiento de señales: suma de fasores</option>
                </select>
              </label>
              {s.appMode === 'rotacion' ? (
                <>
                  <label className="slider-control" htmlFor="rot-angle">
                    <span>
                      Ángulo θ = <output aria-hidden="true">{s.rotAngle}°</output>
                    </span>
                    <input
                      id="rot-angle"
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={s.rotAngle}
                      onChange={(e) => update({ rotAngle: Number(e.target.value) })}
                    />
                  </label>
                  <label className="slider-control" htmlFor="rot-scale">
                    <span>
                      Escala s = <output aria-hidden="true">{s.rotScale}</output>
                    </span>
                    <input
                      id="rot-scale"
                      type="range"
                      min={0.5}
                      max={2}
                      step={0.1}
                      value={s.rotScale}
                      onChange={(e) => update({ rotScale: Number(e.target.value) })}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="slider-control" htmlFor="sig-a1">
                    <span>
                      Amplitud A₁ = <output aria-hidden="true">{s.signalAmp1}</output>
                    </span>
                    <input
                      id="sig-a1"
                      type="range"
                      min={0.5}
                      max={3.5}
                      step={0.5}
                      value={s.signalAmp1}
                      onChange={(e) => update({ signalAmp1: Number(e.target.value) })}
                    />
                  </label>
                  <label className="slider-control" htmlFor="sig-p1">
                    <span>
                      Fase φ₁ = <output aria-hidden="true">{s.signalPhase1}°</output>
                    </span>
                    <input
                      id="sig-p1"
                      type="range"
                      min={-180}
                      max={180}
                      step={15}
                      value={s.signalPhase1}
                      onChange={(e) => update({ signalPhase1: Number(e.target.value) })}
                    />
                  </label>
                  <label className="slider-control" htmlFor="sig-a2">
                    <span>
                      Amplitud A₂ = <output aria-hidden="true">{s.signalAmp2}</output>
                    </span>
                    <input
                      id="sig-a2"
                      type="range"
                      min={0.5}
                      max={3.5}
                      step={0.5}
                      value={s.signalAmp2}
                      onChange={(e) => update({ signalAmp2: Number(e.target.value) })}
                    />
                  </label>
                  <label className="slider-control" htmlFor="sig-p2">
                    <span>
                      Fase φ₂ = <output aria-hidden="true">{s.signalPhase2}°</output>
                    </span>
                    <input
                      id="sig-p2"
                      type="range"
                      min={-180}
                      max={180}
                      step={15}
                      value={s.signalPhase2}
                      onChange={(e) => update({ signalPhase2: Number(e.target.value) })}
                    />
                  </label>
                </>
              )}
            </>
          )}
        </aside>

        <div className="results-column">
          {s.tab === 'aritmetica' &&
            (!arith || !z1 || !z2 ? (
              <EmptyResult />
            ) : arith.error ? (
              <Note warning>{arith.error}</Note>
            ) : (
              <>
                <ArgandPlane
                  points={[
                    { re: z1.re.toNumber(), im: z1.im.toNumber(), label: 'z₁', color: '#176184' },
                    { re: z2.re.toNumber(), im: z2.im.toNumber(), label: 'z₂', color: '#dc8307' },
                    ...(arith.result
                      ? [
                          {
                            re: arith.result.re.toNumber(),
                            im: arith.result.im.toNumber(),
                            label: 'res',
                            color: '#1b7a52',
                          },
                        ]
                      : []),
                  ]}
                  parallelogram={
                    arith.result && (s.op === 'suma' || s.op === 'resta')
                      ? {
                          a: [z1.re.toNumber(), z1.im.toNumber()],
                          b:
                            s.op === 'suma'
                              ? [z2.re.toNumber(), z2.im.toNumber()]
                              : [-z2.re.toNumber(), -z2.im.toNumber()],
                          sum: [arith.result.re.toNumber(), arith.result.im.toNumber()],
                        }
                      : undefined
                  }
                />
                <Result label="Resultado exacto" math={arith.label}>
                  <div className="result-metrics">
                    <span>
                      |z₁|{' '}
                      <strong>
                        <Latex math={z1.modulusSurd().toLatex()} />
                      </strong>
                    </span>
                    <span>
                      Conjugado z₁{' '}
                      <strong>
                        <Latex math={z1.conj().toLatex()} />
                      </strong>
                    </span>
                  </div>
                </Result>
                <StudyGuide
                  title="Operar números complejos en forma binómica"
                  summary="Un número complejo z = a + bi tiene parte real a y parte imaginaria b, con la regla fundamental i² = −1."
                  formula="(a+bi)(c+di) = (ac-bd) + (ad+bc)i,\qquad \frac{z_{1}}{z_{2}} = \frac{z_{1}\overline{z_{2}}}{|z_{2}|^{2}}"
                  steps={[
                    'Para sumar o restar, agrupa partes reales por un lado y partes imaginarias por otro.',
                    'Para multiplicar, aplica la propiedad distributiva y reemplaza cada i² por −1.',
                    'Para dividir, multiplica numerador y denominador por el conjugado del denominador (cambia el signo de la parte imaginaria) para dejar un denominador real.',
                  ]}
                  tip="Error común: olvidar que (+bi)(+di) = −bd porque i² = −1."
                />
                <StepAccordion steps={arith.steps} />
              </>
            ))}

          {s.tab === 'polar' &&
            (!polarData || !z1 ? (
              <EmptyResult />
            ) : (
              <>
                <ArgandPlane
                  points={[
                    { re: z1.re.toNumber(), im: z1.im.toNumber(), label: 'z', color: '#176184' },
                    ...(polarData.exactPow
                      ? [
                          {
                            re: polarData.exactPow.re.toNumber(),
                            im: polarData.exactPow.im.toNumber(),
                            label: `z^${s.powerN}`,
                            color: '#dc8307',
                          },
                        ]
                      : []),
                  ]}
                  circleRadius={polarData.r}
                  angleArc={{ deg: polarData.thetaDeg, rad: polarData.thetaRad, r: polarData.r }}
                />
                <Result
                  label="Forma polar, Euler y De Moivre"
                  math={
                    polarData.exactPow
                      ? `z^{${s.powerN}} = ${polarData.exactPow.toLatex()}`
                      : undefined
                  }
                >
                  <Latex
                    math={`z = ${z1.modulusSurd().toLatex()}\\,e^{i\\,(${polarData.thetaRad.toFixed(3)})} \\approx ${polarData.r.toFixed(3)}(\\cos ${polarData.thetaDeg.toFixed(1)}^{\\circ} + i\\sin ${polarData.thetaDeg.toFixed(1)}^{\\circ})`}
                    block
                  />
                  {!polarData.exactPow && (
                    <Note warning>No es posible elevar z = 0 a una potencia negativa.</Note>
                  )}
                  <p className="result-footnote">
                    El argumento polar es una aproximación decimal; la potencia entera zⁿ en forma
                    binómica es exacta.
                  </p>
                </Result>
                <StudyGuide
                  title="Pasar a forma polar, Euler y aplicar De Moivre"
                  summary="Representar z por su módulo r y su ángulo θ convierte potencias grandes en simples multiplicaciones del ángulo."
                  formula="z = r(\cos\theta + i\sin\theta) = r e^{i\theta},\qquad z^{n} = r^{n}(\cos n\theta + i\sin n\theta)"
                  steps={[
                    'Calcula el módulo r = √(a² + b²).',
                    'Determina el ángulo θ ubicando el cuadrante del punto (a, b) en el plano de Argand (no basta con arctan(b/a) si a < 0).',
                    'Para calcular zⁿ con De Moivre, eleva el módulo a la n y multiplica el ángulo por n.',
                  ]}
                  tip="Error común: usar arctan(b/a) sin ajustar +180° cuando la parte real a es negativa."
                />
                <StepAccordion
                  title="Procedimiento de De Moivre"
                  steps={[
                    {
                      title: 'Ubicamos el cuadrante y calculamos módulo y argumento',
                      detail: `El punto (${z1.re.toString()}, ${z1.im.toString()}) determina el ángulo principal θ en (−180°, 180°].`,
                      math: [
                        `r = \\sqrt{a^{2}+b^{2}} = ${z1.modulusSurd().toLatex()} \\approx ${polarData.r.toFixed(4)}`,
                        `\\theta = \\operatorname{atan2}(b, a) \\approx ${polarData.thetaDeg.toFixed(2)}^{\\circ}`,
                      ],
                    },
                    {
                      title: 'Escribimos z en forma trigonométrica y de Euler',
                      math: [
                        `z = r e^{i\\theta} \\approx ${polarData.r.toFixed(4)}\\,e^{i(${polarData.thetaRad.toFixed(3)})}`,
                      ],
                    },
                    {
                      title: 'Aplicamos el teorema de De Moivre',
                      detail: 'Elevamos el módulo a la n y multiplicamos el argumento por n.',
                      math: [
                        `z^{n} = r^{n}(\\cos(n\\theta) + i\\sin(n\\theta))`,
                        polarData.powR !== null
                          ? `z^{${s.powerN}} \\approx ${polarData.powR.toFixed(4)}\\,\\operatorname{cis}(${polarData.powAngle.toFixed(1)}^{\\circ})`
                          : '\\text{Indefinido para } z = 0 \\text{ y } n < 0',
                      ],
                      tone: 'result',
                    },
                  ]}
                />
              </>
            ))}

          {s.tab === 'raices' &&
            (!rootsData || !z1 ? (
              <EmptyResult />
            ) : (
              <>
                <ArgandPlane
                  points={rootsData.roots.map((w) => ({
                    re: w.re,
                    im: w.im,
                    label: `w${w.k}`,
                    color: w.k === 0 ? '#dc8307' : '#176184',
                  }))}
                  polygon
                  circleRadius={rootsData.radius}
                />
                <Result
                  label={`${s.rootN} raíces complejas (aproximadas)`}
                  math={`\\sqrt[${s.rootN}]{${z1.toLatex()}}:\\quad r^{1/${s.rootN}} \\approx ${rootsData.radius.toFixed(4)}`}
                >
                  <p className="result-footnote">
                    Separación angular constante de {(360 / s.rootN).toFixed(2)}° entre raíces
                    consecutivas.
                  </p>
                </Result>
                <StudyGuide
                  title="Encontrar las n raíces complejas de z"
                  summary="Todo número complejo distinto de cero tiene exactamente n raíces n-ésimas repartidas simétricamente sobre una circunferencia."
                  formula="w_{k} = \sqrt[n]{r}\left(\cos\frac{\theta + 360^{\circ}k}{n} + i\sin\frac{\theta + 360^{\circ}k}{n}\right),\quad k=0,\dots,n-1"
                  steps={[
                    'Convierte z a forma polar (r, θ).',
                    'Calcula el radio común ρ = r^(1/n) y el ángulo de la primera raíz φ₀ = θ / n.',
                    'Suma el incremento constante 360°/n para obtener cada raíz siguiente w₁, w₂, …, wₙ₋₁.',
                  ]}
                  tip="Si unes las n raíces consecutivas en el plano de Argand siempre debe formarse un polígono regular de n lados."
                />
                <StepAccordion steps={rootsData.steps} />
              </>
            ))}

          {s.tab === 'aplicaciones' &&
            (s.appMode === 'rotacion' ? (
              <>
                <svg
                  className="rank-graph"
                  viewBox="0 0 340 280"
                  role="img"
                  aria-label="Rotación y escalado de un cuadrado multiplicando sus vértices por un número complejo."
                >
                  <path
                    d="M 20 140 H 320 M 170 15 V 265"
                    stroke="#b7c4cc"
                    strokeWidth="1.2"
                    fill="none"
                  />
                  <polygon
                    points={rotData.base
                      .map(([x, y]) => `${170 + x * 42},${140 - y * 42}`)
                      .join(' ')}
                    fill="#eff3f5"
                    stroke="#9aaab5"
                    strokeDasharray="4 4"
                  />
                  <polygon
                    points={rotData.transformed
                      .map(([x, y]) => `${170 + x * 42},${140 - y * 42}`)
                      .join(' ')}
                    fill="#dbeaf2"
                    stroke="#176184"
                    strokeWidth="2"
                  />
                </svg>
                <Result
                  label="Multiplicación compleja en gráficos 2D"
                  math={`w = ${s.rotScale}\\,e^{i\\,${s.rotAngle}^{\\circ}} \\approx ${(s.rotScale * rotData.cos).toFixed(3)} ${rotData.sin < 0 ? '-' : '+'} ${Math.abs(s.rotScale * rotData.sin).toFixed(3)}i`}
                >
                  <p className="result-footnote">
                    Cada vértice z del objeto se rota θ = {s.rotAngle}° y se escala por s ={' '}
                    {s.rotScale} mediante z′ = w · z.
                  </p>
                </Result>
                <StudyGuide
                  title="Rotar y escalar puntos 2D con números complejos"
                  summary="Multiplicar un punto z = x + yi por w = s·e^(iθ) gira el punto un ángulo θ y multiplica su distancia al origen por s."
                  formula="z' = w \cdot z = s(\cos\theta + i\sin\theta)(x + yi)"
                  steps={[
                    'Representa cada vértice (x, y) de la figura como el número complejo z = x + yi.',
                    'Construye el factor de transformación w = s(cos θ + i sen θ).',
                    'Multiplica w · z para cada vértice y lee las nuevas coordenadas (x′, y′) de su parte real e imaginaria.',
                  ]}
                  tip="Esto equivale exactamente a multiplicar por una matriz de rotación 2×2 escalada por s."
                />
                <StepAccordion
                  title="Transformación vértice por vértice"
                  steps={[
                    {
                      title: 'Construimos el número complejo de rotación y escala',
                      math: [
                        `w = ${s.rotScale}(\\cos ${s.rotAngle}^{\\circ} + i\\sin ${s.rotAngle}^{\\circ}) \\approx ${(s.rotScale * rotData.cos).toFixed(3)} ${rotData.sin < 0 ? '-' : '+'} ${Math.abs(s.rotScale * rotData.sin).toFixed(3)}i`,
                      ],
                    },
                    {
                      title: 'Multiplicamos w por cada vértice del cuadrado',
                      math: rotData.base.map(([x, y], idx) => {
                        const [nx, ny] = rotData.transformed[idx];
                        return `z'_{${idx + 1}} = w(${x} + ${y}i) \\approx ${nx.toFixed(2)} ${ny < 0 ? '-' : '+'} ${Math.abs(ny).toFixed(2)}i`;
                      }),
                      tone: 'result',
                    },
                  ]}
                />
              </>
            ) : (
              <>
                <SignalVisual
                  amp1={s.signalAmp1}
                  phase1={s.signalPhase1}
                  amp2={s.signalAmp2}
                  phase2={s.signalPhase2}
                />
                <Result
                  label="Suma de señales mediante fasores complejos (aproximada)"
                  math={`Z_{\\text{total}} = Z_{1} + Z_{2} \\approx ${signalSum.amp.toFixed(3)}\\,e^{i\\,(${signalSum.phase.toFixed(1)}^{\\circ})}`}
                >
                  <div className="result-metrics">
                    <span>
                      Amplitud resultante <strong>{signalSum.amp.toFixed(3)}</strong>
                    </span>
                    <span>
                      Fase resultante <strong>{signalSum.phase.toFixed(1)}°</strong>
                    </span>
                  </div>
                  <p className="result-footnote">
                    En procesamiento de señales, sumar dos ondas de la misma frecuencia equivale a
                    sumar sus números complejos asociados.
                  </p>
                </Result>
                <StudyGuide
                  title="Sumar dos señales sinusoidales usando fasores"
                  summary="Los fasores reemplazan identidades trigonométricas largas por una simple suma de números complejos en forma binómica."
                  formula="A\cos(\omega t + \phi) \longleftrightarrow Z = A e^{i\phi} = A\cos\phi + iA\sin\phi"
                  steps={[
                    'Convierte cada onda Aᵢ cos(ωt + φᵢ) a su fasor complejo Zᵢ = Aᵢ cos(φᵢ) + i Aᵢ sen(φᵢ).',
                    'Suma las partes reales entre sí y las partes imaginarias entre sí para obtener Z = Z₁ + Z₂.',
                    'Recupera la onda resultante con amplitud A = |Z| y fase φ = Arg(Z).',
                  ]}
                  tip="Este método requiere que ambas señales tengan la misma frecuencia angular ω."
                />
                <StepAccordion
                  title="Cálculo paso a paso con fasores"
                  steps={[
                    {
                      title: 'Convertimos cada señal a forma binómica',
                      math: [
                        (() => {
                          const r = s.signalAmp1 * Math.cos((s.signalPhase1 * Math.PI) / 180);
                          const im = s.signalAmp1 * Math.sin((s.signalPhase1 * Math.PI) / 180);
                          return `Z_{1} = ${s.signalAmp1} e^{i(${s.signalPhase1}^{\\circ})} \\approx ${r.toFixed(3)} ${im < 0 ? '-' : '+'} ${Math.abs(im).toFixed(3)}i`;
                        })(),
                        (() => {
                          const r = s.signalAmp2 * Math.cos((s.signalPhase2 * Math.PI) / 180);
                          const im = s.signalAmp2 * Math.sin((s.signalPhase2 * Math.PI) / 180);
                          return `Z_{2} = ${s.signalAmp2} e^{i(${s.signalPhase2}^{\\circ})} \\approx ${r.toFixed(3)} ${im < 0 ? '-' : '+'} ${Math.abs(im).toFixed(3)}i`;
                        })(),
                      ],
                    },
                    {
                      title: 'Sumamos los fasores y regresamos a amplitud y fase',
                      math: [
                        `Z_{\\text{total}} \\approx ${signalSum.re.toFixed(3)} ${signalSum.im < 0 ? '-' : '+'} ${Math.abs(signalSum.im).toFixed(3)}i`,
                        `A = |Z_{\\text{total}}| \\approx ${signalSum.amp.toFixed(3)},\\qquad \\phi = \\operatorname{Arg}(Z_{\\text{total}}) \\approx ${signalSum.phase.toFixed(1)}^{\\circ}`,
                      ],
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
