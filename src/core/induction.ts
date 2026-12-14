import type { InduccionState } from './exercise';
import type { Step } from './types';

export interface InductionProof {
  title: string;
  statementLatex: string;
  checkLatex: string;
  steps: Step[];
}

/** Genera la demostración completa por inducción y verifica el caso numérico n. */
export function buildInductionProof(
  template: InduccionState['template'],
  n: number,
): InductionProof {
  const bigN = BigInt(n);

  if (template === 'suma-n') {
    const lhs = (bigN * (bigN + 1n)) / 2n;
    return {
      title: 'Suma de los primeros n naturales',
      statementLatex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}',
      checkLatex: `\\text{Para } n = ${n}:\\quad 1 + 2 + \\cdots + ${n} = ${lhs} = \\frac{${n}(${n + 1})}{2}`,
      steps: [
        {
          title: 'Paso 1: Caso base (n = 1)',
          detail: 'Comprobamos que ambos lados coinciden cuando n = 1.',
          math: ['\\text{Izquierda: } 1,\\qquad \\text{Derecha: } \\frac{1(1+1)}{2} = 1'],
        },
        {
          title: 'Paso 2: Hipótesis inductiva',
          detail: 'Suponemos que la igualdad se cumple para un entero positivo arbitrario k.',
          math: ['1 + 2 + \\cdots + k = \\frac{k(k+1)}{2}'],
        },
        {
          title: 'Paso 3: Paso inductivo (demostrar para k + 1)',
          detail: 'Sumamos k + 1 a ambos lados y factorizamos el término común.',
          math: [
            '\\sum_{i=1}^{k+1} i = \\frac{k(k+1)}{2} + (k+1) = (k+1)\\left(\\frac{k}{2} + 1\\right) = \\frac{(k+1)(k+2)}{2}',
          ],
          tone: 'result',
        },
      ],
    };
  }

  if (template === 'suma-cuadrados') {
    const lhs = (bigN * (bigN + 1n) * (2n * bigN + 1n)) / 6n;
    return {
      title: 'Suma de los primeros n cuadrados',
      statementLatex: '\\sum_{i=1}^{n} i^{2} = \\frac{n(n+1)(2n+1)}{6}',
      checkLatex: `\\text{Para } n = ${n}:\\quad 1^{2} + 2^{2} + \\cdots + ${n}^{2} = ${lhs}`,
      steps: [
        {
          title: 'Paso 1: Caso base (n = 1)',
          math: ['1^{2} = 1 = \\frac{1(2)(3)}{6}'],
        },
        {
          title: 'Paso 2: Hipótesis inductiva',
          math: ['\\sum_{i=1}^{k} i^{2} = \\frac{k(k+1)(2k+1)}{6}'],
        },
        {
          title: 'Paso 3: Paso inductivo (k → k + 1)',
          detail: 'Sumamos (k + 1)² y factorizamos (k + 1) sobre el denominador común 6.',
          math: [
            '\\frac{k(k+1)(2k+1)}{6} + (k+1)^{2} = \\frac{(k+1)(2k^{2} + 7k + 6)}{6} = \\frac{(k+1)(k+2)(2k+3)}{6}',
          ],
          tone: 'result',
        },
      ],
    };
  }

  if (template === 'suma-impares') {
    const lhs = bigN * bigN;
    return {
      title: 'Suma de los primeros n números impares',
      statementLatex: '\\sum_{i=1}^{n} (2i - 1) = n^{2}',
      checkLatex: `\\text{Para } n = ${n}:\\quad 1 + 3 + \\cdots + ${2 * n - 1} = ${lhs} = ${n}^{2}`,
      steps: [
        {
          title: 'Paso 1: Caso base (n = 1)',
          math: ['2(1) - 1 = 1 = 1^{2}'],
        },
        {
          title: 'Paso 2: Hipótesis inductiva',
          math: ['\\sum_{i=1}^{k} (2i - 1) = k^{2}'],
        },
        {
          title: 'Paso 3: Paso inductivo (k → k + 1)',
          detail: 'Al añadir el siguiente impar 2k + 1 aparece el trinomio cuadrado perfecto.',
          math: ['k^{2} + (2(k+1) - 1) = k^{2} + 2k + 1 = (k+1)^{2}'],
          tone: 'result',
        },
      ],
    };
  }

  if (template === 'potencias-dos') {
    const lhs = (1n << BigInt(n + 1)) - 1n;
    return {
      title: 'Suma geométrica de potencias de 2',
      statementLatex: '\\sum_{i=0}^{n} 2^{i} = 2^{n+1} - 1',
      checkLatex: `\\text{Para } n = ${n}:\\quad 1 + 2 + \\cdots + 2^{${n}} = ${lhs} = 2^{${n + 1}} - 1`,
      steps: [
        {
          title: 'Paso 1: Caso base (n = 0)',
          math: ['2^{0} = 1 = 2^{1} - 1'],
        },
        {
          title: 'Paso 2: Hipótesis inductiva',
          math: ['\\sum_{i=0}^{k} 2^{i} = 2^{k+1} - 1'],
        },
        {
          title: 'Paso 3: Paso inductivo (k → k + 1)',
          detail: 'Sumamos 2^(k+1) y agrupamos las dos potencias iguales.',
          math: ['(2^{k+1} - 1) + 2^{k+1} = 2 \\cdot 2^{k+1} - 1 = 2^{k+2} - 1'],
          tone: 'result',
        },
      ],
    };
  }

  const val = bigN * bigN * bigN - bigN;
  return {
    title: 'Divisibilidad por 3',
    statementLatex: '3 \\mid (n^{3} - n)\\quad \\forall\\, n \\in \\mathbb{N}',
    checkLatex: `\\text{Para } n = ${n}:\\quad ${n}^{3} - ${n} = ${val} = 3 \\cdot ${val / 3n}`,
    steps: [
      {
        title: 'Paso 1: Caso base (n = 1)',
        math: ['1^{3} - 1 = 0 = 3 \\cdot 0'],
      },
      {
        title: 'Paso 2: Hipótesis inductiva',
        detail: 'Suponemos que existe un entero m tal que k³ − k = 3m.',
        math: ['k^{3} - k = 3m'],
      },
      {
        title: 'Paso 3: Paso inductivo (k → k + 1)',
        detail: 'Expandimos (k + 1)³ − (k + 1) y sustituimos la hipótesis inductiva.',
        math: [
          '(k+1)^{3} - (k+1) = (k^{3} - k) + 3k^{2} + 3k = 3m + 3(k^{2} + k) = 3(m + k^{2} + k)',
        ],
        tone: 'result',
      },
    ],
  };
}

