import { Poly, type RootAnalysis } from './polynomial';
import { Rational } from './rational';
import type { Step } from './types';

/** Convierte coeficientes en orden descendente (como en clase) a un objeto Poly. */
export function parseDescendingPoly(coeffs: string[]): Poly | null {
  const parsed: Rational[] = [];
  for (const text of coeffs) {
    const r = Rational.parse(text);
    if (!r) return null;
    parsed.push(r);
  }
  return new Poly([...parsed].reverse());
}

/** Construye un monomio c * x^deg. */
function monomial(coef: Rational, deg: number): Poly {
  const arr = Array.from({ length: deg + 1 }, () => Rational.ZERO);
  arr[deg] = coef;
  return new Poly(arr);
}

/** División larga exacta de polinomios: P(x) = Q(x)D(x) + R(x). */
export function dividePolynomials(
  dividend: Poly,
  divisor: Poly,
): {
  valid: boolean;
  error?: string;
  quotient: Poly;
  remainder: Poly;
  steps: Step[];
} {
  if (divisor.isZero()) {
    return {
      valid: false,
      error: 'El polinomio divisor no puede ser cero.',
      quotient: Poly.constant(Rational.ZERO),
      remainder: dividend,
      steps: [],
    };
  }
  let r = dividend;
  let q = Poly.constant(Rational.ZERO);
  const steps: Step[] = [
    {
      title: 'Planteamiento del algoritmo de la división',
      math: [`P(x) = ${dividend.toLatex('x')},\\qquad D(x) = ${divisor.toLatex('x')}`],
    },
  ];

  let iter = 1;
  while (!r.isZero() && r.degree >= divisor.degree && iter <= 12) {
    const degDiff = r.degree - divisor.degree;
    const coef = r.leading().div(divisor.leading());
    const term = monomial(coef, degDiff);
    const subtrahend = divisor.mul(term);
    const nextR = r.sub(subtrahend);
    q = q.add(term);
    steps.push({
      title: `Paso ${iter}: eliminamos el término de mayor grado`,
      detail: `Dividimos el término líder del resto entre el término líder de D(x) para obtener ${term.toLatex('x')}.`,
      math: [
        `t_{${iter}}(x) = ${term.toLatex('x')}`,
        `R_{${iter}}(x) = \\left(${r.toLatex('x')}\\right) - \\left(${subtrahend.toLatex('x')}\\right) = ${nextR.toLatex('x')}`,
      ],
    });
    r = nextR;
    iter++;
  }

  steps.push({
    title: 'Identidad de la división',
    math: [
      `Q(x) = ${q.toLatex('x')},\\qquad R(x) = ${r.toLatex('x')}`,
      `P(x) = \\left(${q.toLatex('x')}\\right)\\left(${divisor.toLatex('x')}\\right) + \\left(${r.toLatex('x')}\\right)`,
    ],
    tone: 'result',
  });

  return { valid: true, quotient: q, remainder: r, steps };
}

export interface RuffiniResult {
  quotient: Poly;
  remainder: Rational;
  topRow: Rational[];
  mulRow: (Rational | null)[];
  bottomRow: Rational[];
  steps: Step[];
}

/** División sintética (regla de Ruffini) para dividir P(x) entre (x - c). */
export function syntheticDivision(p: Poly, c: Rational): RuffiniResult {
  const topRow = [...p.coefs].reverse();
  const mulRow: (Rational | null)[] = [null];
  const bottomRow: Rational[] = [topRow[0]];

  for (let i = 1; i < topRow.length; i++) {
    const prod = bottomRow[i - 1].mul(c);
    mulRow.push(prod);
    bottomRow.push(topRow[i].add(prod));
  }

  const remainder = bottomRow[bottomRow.length - 1];
  const qCoefs = bottomRow.slice(0, -1).reverse();
  const quotient = qCoefs.length ? new Poly(qCoefs) : Poly.constant(Rational.ZERO);

  const divisorLatex = c.isZero()
    ? 'x'
    : c.isNegative()
      ? `x + ${c.abs().toLatex()}`
      : `x - ${c.toLatex()}`;

  const columnSteps: Step[] = topRow.slice(1).map((coef, idx) => {
    const colNum = idx + 2;
    const prev = bottomRow[idx];
    const prod = mulRow[idx + 1]!;
    const sum = bottomRow[idx + 1];
    return {
      title: `Columna ${colNum}: multiplicamos por c = ${c.toString()} y sumamos`,
      detail: `Multiplicamos el resultado anterior (${prev.toString()}) por c = ${c.toString()}, lo anotamos en la fila intermedia y lo sumamos con ${coef.toString()}.`,
      math: [
        `\\text{Producto: } ${prev.toLatexParen()} \\cdot ${c.toLatexParen()} = ${prod.toLatex()}`,
        `\\text{Suma: } ${coef.toLatex()} + ${prod.toLatexParen()} = ${sum.toLatex()}`,
      ],
    };
  });

  const steps: Step[] = [
    {
      title: `Armamos el cuadrito de Ruffini con c = ${c.toString()}`,
      detail:
        'Escribimos todos los coeficientes de P(x) en orden descendente (incluyendo ceros si falta alguna potencia) y colocamos c a la izquierda de la barra vertical.',
      math: [
        `P(x) = ${p.toLatex('x')},\\qquad \\text{Divisor: } (${divisorLatex}) \\Rightarrow c = ${c.toLatex()}`,
        `\\text{Fila superior: } [${topRow.map((v) => v.toLatex()).join(',\\,')}]`,
      ],
    },
    {
      title: `Columna 1: bajamos el primer coeficiente (${topRow[0].toString()})`,
      detail: 'El coeficiente principal baja directamente a la fila inferior sin modificarse.',
      math: [`b_{1} = ${topRow[0].toLatex()}`],
    },
    ...columnSteps,
    {
      title: 'Leemos el cociente Q(x), el residuo R y el teorema del factor',
      detail: remainder.isZero()
        ? `Los primeros ${bottomRow.length - 1} números forman Q(x) (un grado menor que P) y como R = 0, (${divisorLatex}) divide exactamente a P(x).`
        : `Los primeros ${bottomRow.length - 1} números forman Q(x) y el número encerrado al final es el residuo R = P(${c.toString()}).`,
      math: [
        `\\text{Fila inferior: } [${bottomRow
          .slice(0, -1)
          .map((v) => v.toLatex())
          .join(',\\,')}] \\;\\big|\\; \\boxed{${remainder.toLatex()}}`,
        `Q(x) = ${quotient.toLatex('x')},\\qquad R = P\\left(${c.toLatex()}\\right) = ${remainder.toLatex()}`,
      ],
      tone: 'result',
    },
  ];

  return { quotient, remainder, topRow, mulRow, bottomRow, steps };
}

