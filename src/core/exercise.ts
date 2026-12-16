import type { RouteId } from './share';

export interface MatricesState {
  tab: 'operaciones' | 'reduccion' | 'determinantes' | 'hill';
  binaryOp: 'suma' | 'resta' | 'producto' | 'escalar' | 'transpuesta';
  singleOp: 'escalonada' | 'gauss' | 'inversa-identidad' | 'inversa' | 'elementales';
  detMethod: 'cofactores' | 'sarrus' | 'volumen';
  matrixA: string[][];
  matrixB: string[][];
  scalar: string;
  detGrid: string[][];
  hillKey: string[][];
  hillText: string;
  hillMode: 'cifrar' | 'descifrar';
}

export interface PageRankState {
  links: boolean[][];
  iterations: number;
}

export interface SistemasState {
  tab: 'gauss' | 'cramer' | 'pagerank';
  selGrid: string[][];
  cramerGrid: string[][];
  pageRank: PageRankState;
}

export interface InduccionState {
  tab: 'induccion' | 'sumatorias' | 'binomio' | 'recurrencias';
  template: 'suma-n' | 'suma-cuadrados' | 'suma-impares' | 'potencias-dos' | 'divisible-3';
  checkN: number;
  sumKind: 'sumatoria' | 'productoria';
  sumFormula: 'k' | 'k2' | 'k3' | '2k-1' | '2k';
  sumStart: number;
  sumEnd: number;
  binomA: string;
  binomB: string;
  binomN: number;
  recurrence: 'hanoi' | 'fibonacci';
  recurrenceN: number;
}

export interface ComplejosState {
  tab: 'aritmetica' | 'polar' | 'raices' | 'aplicaciones';
  op: 'suma' | 'resta' | 'producto' | 'division';
  z1: [string, string];
  z2: [string, string];
  powerN: number;
  rootN: number;
  appMode: 'rotacion' | 'senales';
  rotAngle: number;
  rotScale: number;
  signalAmp1: number;
  signalPhase1: number;
  signalAmp2: number;
  signalPhase2: number;
}

export interface PolinomiosState {
  tab: 'division' | 'euclides' | 'raices' | 'aplicaciones';
  divMode: 'larga' | 'sintetica';
  polyP: string[];
  polyD: string[];
  ruffiniC: string;
  appMode: 'interpolacion' | 'newton';
  points: [string, string][];
  evalX: string;
  newtonX0: string;
  newtonSteps: number;
}

export interface Exercises {
  matrices: MatricesState;
  sistemas: SistemasState;
  induccion: InduccionState;
  complejos: ComplejosState;
  polinomios: PolinomiosState;
}

export type ExerciseRoute = keyof Exercises;

export interface ModuleProps {
  initialState?: unknown;
  onStateChange: (state: unknown) => void;
}

export const DEFAULT_RANK: PageRankState = {
  links: [
    [false, true, true, false],
    [false, false, true, false],
    [true, false, false, false],
    [false, false, true, false],
  ],
  iterations: 1,
};

export const DEFAULTS: Exercises = {
  matrices: {
    tab: 'operaciones',
    binaryOp: 'producto',
    singleOp: 'gauss',
    detMethod: 'cofactores',
    matrixA: [
      ['2', '1'],
      ['0', '3'],
    ],
    matrixB: [
      ['1', '-1'],
      ['4', '2'],
    ],
    scalar: '3',
    detGrid: [
      ['2', '1', '0'],
      ['0', '3', '1'],
      ['1', '0', '2'],
    ],
    hillKey: [
      ['3', '3'],
      ['2', '5'],
    ],
    hillText: 'HOLA',
    hillMode: 'cifrar',
  },
  sistemas: {
    tab: 'gauss',
    selGrid: [
      ['1', '1', '2', '9'],
      ['2', '4', '-3', '1'],
      ['3', '6', '-5', '0'],
    ],
    cramerGrid: [
      ['2', '1', '-1', '8'],
      ['-3', '-1', '2', '-11'],
      ['-2', '1', '2', '-3'],
    ],
    pageRank: DEFAULT_RANK,
  },
  induccion: {
    tab: 'induccion',
    template: 'suma-n',
    checkN: 5,
    sumKind: 'sumatoria',
    sumFormula: 'k2',
    sumStart: 1,
    sumEnd: 5,
    binomA: 'x',
    binomB: '2',
    binomN: 4,
    recurrence: 'hanoi',
    recurrenceN: 4,
  },
  complejos: {
    tab: 'aritmetica',
    op: 'producto',
    z1: ['3', '2'],
    z2: ['1', '-4'],
    powerN: 4,
    rootN: 4,
    appMode: 'rotacion',
    rotAngle: 45,
    rotScale: 1,
    signalAmp1: 2,
    signalPhase1: 0,
    signalAmp2: 1.5,
    signalPhase2: 60,
  },
  polinomios: {
    tab: 'division',
    divMode: 'larga',
    polyP: ['1', '-3', '-4', '12'],
    polyD: ['1', '-2'],
    ruffiniC: '2',
    appMode: 'interpolacion',
    points: [
      ['0', '1'],
      ['2', '5'],
      ['4', '3'],
    ],
    evalX: '1',
    newtonX0: '3',
    newtonSteps: 4,
  },
};