/** Evalúa una sumatoria o productoria exacta con aritmética entera BigInt. */
export function evaluateSeries(
  kind: 'sumatoria' | 'productoria',
  formula: InduccionState['sumFormula'],
  start: number,
  end: number,
): {
  valid: boolean;
  error?: string;
  notationLatex: string;
  terms: bigint[];
  value: bigint;
  steps: Step[];
} {
  if (start > end) {
    return {
      valid: false,
      error: 'El límite inferior debe ser menor o igual que el límite superior.',
      notationLatex: '',
      terms: [],
      value: 0n,
      steps: [],
    };
  }
  const termExpr: Record<
    InduccionState['sumFormula'],
    { latex: string; fn: (k: bigint) => bigint }
  > = {
    k: { latex: 'k', fn: (k) => k },
    k2: { latex: 'k^{2}', fn: (k) => k * k },
    k3: { latex: 'k^{3}', fn: (k) => k * k * k },
    '2k-1': { latex: '(2k - 1)', fn: (k) => 2n * k - 1n },
    '2k': { latex: '2k', fn: (k) => 2n * k },
  };
  const { latex, fn } = termExpr[formula];
  const terms: bigint[] = [];
  for (let k = start; k <= end; k++) {
    terms.push(fn(BigInt(k)));
  }
  const value =
    kind === 'sumatoria'
      ? terms.reduce((acc, x) => acc + x, 0n)
      : terms.reduce((acc, x) => acc * x, 1n);

  const opSymbol = kind === 'sumatoria' ? '\\sum' : '\\prod';
  const joiner = kind === 'sumatoria' ? ' + ' : ' \\cdot ';
  const notationLatex = `${opSymbol}_{k=${start}}^{${end}} ${latex} = ${value}`;
  const expanded = terms.map((t) => t.toString()).join(joiner);

  return {
    valid: true,
    notationLatex,
    terms,
    value,
    steps: [
      {
        title: 'Evaluamos el término general para cada índice k',
        detail: `Recorremos k desde ${start} hasta ${end}.`,
        math: [`${opSymbol}_{k=${start}}^{${end}} ${latex} = ${expanded}`],
      },
      {
        title:
          kind === 'sumatoria' ? 'Sumamos todos los términos' : 'Multiplicamos todos los factores',
        math: [notationLatex],
        tone: 'result',
      },
    ],
  };
}

