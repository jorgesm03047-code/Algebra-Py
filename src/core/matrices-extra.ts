import {
  clone,
  cols,
  determinant,
  identity,
  minor,
  multiply,
  ratLatex,
  RationalRing,
  rows,
  scale,
  subtract,
  transpose,
  detGeneric,
  type Matrix,
} from './matrix';
import { Rational } from './rational';
import type { Step } from './types';

/** Suma dos matrices del mismo tamaño. */
export function addMatrices(a: Matrix, b: Matrix): Matrix {
  return a.map((row, i) => row.map((v, j) => v.add(b[i][j])));
}

/** Clasifica las propiedades estructurales de una matriz real. */
export function classifyMatrix(m: Matrix): string[] {
  const r = rows(m);
  const c = cols(m);
  const tags: string[] = [];
  const allZero = m.every((row) => row.every((v) => v.isZero()));
  if (allZero) tags.push('Nula');
  if (r !== c) {
    tags.push(`Rectangular (${r} × ${c})`);
    return tags;
  }
  tags.push(`Cuadrada (${r} × ${r})`);
  let upper = true;
  let lower = true;
  let symmetric = true;
  let skew = true;
  let isId = true;
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      const v = m[i][j];
      if (i > j && !v.isZero()) upper = false;
      if (i < j && !v.isZero()) lower = false;
      if (!v.equals(m[j][i])) symmetric = false;
      if (!v.equals(m[j][i].neg())) skew = false;
      if (i === j ? !v.isOne() : !v.isZero()) isId = false;
    }
  }
  if (isId) tags.push('Identidad');
  if (upper && lower && !allZero) tags.push('Diagonal');
  else {
    if (upper) tags.push('Triangular superior');
    if (lower) tags.push('Triangular inferior');
  }
  if (symmetric) tags.push('Simétrica');
  if (skew && !allZero) tags.push('Antisimétrica');
  return tags;
}

/** Genera los pasos de suma, resta, escalar, producto o transpuesta. */
export function binaryOperationSteps(
  op: 'suma' | 'resta' | 'producto' | 'escalar' | 'transpuesta',
  a: Matrix,
  b: Matrix,
  scalar: Rational,
): { result: Matrix | null; error?: string; steps: Step[]; label: string } {
  if (op === 'transpuesta') {
    const t = transpose(a);
    const rowMoves = a.map(
      (row, i) =>
        `\\text{Fila } ${i + 1} \\text{ de } A \\to \\text{Columna } ${i + 1} \\text{ de } A^{T}:\\quad (${row.map((v) => v.toLatex()).join(',\\,')})`,
    );
    return {
      result: t,
      label: `A^{T} = ${ratLatex(t)}`,
      steps: [
        {
          title: 'Identificamos las filas de A',
          detail: `A tiene dimensión ${rows(a)}×${cols(a)}, por lo que Aᵀ tendrá dimensión ${cols(a)}×${rows(a)}.`,
          math: [`A = ${ratLatex(a)}`],
        },
        {
          title: 'Convertimos cada fila en columna',
          detail: 'Cada entrada (i, j) pasa a ocupar la posición (j, i).',
          math: rowMoves,
        },
        {
          title: 'Matriz transpuesta resultante',
          math: [`A^{T} = ${ratLatex(t)}`],
          tone: 'result',
        },
      ],
    };
  }
  if (op === 'escalar') {
    const res = scale(a, scalar);
    const entryOps = a.flatMap((row, i) =>
      row.map(
        (v, j) =>
          `(kA)_{${i + 1}${j + 1}} = ${scalar.toLatexParen()} \\cdot ${v.toLatexParen()} = ${res[i][j].toLatex()}`,
      ),
    );
    return {
      result: res,
      label: `${scalar.toLatexParen()} A = ${ratLatex(res)}`,
      steps: [
        {
          title: 'Planteamos el producto por escalar',
          detail: `Multiplicaremos todas las entradas de A por k = ${scalar.toString()}.`,
          math: [`${scalar.toLatexParen()} ${ratLatex(a)}`],
        },
        {
          title: 'Calculamos cada entrada individualmente',
          math: entryOps,
        },
        {
          title: 'Matriz resultante',
          math: [`${scalar.toLatexParen()} A = ${ratLatex(res)}`],
          tone: 'result',
        },
      ],
    };
  }
  if (op === 'suma' || op === 'resta') {
    if (rows(a) !== rows(b) || cols(a) !== cols(b)) {
      return {
        result: null,
        error: `Para ${op === 'suma' ? 'sumar' : 'restar'}, A y B deben tener las mismas dimensiones.`,
        steps: [],
        label: '',
      };
    }
    const res = op === 'suma' ? addMatrices(a, b) : subtract(a, b);
    const sign = op === 'suma' ? '+' : '-';
    const entryOps = a.flatMap((row, i) =>
      row.map(
        (v, j) =>
          `(A ${sign} B)_{${i + 1}${j + 1}} = ${v.toLatex()} ${sign} ${b[i][j].toLatexParen()} = ${res[i][j].toLatex()}`,
      ),
    );
    return {
      result: res,
      label: `A ${sign} B = ${ratLatex(res)}`,
      steps: [
        {
          title: 'Verificamos que ambas matrices tengan el mismo tamaño',
          detail: `Tanto A como B son de ${rows(a)}×${cols(a)}, así que la operación está definida.`,
          math: [`A = ${ratLatex(a)},\\quad B = ${ratLatex(b)}`],
        },
        {
          title: 'Operamos entrada por entrada',
          detail: 'Combinamos los elementos que comparten la misma fila y columna.',
          math: entryOps,
        },
        {
          title: 'Matriz resultante',
          math: [`A ${sign} B = ${ratLatex(res)}`],
          tone: 'result',
        },
      ],
    };
  }
  if (cols(a) !== rows(b)) {
    return {
      result: null,
      error: `El número de columnas de A (${cols(a)}) debe coincidir con el número de filas de B (${rows(b)}).`,
      steps: [],
      label: '',
    };
  }
  const res = multiply(a, b);
  const sampleEntries: string[] = [];
  for (let i = 0; i < rows(res); i++) {
    for (let j = 0; j < cols(res); j++) {
      const terms = a[i]
        .map((v, k) => `${v.toLatexParen()} \\cdot ${b[k][j].toLatexParen()}`)
        .join(' + ');
      sampleEntries.push(`(AB)_{${i + 1}${j + 1}} = ${terms} = ${res[i][j].toLatex()}`);
    }
  }
  return {
    result: res,
    label: `AB = ${ratLatex(res)}`,
    steps: [
      {
        title: 'Verificamos dimensiones compatibles',
        detail: `A es de ${rows(a)}×${cols(a)} y B es de ${rows(b)}×${cols(b)}, por lo que AB será de ${rows(res)}×${cols(res)}.`,
        math: [`A = ${ratLatex(a)},\\quad B = ${ratLatex(b)}`],
      },
      {
        title: 'Calculamos cada entrada como producto punto de fila por columna',
        math: sampleEntries,
      },
      {
        title: 'Matriz producto',
        math: [`AB = ${ratLatex(res)}`],
        tone: 'result',
      },
    ],
  };
}