const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const cell = (v: unknown): v is string => typeof v === 'string' && v.length <= 32;
const grid = (v: unknown, minCols = 2, maxSize = 5): v is string[][] =>
  Array.isArray(v) &&
  v.length >= 2 &&
  v.length <= maxSize &&
  v.every(
    (row) =>
      Array.isArray(row) &&
      row.length >= minCols &&
      row.length <= maxSize + 1 &&
      row.length === v[0].length &&
      row.every(cell),
  );
const pair = (v: unknown): v is [string, string] =>
  Array.isArray(v) && v.length === 2 && cell(v[0]) && cell(v[1]);
const tab = (v: unknown, allowed: string[]) => typeof v === 'string' && allowed.includes(v);
const between = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const intBetween = (value: unknown, min: number, max: number): value is number =>
  between(value, min, max) && Number.isInteger(value);

function validPageRank(value: unknown) {
  return (
    object(value) &&
    intBetween(value.iterations, 0, 20) &&
    Array.isArray(value.links) &&
    value.links.length === 4 &&
    value.links.every(
      (row, i) =>
        Array.isArray(row) &&
        row.length === 4 &&
        row.every((link, j) => typeof link === 'boolean' && (i !== j || !link)),
    )
  );
}

export const isExerciseRoute = (route: RouteId): route is ExerciseRoute =>
  Object.prototype.hasOwnProperty.call(DEFAULTS, route);

/** Valida enlaces y borradores antes de usarlos como datos de un ejercicio. */
export function validateExercise(route: RouteId, input: unknown): boolean {
  if (!isExerciseRoute(route) || !object(input)) return false;
  if (route === 'matrices') {
    return (
      tab(input.tab, ['operaciones', 'reduccion', 'determinantes', 'hill']) &&
      tab(input.binaryOp, ['suma', 'resta', 'producto', 'escalar', 'transpuesta']) &&
      tab(input.singleOp, ['escalonada', 'gauss', 'inversa-identidad', 'inversa', 'elementales']) &&
      tab(input.detMethod, ['cofactores', 'sarrus', 'volumen']) &&
      grid(input.matrixA, 2, 4) &&
      grid(input.matrixB, 2, 4) &&
      cell(input.scalar) &&
      grid(input.detGrid, 2, 4) &&
      grid(input.hillKey, 2, 3) &&
      input.hillKey.length === input.hillKey[0].length &&
      typeof input.hillText === 'string' &&
      input.hillText.length <= 48 &&
      tab(input.hillMode, ['cifrar', 'descifrar'])
    );
  }
  if (route === 'sistemas') {
    return (
      tab(input.tab, ['gauss', 'cramer', 'pagerank']) &&
      grid(input.selGrid, 3, 4) &&
      grid(input.cramerGrid, 3, 4) &&
      validPageRank(input.pageRank)
    );
  }
  if (route === 'induccion') {
    return (
      tab(input.tab, ['induccion', 'sumatorias', 'binomio', 'recurrencias']) &&
      tab(input.template, [
        'suma-n',
        'suma-cuadrados',
        'suma-impares',
        'potencias-dos',
        'divisible-3',
      ]) &&
      intBetween(input.checkN, 1, 30) &&
      tab(input.sumKind, ['sumatoria', 'productoria']) &&
      tab(input.sumFormula, ['k', 'k2', 'k3', '2k-1', '2k']) &&
      intBetween(input.sumStart, 1, 15) &&
      intBetween(input.sumEnd, 1, 20) &&
      cell(input.binomA) &&
      cell(input.binomB) &&
      intBetween(input.binomN, 0, 10) &&
      tab(input.recurrence, ['hanoi', 'fibonacci']) &&
      intBetween(input.recurrenceN, 1, 20)
    );
  }
  if (route === 'complejos') {
    return (
      tab(input.tab, ['aritmetica', 'polar', 'raices', 'aplicaciones']) &&
      tab(input.op, ['suma', 'resta', 'producto', 'division']) &&
      pair(input.z1) &&
      pair(input.z2) &&
      intBetween(input.powerN, -8, 12) &&
      intBetween(input.rootN, 2, 12) &&
      tab(input.appMode, ['rotacion', 'senales']) &&
      between(input.rotAngle, -180, 180) &&
      between(input.rotScale, 0.25, 2.5) &&
      between(input.signalAmp1, 0.5, 4) &&
      between(input.signalPhase1, -180, 180) &&
      between(input.signalAmp2, 0.5, 4) &&
      between(input.signalPhase2, -180, 180)
    );
  }
  return (
    tab(input.tab, ['division', 'euclides', 'raices', 'aplicaciones']) &&
    tab(input.divMode, ['larga', 'sintetica']) &&
    Array.isArray(input.polyP) &&
    input.polyP.length >= 2 &&
    input.polyP.length <= 7 &&
    input.polyP.every(cell) &&
    Array.isArray(input.polyD) &&
    input.polyD.length >= 2 &&
    input.polyD.length <= 6 &&
    input.polyD.every(cell) &&
    cell(input.ruffiniC) &&
    tab(input.appMode, ['interpolacion', 'newton']) &&
    Array.isArray(input.points) &&
    input.points.length >= 2 &&
    input.points.length <= 4 &&
    input.points.every(pair) &&
    cell(input.evalX) &&
    cell(input.newtonX0) &&
    intBetween(input.newtonSteps, 1, 10)
  );
}

