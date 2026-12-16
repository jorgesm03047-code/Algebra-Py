import { useEffect, useId, useRef, useState } from 'react';
import type { Matrix } from '../../core/matrix';
import type { Poly } from '../../core/polynomial';
import type { Rational } from '../../core/rational';

export interface GeoGebraCommand {
  expr: string;
  objectName?: string;
  color?: [number, number, number];
  caption?: string;
}

interface GgbApi {
  reset: () => void;
  evalCommand: (cmd: string) => boolean;
  setColor: (name: string, r: number, g: number, b: number) => void;
  setCaption?: (name: string, caption: string) => void;
  setLabelVisible?: (name: string, visible: boolean) => void;
  setCoordSystem?: (xmin: number, xmax: number, ymin: number, ymax: number) => void;
}

interface GgbWindow extends Window {
  GGBApplet?: new (
    params: Record<string, unknown>,
    preferHtml5: boolean,
  ) => {
    inject: (elementId: string) => void;
  };
}

let scriptPromise: Promise<void> | null = null;

function loadGeoGebraScript(): Promise<void> {
  const w = window as GgbWindow;
  if (w.GGBApplet) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.geogebra.org/apps/deployggb.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('No se pudo cargar GeoGebra.')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://www.geogebra.org/apps/deployggb.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('No se pudo cargar GeoGebra.'));
    };
    document.head.append(script);
  });

  return scriptPromise;
}

const fmt = (n: number) => Number(n.toFixed(4)).toString();

/** Comandos de GeoGebra 2D para vectores columna y el paralelogramo que generan. */
export function buildVectorCommands2D(
  v1: [number, number],
  v2: [number, number],
): GeoGebraCommand[] {
  const [x1, y1] = v1;
  const [x2, y2] = v2;
  return [
    { expr: 'O = (0, 0)', objectName: 'O', color: [28, 52, 67] },
    { expr: `A = (${fmt(x1)}, ${fmt(y1)})`, objectName: 'A', color: [20, 87, 121] },
    { expr: `B = (${fmt(x2)}, ${fmt(y2)})`, objectName: 'B', color: [220, 131, 7] },
    { expr: `C = (${fmt(x1 + x2)}, ${fmt(y1 + y2)})`, objectName: 'C', color: [82, 118, 140] },
    { expr: 'P = Polygon(O, A, C, B)', objectName: 'P', color: [20, 87, 121] },
    { expr: 'u = Vector(O, A)', objectName: 'u', color: [20, 87, 121] },
    { expr: 'v = Vector(O, B)', objectName: 'v', color: [220, 131, 7] },
  ];
}

/** Comandos de GeoGebra 3D para tres vectores columna y su paralelepípedo. */
export function buildVectorCommands3D(
  v1: [number, number, number],
  v2: [number, number, number],
  v3: [number, number, number],
): GeoGebraCommand[] {
  const [x1, y1, z1] = v1;
  const [x2, y2, z2] = v2;
  const [x3, y3, z3] = v3;
  return [
    { expr: 'O = (0, 0, 0)', objectName: 'O', color: [28, 52, 67] },
    { expr: `A = (${fmt(x1)}, ${fmt(y1)}, ${fmt(z1)})`, objectName: 'A', color: [20, 87, 121] },
    { expr: `B = (${fmt(x2)}, ${fmt(y2)}, ${fmt(z2)})`, objectName: 'B', color: [220, 131, 7] },
    { expr: `C = (${fmt(x3)}, ${fmt(y3)}, ${fmt(z3)})`, objectName: 'C', color: [27, 122, 82] },
    {
      expr: `AB = (${fmt(x1 + x2)}, ${fmt(y1 + y2)}, ${fmt(z1 + z2)})`,
      objectName: 'AB',
      color: [82, 118, 140],
    },
    { expr: 'Base = Polygon(O, A, AB, B)', objectName: 'Base', color: [20, 87, 121] },
    { expr: 'Vol = Prism(Base, C)', objectName: 'Vol', color: [20, 87, 121] },
    { expr: 'u = Vector(O, A)', objectName: 'u', color: [20, 87, 121] },
    { expr: 'v = Vector(O, B)', objectName: 'v', color: [220, 131, 7] },
    { expr: 'w = Vector(O, C)', objectName: 'w', color: [27, 122, 82] },
  ];
}

const LINE_COLORS: [number, number, number][] = [
  [20, 87, 121],
  [220, 131, 7],
  [27, 122, 82],
  [139, 81, 0],
];

/** Comandos de GeoGebra 2D/3D para rectas o planos de un sistema lineal [A | b]. */
export function buildSystemCommands(
  aug: Matrix,
  uniqueSolution?: Rational[],
): { mode: '2d' | '3d'; commands: GeoGebraCommand[] } | null {
  if (!aug.length) return null;
  const unknowns = aug[0].length - 1;
  if (unknowns !== 2 && unknowns !== 3) return null;

  const vars = unknowns === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  const commands: GeoGebraCommand[] = [];

  aug.forEach((row, idx) => {
    const coefs = row.slice(0, unknowns);
    if (coefs.every((c) => c.isZero())) return;
    const rhs = row[unknowns].toNumber();
    const lhs = coefs.map((c, j) => `(${fmt(c.toNumber())})*${vars[j]}`).join(' + ');
    const name = `eq${idx + 1}`;
    commands.push({
      expr: `${name}: ${lhs} = ${fmt(rhs)}`,
      objectName: name,
      color: LINE_COLORS[idx % LINE_COLORS.length],
    });
  });

  if (uniqueSolution && uniqueSolution.length === unknowns) {
    const coords = uniqueSolution.map((v) => fmt(v.toNumber())).join(', ');
    commands.push({
      expr: `S = (${coords})`,
      objectName: 'S',
      color: [172, 48, 41],
    });
  }

  return { mode: unknowns === 2 ? '2d' : '3d', commands };
}