/** Construye la lista de matrices elementales aplicadas durante la reducción por filas. */
export function elementaryMatrixSteps(input: Matrix): {
  steps: Step[];
  rref: Matrix;
  elementaries: Matrix[];
} {
  const a = clone(input);
  const m = rows(a);
  const n = cols(a);
  const elementaries: Matrix[] = [];
  const steps: Step[] = [
    {
      title: 'Matriz inicial',
      detail:
        'Cada operación elemental por fila equivale a multiplicar por la izquierda por una matriz elemental E.',
      math: [`A = ${ratLatex(a)}`],
    },
  ];

  let r = 0;
  for (let c = 0; c < n && r < m; c++) {
    let p = -1;
    for (let i = r; i < m; i++) {
      if (!a[i][c].isZero()) {
        p = i;
        break;
      }
    }
    if (p === -1) continue;

    if (p !== r) {
      const e = identity(m);
      [e[r], e[p]] = [e[p], e[r]];
      [a[r], a[p]] = [a[p], a[r]];
      elementaries.push(e);
      const idx = elementaries.length;
      steps.push({
        title: `Matriz elemental E${idx}: intercambio de filas`,
        detail: `Intercambiamos la fila ${r + 1} con la fila ${p + 1}.`,
        math: [`E_{${idx}} = ${ratLatex(e)}`, `E_{${idx}} A_{${idx - 1}} = ${ratLatex(a)}`],
      });
    }

    const pv = a[r][c];
    if (!pv.isOne()) {
      const k = pv.inv();
      const e = identity(m);
      e[r][r] = k;
      a[r] = a[r].map((v) => v.mul(k));
      elementaries.push(e);
      const idx = elementaries.length;
      steps.push({
        title: `Matriz elemental E${idx}: escalado de fila`,
        detail: `Multiplicamos la fila ${r + 1} por ${k.toString()}.`,
        math: [`E_{${idx}} = ${ratLatex(e)}`, `E_{${idx}} A_{${idx - 1}} = ${ratLatex(a)}`],
      });
    }

    for (let i = 0; i < m; i++) {
      if (i === r || a[i][c].isZero()) continue;
      const factor = a[i][c].neg();
      const e = identity(m);
      e[i][r] = factor;
      a[i] = a[i].map((v, j) => v.add(factor.mul(a[r][j])));
      elementaries.push(e);
      const idx = elementaries.length;
      steps.push({
        title: `Matriz elemental E${idx}: reemplazo de fila`,
        detail: `Sumamos ${factor.toString()} veces la fila ${r + 1} a la fila ${i + 1}.`,
        math: [`E_{${idx}} = ${ratLatex(e)}`, `E_{${idx}} A_{${idx - 1}} = ${ratLatex(a)}`],
      });
    }
    r++;
  }

  if (elementaries.length > 0) {
    const productNames = [...elementaries]
      .map((_, i) => `E_{${i + 1}}`)
      .reverse()
      .join('');
    steps.push({
      title: 'Relación con la forma escalonada reducida',
      detail:
        'Multiplicar en orden inverso las matrices elementales reproduce la reducción completa.',
      math: [`${productNames} A = ${ratLatex(a)}`],
      tone: 'result',
    });
  }

  return { steps, rref: a, elementaries };
}