export function useExercise<R extends ExerciseRoute>(
  route: R,
  props: ModuleProps,
): [Exercises[R], (patch: Partial<Exercises[R]>) => void] {
  const state = (props.initialState ?? DEFAULTS[route]) as Exercises[R];
  return [state, (patch) => props.onStateChange({ ...state, ...patch })];
}

export function readDrafts(): Record<string, unknown> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('algebrapy:drafts:v1') ?? '{}');
    if (!object(stored)) return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([route, state]) => validateExercise(route as RouteId, state)),
    );
  } catch {
    return {};
  }
}

const cleanCell = (value: string) => value.replace(/\s+/g, '');
const cleanGrid = (values: string[][]) => values.map((row) => row.map(cleanCell));

/** Guarda los datos visibles y usa los valores iniciales de las demás pestañas. */
export function reportExerciseState(route: ExerciseRoute, states: Exercises) {
  if (route === 'matrices') {
    const s = states.matrices;
    return {
      ...DEFAULTS.matrices,
      tab: s.tab,
      binaryOp: s.binaryOp,
      singleOp: s.singleOp,
      detMethod: s.detMethod,
      matrixA: cleanGrid(s.matrixA),
      matrixB: cleanGrid(s.matrixB),
      scalar: cleanCell(s.scalar),
      detGrid: cleanGrid(s.detGrid),
      hillKey: cleanGrid(s.hillKey),
      hillText: s.hillText.trim(),
      hillMode: s.hillMode,
    };
  }
  if (route === 'sistemas') {
    const s = states.sistemas;
    return {
      ...DEFAULTS.sistemas,
      tab: s.tab,
      selGrid: s.tab === 'gauss' ? cleanGrid(s.selGrid) : DEFAULTS.sistemas.selGrid,
      cramerGrid: s.tab === 'cramer' ? cleanGrid(s.cramerGrid) : DEFAULTS.sistemas.cramerGrid,
      pageRank: s.tab === 'pagerank' ? s.pageRank : DEFAULTS.sistemas.pageRank,
    };
  }
  if (route === 'induccion') {
    return { ...states.induccion };
  }
  if (route === 'complejos') {
    const s = states.complejos;
    return {
      ...s,
      z1: [cleanCell(s.z1[0]), cleanCell(s.z1[1])] as [string, string],
      z2: [cleanCell(s.z2[0]), cleanCell(s.z2[1])] as [string, string],
    };
  }
  const s = states.polinomios;
  return {
    ...s,
    polyP: s.polyP.map(cleanCell),
    polyD: s.polyD.map(cleanCell),
    ruffiniC: cleanCell(s.ruffiniC),
    points: s.points.map(([x, y]) => [cleanCell(x), cleanCell(y)] as [string, string]),
    evalX: cleanCell(s.evalX),
    newtonX0: cleanCell(s.newtonX0),
  };
}