/** Comandos de GeoGebra 2D para graficar un polinomio, puntos y aproximación destacada. */
export function buildPolyCommands(
  poly: Poly,
  points: [number, number][] = [],
  highlightX?: number,
): GeoGebraCommand[] {
  const terms: string[] = [];
  for (let d = poly.degree; d >= 0; d--) {
    const c = poly.coefs[d]?.toNumber() ?? 0;
    if (Math.abs(c) < 1e-12) continue;
    const part = d === 0 ? fmt(c) : d === 1 ? `(${fmt(c)})*x` : `(${fmt(c)})*x^${d}`;
    terms.push(part);
  }
  const expr = terms.length ? terms.join(' + ') : '0';
  const commands: GeoGebraCommand[] = [
    { expr: `P(x) = ${expr}`, objectName: 'P', color: [20, 87, 121] },
  ];
  points.forEach(([x, y], idx) => {
    const name = `A_${idx + 1}`;
    commands.push({
      expr: `${name} = (${fmt(x)}, ${fmt(y)})`,
      objectName: name,
      color: [220, 131, 7],
    });
  });
  if (highlightX !== undefined && Number.isFinite(highlightX)) {
    const hy = poly.evaluateNumber(highlightX);
    if (Number.isFinite(hy)) {
      commands.push({
        expr: `R = (${fmt(highlightX)}, ${fmt(hy)})`,
        objectName: 'R',
        color: [27, 122, 82],
      });
    }
  }
  return commands;
}

function applyCommands(api: GgbApi, commands: GeoGebraCommand[]) {
  api.reset();
  for (const cmd of commands) {
    api.evalCommand(cmd.expr);
    if (cmd.objectName && cmd.color) {
      const [r, g, b] = cmd.color;
      api.setColor(cmd.objectName, r, g, b);
    }
  }
}

export function GeoGebraCanvas({
  mode,
  commands,
  height = 380,
}: {
  mode: '2d' | '3d';
  commands: GeoGebraCommand[];
  height?: number;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const containerId = `ggb-${rawId}`;
  const appletId = `ggbApi${rawId}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<GgbApi | null>(null);
  const commandsRef = useRef(commands);
  commandsRef.current = commands;

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    apiRef.current = null;

    loadGeoGebraScript()
      .then(() => {
        if (cancelled) return;
        const w = window as GgbWindow;
        if (!w.GGBApplet || !wrapRef.current) {
          setStatus('error');
          return;
        }
        const width = Math.max(300, Math.floor(wrapRef.current.clientWidth || 560));
        const applet = new w.GGBApplet(
          {
            id: appletId,
            appName: mode === '3d' ? '3d' : 'graphing',
            width,
            height,
            showToolBar: false,
            showAlgebraInput: false,
            showMenuBar: false,
            showResetIcon: true,
            enableRightClick: false,
            enableLabelDrags: true,
            enableShiftDragZoom: true,
            showZoomButtons: true,
            borderColor: '#e4e9ed',
            language: 'es',
            appletOnLoad: (api: GgbApi) => {
              if (cancelled) return;
              apiRef.current = api;
              applyCommands(api, commandsRef.current);
              setStatus('ready');
            },
          },
          true,
        );
        applet.inject(containerId);
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      apiRef.current = null;
    };
  }, [mode, height, containerId, appletId]);

  useEffect(() => {
    if (status === 'ready' && apiRef.current) {
      applyCommands(apiRef.current, commands);
    }
  }, [commands, status]);

  return (
    <div className="ggb-canvas-wrap" ref={wrapRef}>
      {status === 'loading' && (
        <div className="ggb-status" role="status">
          Cargando GeoGebra {mode === '3d' ? '3D' : '2D'}…
        </div>
      )}
      {status === 'error' && (
        <div className="ggb-status ggb-error" role="status">
          No se pudo conectar con GeoGebra. Verifica tu conexión a internet para usar esta vista.
        </div>
      )}
      <div id={containerId} className="ggb-mount" />
    </div>
  );
}

export function GeoGebraOnDemand({
  mode,
  commands,
  label,
  caption,
}: {
  mode: '2d' | '3d';
  commands: GeoGebraCommand[];
  label: string;
  caption?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="ggb-shell" aria-label={label}>
      <div className="ggb-bar">
        <div className="ggb-bar-copy">
          <strong>{label}</strong>
          {caption && <span>{caption}</span>}
        </div>
        <button
          type="button"
          className={`btn btn-sm ${open ? 'btn-outline' : 'btn-primary'}`}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Ocultar GeoGebra' : `Abrir GeoGebra ${mode === '3d' ? '3D' : '2D'}`}
        </button>
      </div>
      {open && <GeoGebraCanvas mode={mode} commands={commands} />}
    </section>
  );
}