/** Determinante de una matriz 3×3 mediante la regla de Sarrus. */
export function sarrusSteps(m: Matrix): { steps: Step[]; value: Rational } {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const p1 = a.mul(e).mul(i);
  const p2 = b.mul(f).mul(g);
  const p3 = c.mul(d).mul(h);
  const pos = p1.add(p2).add(p3);

  const n1 = c.mul(e).mul(g);
  const n2 = a.mul(f).mul(h);
  const n3 = b.mul(d).mul(i);
  const neg = n1.add(n2).add(n3);

  const value = pos.sub(neg);
  const augmented = m.map((row) => [...row, row[0], row[1]]);
  const steps: Step[] = [
    {
      title: 'Repetimos las dos primeras columnas a la derecha',
      detail:
        'Esto permite leer las tres diagonales descendentes y las tres ascendentes sin perder términos.',
      math: [ratLatex(augmented, { augment: 2 })],
    },
    {
      title: 'Diagonales descendentes (positivas)',
      detail:
        'Multiplicamos a lo largo de las tres diagonales que bajan de izquierda a derecha y sumamos.',
      math: [
        `D_{+} = ${a.toLatexParen()} \\cdot ${e.toLatexParen()} \\cdot ${i.toLatexParen()} + ${b.toLatexParen()} \\cdot ${f.toLatexParen()} \\cdot ${g.toLatexParen()} + ${c.toLatexParen()} \\cdot ${d.toLatexParen()} \\cdot ${h.toLatexParen()} = ${p1.toLatex()} + ${p2.toLatexParen()} + ${p3.toLatexParen()} = ${pos.toLatex()}`,
      ],
    },
    {
      title: 'Diagonales ascendentes (negativas)',
      detail:
        'Multiplicamos a lo largo de las tres diagonales que suben de izquierda a derecha y sumamos.',
      math: [
        `D_{-} = ${c.toLatexParen()} \\cdot ${e.toLatexParen()} \\cdot ${g.toLatexParen()} + ${a.toLatexParen()} \\cdot ${f.toLatexParen()} \\cdot ${h.toLatexParen()} + ${b.toLatexParen()} \\cdot ${d.toLatexParen()} \\cdot ${i.toLatexParen()} = ${n1.toLatex()} + ${n2.toLatexParen()} + ${n3.toLatexParen()} = ${neg.toLatex()}`,
      ],
    },
    {
      title: 'Restamos ambas sumas',
      math: [
        `\\det(A) = D_{+} - D_{-} = ${pos.toLatex()} - ${neg.toLatexParen()} = ${value.toLatex()}`,
      ],
      tone: 'result',
    },
  ];
  return { steps, value };
}

function mod26(n: bigint): number {
  return Number(((n % 26n) + 26n) % 26n);
}

function modInverse26(a: number): number | null {
  const value = ((a % 26) + 26) % 26;
  for (let x = 1; x < 26; x++) {
    if ((value * x) % 26 === 1) return x;
  }
  return null;
}

export interface HillResult {
  valid: boolean;
  error?: string;
  cleaned: string;
  output: string;
  detMod26: number;
  invDetMod26: number | null;
  steps: Step[];
}