/** Hace mónico un polinomio no nulo dividiéndolo entre su coeficiente principal. */
function makeMonic(p: Poly): Poly {
  if (p.isZero()) return p;
  const invLead = p.leading().inv();
  return new Poly(p.coefs.map((c) => c.mul(invLead)));
}

/** Algoritmo de Euclides para calcular el máximo común divisor mónico de dos polinomios. */
export function polyGcd(
  p: Poly,
  q: Poly,
): { valid: boolean; error?: string; gcd: Poly; steps: Step[] } {
  if (p.isZero() && q.isZero()) {
    return {
      valid: false,
      error: 'Al menos uno de los polinomios debe ser distinto de cero.',
      gcd: Poly.constant(Rational.ZERO),
      steps: [],
    };
  }
  let a = p;
  let b = q;
  const steps: Step[] = [];
  let iter = 1;
  while (!b.isZero() && iter <= 10) {
    const div = dividePolynomials(a, b);
    steps.push({
      title: `División ${iter} de Euclides`,
      math: [
        `\\left(${a.toLatex('x')}\\right) = \\left(${div.quotient.toLatex('x')}\\right)\\left(${b.toLatex('x')}\\right) + \\left(${div.remainder.toLatex('x')}\\right)`,
      ],
    });
    a = b;
    b = div.remainder;
    iter++;
  }
  const monic = makeMonic(a);
  steps.push({
    title: 'Normalizamos el último residuo no nulo a polinomio mónico',
    math: [`\\gcd(P, D) = ${monic.toLatex('x')}`],
    tone: 'result',
  });
  return { valid: true, gcd: monic, steps };
}