/** Calcula el coeficiente binomial C(n, k) de forma exacta. */
export function binomialCoeff(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  const m = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= m; i++) {
    res = (res * BigInt(n - m + i)) / BigInt(i);
  }
  return res;
}

/** Genera las filas 0..n del triángulo de Pascal. */
export function pascalTriangle(n: number): bigint[][] {
  const rows: bigint[][] = [];
  for (let i = 0; i <= n; i++) {
    const row: bigint[] = [];
    for (let j = 0; j <= i; j++) {
      row.push(binomialCoeff(i, j));
    }
    rows.push(row);
  }
  return rows;
}

/** Construye la expansión simbólica del Teorema del Binomio (a + b)^n. */
export function expandBinomial(
  aRaw: string,
  bRaw: string,
  n: number,
): {
  valid: boolean;
  error?: string;
  expansionLatex: string;
  pascal: bigint[][];
  steps: Step[];
} {
  const a = aRaw.trim();
  const b = bRaw.trim();
  if (!a || !b) {
    return {
      valid: false,
      error: 'Escribe ambos términos del binomio (por ejemplo x y 2).',
      expansionLatex: '',
      pascal: [],
      steps: [],
    };
  }
  const pascal = pascalTriangle(n);
  const wrap = (expr: string) => (/^[a-zA-Z0-9]+$/.test(expr) ? expr : `\\left(${expr}\\right)`);
  const aTex = wrap(a);
  const bTex = wrap(b);

  const terms = pascal[n].map((coef, k) => {
    const expA = n - k;
    const expB = k;
    const cPart = coef === 1n && (expA > 0 || expB > 0) ? '' : coef.toString();
    const aPart = expA === 0 ? '' : expA === 1 ? aTex : `${aTex}^{${expA}}`;
    const bPart = expB === 0 ? '' : expB === 1 ? bTex : `${bTex}^{${expB}}`;
    const pieces = [cPart, aPart, bPart].filter(Boolean);
    return pieces.join('\\,');
  });

  const expansionLatex = `\\left(${a} + ${b}\\right)^{${n}} = ${terms.join(' + ')}`;
  const coeffsLatex = pascal[n].map((c, k) => `\\binom{${n}}{${k}} = ${c}`).join(',\\quad ');

  return {
    valid: true,
    expansionLatex,
    pascal,
    steps: [
      {
        title: `Obtenemos la fila ${n} del triángulo de Pascal`,
        detail:
          'Cada coeficiente binomial cuenta las formas de elegir k factores b de un total de n.',
        math: [coeffsLatex],
      },
      {
        title: 'Aplicamos el teorema del binomio',
        detail:
          'Combinamos cada coeficiente con potencias decrecientes del primer término y crecientes del segundo.',
        math: [
          `\\left(a + b\\right)^{${n}} = \\sum_{k=0}^{${n}} \\binom{${n}}{k} a^{${n}-k} b^{k}`,
          expansionLatex,
        ],
        tone: 'result',
      },
    ],
  };
}

export interface HanoiMove {
  disk: number;
  from: 'A' | 'B' | 'C';
  to: 'A' | 'B' | 'C';
}

/** Genera la lista de movimientos óptimos de la Torre de Hanoi (limitada para n ≤ 6). */
export function hanoiMoves(n: number): HanoiMove[] {
  const capped = Math.min(n, 6);
  const moves: HanoiMove[] = [];
  const solve = (k: number, from: 'A' | 'B' | 'C', aux: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C') => {
    if (k === 0) return;
    solve(k - 1, from, to, aux);
    moves.push({ disk: k, from, to });
    solve(k - 1, aux, from, to);
  };
  solve(capped, 'A', 'B', 'C');
  return moves;
}

/** Calcula los primeros n términos de la sucesión de Fibonacci con BigInt. */
export function fibonacciSequence(n: number): bigint[] {
  const seq: bigint[] = [0n, 1n];
  for (let i = 2; i <= n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq.slice(0, n + 1);
}