/** Cifra o descifra un mensaje con el cifrado de Hill módulo 26 (alfabeto A-Z). */
export function hillCipher(key: Matrix, text: string, mode: 'cifrar' | 'descifrar'): HillResult {
  const n = rows(key);
  if (n !== cols(key) || (n !== 2 && n !== 3)) {
    return {
      valid: false,
      error: 'La matriz clave debe ser cuadrada de 2×2 o 3×3.',
      cleaned: '',
      output: '',
      detMod26: 0,
      invDetMod26: null,
      steps: [],
    };
  }
  const integerOnly = key.every((row) => row.every((v) => v.den === 1n));
  if (!integerOnly) {
    return {
      valid: false,
      error: 'El cifrado de Hill requiere entradas enteras en la matriz clave.',
      cleaned: '',
      output: '',
      detMod26: 0,
      invDetMod26: null,
      steps: [],
    };
  }

  const det = determinant(key);
  const detMod = mod26(det.num);
  const invDet = modInverse26(detMod);
  if (invDet === null) {
    return {
      valid: false,
      error: `La clave no es invertible módulo 26 porque det(K) ≡ ${detMod} (mod 26) no es coprimo con 26.`,
      cleaned: '',
      output: '',
      detMod26: detMod,
      invDetMod26: null,
      steps: [],
    };
  }

  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  if (!normalized) {
    return {
      valid: false,
      error: 'Escribe al menos una letra (A–Z) para procesar el mensaje.',
      cleaned: '',
      output: '',
      detMod26: detMod,
      invDetMod26: invDet,
      steps: [],
    };
  }

  const padded =
    normalized.length % n === 0 ? normalized : normalized + 'X'.repeat(n - (normalized.length % n));

  let activeMatrix: number[][] = key.map((row) => row.map((v) => mod26(v.num)));
  const steps: Step[] = [
    {
      title: 'Verificamos la invertibilidad de la clave módulo 26',
      detail:
        'Para descifrar sin ambigüedad, el determinante debe tener inverso multiplicativo módulo 26.',
      math: [
        `K = ${ratLatex(key)}`,
        `\\det(K) = ${det.toLatex()} \\equiv ${detMod} \\pmod{26},\\quad (${detMod})^{-1} \\equiv ${invDet} \\pmod{26}`,
      ],
    },
  ];

  if (mode === 'descifrar') {
    const cof = key.map((row, i) =>
      row.map((_, j) => {
        const sub = detGeneric(minor(key, i, j), RationalRing);
        return (i + j) % 2 === 0 ? sub : sub.neg();
      }),
    );
    const adj = transpose(cof);
    activeMatrix = adj.map((row) => row.map((v) => mod26(v.num * BigInt(invDet))));
    const invKeyRat: Matrix = activeMatrix.map((row) =>
      row.map((v) => new Rational(BigInt(v), 1n)),
    );
    steps.push({
      title: 'Calculamos la matriz clave inversa módulo 26',
      detail:
        'Multiplicamos la matriz adjunta por el inverso modular del determinante y reducimos módulo 26.',
      math: [
        `K^{-1} \\equiv ${invDet}\\,\\operatorname{Adj}(K) \\equiv ${ratLatex(invKeyRat)} \\pmod{26}`,
      ],
    });
  }

  const blocks: string[] = [];
  let output = '';
  for (let start = 0; start < padded.length; start += n) {
    const chunk = padded.slice(start, start + n);
    const vec = [...chunk].map((ch) => ch.charCodeAt(0) - 65);
    const res = activeMatrix.map((row) => {
      const sum = row.reduce((acc, coef, idx) => acc + coef * vec[idx], 0);
      return ((sum % 26) + 26) % 26;
    });
    const outChunk = res.map((v) => String.fromCharCode(65 + v)).join('');
    output += outChunk;
    blocks.push(
      `\\text{${chunk}} \\to \\begin{pmatrix}${vec.join('\\\\')}\\end{pmatrix} \\mapsto \\begin{pmatrix}${res.join('\\\\')}\\end{pmatrix} \\pmod{26} \\to \\text{${outChunk}}`,
    );
  }

  steps.push({
    title: mode === 'cifrar' ? 'Ciframos bloque por bloque' : 'Desciframos bloque por bloque',
    detail:
      padded.length > normalized.length
        ? `Completamos el último bloque con X para formar bloques de ${n} letras (A=0, …, Z=25).`
        : `Convertimos cada bloque de ${n} letras a números (A=0, …, Z=25) y multiplicamos módulo 26.`,
    math: blocks,
    tone: 'result',
  });

  return {
    valid: true,
    cleaned: padded,
    output,
    detMod26: detMod,
    invDetMod26: invDet,
    steps,
  };
}
