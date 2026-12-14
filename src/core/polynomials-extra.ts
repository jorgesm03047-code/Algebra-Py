import { Poly } from './polynomial';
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

  const steps: Step[] = [
    {
      title: `Aplicamos la regla de Ruffini con c = ${c.toString()}`,
      detail:
        'Bajamos el primer coeficiente y repetimos: multiplicar por c y sumar en la siguiente columna.',
      math: [
        `\\text{Coeficientes: } [${topRow.map((v) => v.toLatex()).join(',\\,')}]`,
        `\\text{Resultado de fila inferior: } [${bottomRow.map((v) => v.toLatex()).join(',\\,')}]`,
      ],
    },
    {
      title: 'Teorema del residuo y del factor',
      detail: remainder.isZero()
        ? `Como P(${c.toString()}) = 0, (${divisorLatex}) es un factor exacto de P(x).`
        : `El residuo coincide con la evaluación P(${c.toString()}) = ${remainder.toLatex()}.`,
      math: [
        `Q(x) = ${quotient.toLatex('x')},\\qquad P\\left(${c.toLatex()}\\right) = R = ${remainder.toLatex()}`,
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