/** Construye el procedimiento paso a paso para analizar las raíces de un polinomio. */
export function buildRootSteps(p: Poly, analysis: RootAnalysis): Step[] {
  const steps: Step[] = [
    {
      title: 'Identificamos el grado y los coeficientes extremos',
      detail: `Por el Teorema Fundamental del Álgebra, un polinomio de grado ${p.degree} tiene exactamente ${p.degree} raíces en ℂ contando multiplicidades.`,
      math: [
        `P(x) = ${p.toLatex('x')}`,
        `a_{0} = ${p.coefs[0].toLatex()},\\qquad a_{n} = ${p.leading().toLatex()}`,
      ],
    },
  ];

  if (analysis.rational.length > 0) {
    const factors = analysis.rational
      .map((r) => {
        const base = r.value.isZero()
          ? 'x'
          : r.value.isNegative()
            ? `(x + ${r.value.abs().toLatex()})`
            : `(x - ${r.value.toLatex()})`;
        return r.multiplicity > 1 ? `${base}^{${r.multiplicity}}` : base;
      })
      .join('');
    steps.push({
      title: 'Probamos posibles raíces racionales (±p/q) y factorizamos',
      detail:
        'Cada raíz racional r encontrada permite dividir P(x) entre (x − r) mediante Ruffini.',
      math: [
        ...analysis.rational.map(
          (r) =>
            `P\\left(${r.value.toLatex()}\\right) = 0\\;\\Rightarrow\\; x = ${r.value.toLatex()}\\;(\\text{mult. }${r.multiplicity})`,
        ),
        `P(x) = ${factors}${analysis.remainder.degree > 0 ? `\\left(${analysis.remainder.toLatex('x')}\\right)` : ''}`,
      ],
    });
  } else {
    steps.push({
      title: 'Comprobamos el teorema de la raíz racional',
      detail:
        'Ningún candidato racional ±p/q anula el polinomio; todas las raíces son irracionales o complejas.',
      math: [`P(x) = ${p.toLatex('x')}`],
    });
  }

  if (analysis.remainder.degree === 2 && analysis.remainderLatex.length > 0) {
    steps.push({
      title: 'Resolvemos el factor cuadrático restante con la fórmula general',
      math: [
        `${analysis.remainder.toLatex('x')} = 0`,
        `x = ${analysis.remainderLatex.join(',\\quad ')}`,
      ],
      tone: 'result',
    });
  } else if (analysis.remainder.degree > 2) {
    steps.push({
      title: 'Aproximamos las raíces del factor restante en ℂ',
      detail:
        'Para factores irreducibles de grado mayor a 2 usamos el método numérico de Durand-Kerner.',
      math: analysis.remainderNumeric.map((z, i) =>
        Math.abs(z.im) < 1e-6
          ? `z_{${i + 1}} \\approx ${z.re.toFixed(4)}`
          : `z_{${i + 1}} \\approx ${z.re.toFixed(3)} ${z.im < 0 ? '-' : '+'} ${Math.abs(z.im).toFixed(3)}i`,
      ),
      tone: 'result',
    });
  } else {
    steps.push({
      title: 'Factorización lineal completa',
      detail: 'Todas las raíces fueron encontradas de forma exacta.',
      tone: 'result',
    });
  }

  return steps;
}

/** Derivada exacta de un polinomio P'(x). */
export function derivative(p: Poly): Poly {
  if (p.degree <= 0) return Poly.constant(Rational.ZERO);
  const out = p.coefs.slice(1).map((c, idx) => c.mul(new Rational(BigInt(idx + 1))));
  return new Poly(out);
}

/** Interpolación polinomial exacta de Lagrange a partir de puntos (x_i, y_i). */
export function lagrangeInterpolation(
  points: [Rational, Rational][],
  evalAt: Rational,
): {
  valid: boolean;
  error?: string;
  poly: Poly;
  evalValue: Rational;
  steps: Step[];
} {
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (points[i][0].equals(points[j][0])) {
        return {
          valid: false,
          error: 'Las abscisas xᵢ deben ser todas distintas para interpolar.',
          poly: Poly.constant(Rational.ZERO),
          evalValue: Rational.ZERO,
          steps: [],
        };
      }
    }
  }

  let total = Poly.constant(Rational.ZERO);
  const basisLatex: string[] = [];

  for (let i = 0; i < points.length; i++) {
    let li = Poly.constant(Rational.ONE);
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const denom = points[i][0].sub(points[j][0]);
      const factor = new Poly([points[j][0].neg().div(denom), Rational.ONE.div(denom)]);
      li = li.mul(factor);
    }
    basisLatex.push(`L_{${i}}(x) = ${li.toLatex('x')}`);
    total = total.add(li.mul(Poly.constant(points[i][1])));
  }

  const evalValue = total.evaluate(evalAt);
  return {
    valid: true,
    poly: total,
    evalValue,
    steps: [
      {
        title: 'Construimos los polinomios base de Lagrange',
        detail: 'Cada Lᵢ(x) vale 1 en xᵢ y 0 en los demás nodos.',
        math: basisLatex,
      },
      {
        title: 'Combinamos con las ordenadas yᵢ y evaluamos',
        math: [
          `P(x) = \\sum_{i} y_{i} L_{i}(x) = ${total.toLatex('x')}`,
          `P\\left(${evalAt.toLatex()}\\right) = ${evalValue.toLatex()}`,
        ],
        tone: 'result',
      },
    ],
  };
}

export interface NewtonRow {
  iter: number;
  x: number;
  fx: number;
  dfx: number;
  nextX: number | null;
}

/** Aproxima una raíz real de P(x) mediante el método iterativo de Newton-Raphson. */
export function newtonRaphson(
  p: Poly,
  x0: number,
  iterations: number,
): {
  rows: NewtonRow[];
  finalX: number;
  stoppedEarly: boolean;
} {
  const dp = derivative(p);
  const rows: NewtonRow[] = [];
  let x = x0;
  let stoppedEarly = false;

  for (let i = 0; i < iterations; i++) {
    const fx = p.evaluateNumber(x);
    const dfx = dp.evaluateNumber(x);
    if (Math.abs(dfx) < 1e-12) {
      rows.push({ iter: i, x, fx, dfx, nextX: null });
      stoppedEarly = true;
      break;
    }
    const nextX = x - fx / dfx;
    rows.push({ iter: i, x, fx, dfx, nextX });
    x = nextX;
  }

  return { rows, finalX: x, stoppedEarly };
}
