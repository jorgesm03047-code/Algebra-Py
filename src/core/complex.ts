import { Rational } from './rational';
import { Surd } from './surd';
import type { Step } from './types';

/** Número complejo exacto con partes real e imaginaria racionales. */
export class Complex {
  readonly re: Rational;
  readonly im: Rational;

  constructor(re: Rational, im: Rational) {
    this.re = re;
    this.im = im;
  }

  static parse(reText: string, imText: string): Complex | null {
    const re = Rational.parse(reText);
    const im = Rational.parse(imText);
    if (!re || !im) return null;
    return new Complex(re, im);
  }

  isZero(): boolean {
    return this.re.isZero() && this.im.isZero();
  }

  add(o: Complex): Complex {
    return new Complex(this.re.add(o.re), this.im.add(o.im));
  }

  sub(o: Complex): Complex {
    return new Complex(this.re.sub(o.re), this.im.sub(o.im));
  }

  mul(o: Complex): Complex {
    return new Complex(
      this.re.mul(o.re).sub(this.im.mul(o.im)),
      this.re.mul(o.im).add(this.im.mul(o.re)),
    );
  }

  conj(): Complex {
    return new Complex(this.re, this.im.neg());
  }

  normSquared(): Rational {
    return this.re.mul(this.re).add(this.im.mul(this.im));
  }

  modulusSurd(): Surd {
    return Surd.sqrt(this.normSquared());
  }

  modulusNumber(): number {
    return Math.hypot(this.re.toNumber(), this.im.toNumber());
  }

  /** Argumento principal en radianes en (-π, π]. */
  argRadians(): number {
    return Math.atan2(this.im.toNumber(), this.re.toNumber());
  }

  argDegrees(): number {
    return (this.argRadians() * 180) / Math.PI;
  }

  div(o: Complex): Complex | null {
    const den = o.normSquared();
    if (den.isZero()) return null;
    const num = this.mul(o.conj());
    return new Complex(num.re.div(den), num.im.div(den));
  }

  /** Potencia entera exacta por exponenciación binaria. */
  pow(n: number): Complex | null {
    if (n === 0) return new Complex(Rational.ONE, Rational.ZERO);
    if (n < 0) {
      if (this.isZero()) return null;
      const inv = new Complex(Rational.ONE, Rational.ZERO).div(this);
      return inv ? inv.pow(-n) : null;
    }
    let base: Complex = this;
    let exp = n;
    let acc = new Complex(Rational.ONE, Rational.ZERO);
    while (exp > 0) {
      if (exp % 2 === 1) acc = acc.mul(base);
      exp = Math.floor(exp / 2);
      if (exp > 0) base = base.mul(base);
    }
    return acc;
  }

  toLatex(): string {
    if (this.isZero()) return '0';
    if (this.im.isZero()) return this.re.toLatex();
    const absIm = this.im.abs();
    const imBody = absIm.isOne() ? 'i' : `${absIm.toLatex()}i`;
    if (this.re.isZero()) return this.im.isNegative() ? `-${imBody}` : imBody;
    return `${this.re.toLatex()} ${this.im.isNegative() ? '-' : '+'} ${imBody}`;
  }

  toLatexParen(): string {
    const needs =
      (!this.re.isZero() && !this.im.isZero()) || this.re.isNegative() || this.im.isNegative();
    return needs ? `\\left(${this.toLatex()}\\right)` : this.toLatex();
  }
}

export function complexArithmeticSteps(
  op: 'suma' | 'resta' | 'producto' | 'division',
  z1: Complex,
  z2: Complex,
): { result: Complex | null; error?: string; label: string; steps: Step[] } {
  if (op === 'suma' || op === 'resta') {
    const res = op === 'suma' ? z1.add(z2) : z1.sub(z2);
    const sign = op === 'suma' ? '+' : '-';
    return {
      result: res,
      label: `z_{1} ${sign} z_{2} = ${res.toLatex()}`,
      steps: [
        {
          title: 'Agrupamos parte real y parte imaginaria',
          detail: 'Se operan por separado las componentes reales y las imaginarias.',
          math: [
            `z_{1} ${sign} z_{2} = (${z1.re.toLatex()} ${sign} ${z2.re.toLatexParen()}) + (${z1.im.toLatex()} ${sign} ${z2.im.toLatexParen()})i`,
            `z_{1} ${sign} z_{2} = ${res.toLatex()}`,
          ],
          tone: 'result',
        },
      ],
    };
  }
  if (op === 'producto') {
    const res = z1.mul(z2);
    return {
      result: res,
      label: `z_{1} \\cdot z_{2} = ${res.toLatex()}`,
      steps: [
        {
          title: 'Aplicamos propiedad distributiva y usamos i² = −1',
          math: [
            `z_{1} z_{2} = ${z1.toLatexParen()} \\cdot ${z2.toLatexParen()}`,
            `\\operatorname{Re} = ${z1.re.toLatexParen()} \\cdot ${z2.re.toLatexParen()} - ${z1.im.toLatexParen()} \\cdot ${z2.im.toLatexParen()} = ${res.re.toLatex()}`,
            `\\operatorname{Im} = ${z1.re.toLatexParen()} \\cdot ${z2.im.toLatexParen()} + ${z1.im.toLatexParen()} \\cdot ${z2.re.toLatexParen()} = ${res.im.toLatex()}`,
            `z_{1} z_{2} = ${res.toLatex()}`,
          ],
          tone: 'result',
        },
      ],
    };
  }
  const res = z1.div(z2);
  if (!res) {
    return {
      result: null,
      error: 'No es posible dividir entre z₂ = 0.',
      label: '',
      steps: [],
    };
  }
  const conj = z2.conj();
  const den = z2.normSquared();
  const num = z1.mul(conj);
  return {
    result: res,
    label: `\\frac{z_{1}}{z_{2}} = ${res.toLatex()}`,
    steps: [
      {
        title: 'Multiplicamos numerador y denominador por el conjugado de z₂',
        detail: 'Así eliminamos la unidad imaginaria del denominador.',
        math: [
          `\\overline{z_{2}} = ${conj.toLatex()},\\qquad |z_{2}|^{2} = ${den.toLatex()}`,
          `\\frac{z_{1}}{z_{2}} = \\frac{${z1.toLatexParen()} \\cdot ${conj.toLatexParen()}}{${den.toLatex()}} = \\frac{${num.toLatex()}}{${den.toLatex()}}`,
        ],
      },
      {
        title: 'Separamos parte real e imaginaria',
        math: [`\\frac{z_{1}}{z_{2}} = ${res.toLatex()}`],
        tone: 'result',
      },
    ],
  };
}

export interface NthRoot {
  k: number;
  re: number;
  im: number;
  angleDeg: number;
}

/** Calcula las n raíces complejas de z con el teorema de De Moivre (aproximadas). */
export function nthRoots(
  z: Complex,
  n: number,
): {
  radius: number;
  roots: NthRoot[];
  steps: Step[];
} {
  const r = z.modulusNumber();
  const theta = z.argRadians();
  const rootR = r === 0 ? 0 : Math.pow(r, 1 / n);
  const roots: NthRoot[] = Array.from({ length: n }, (_, k) => {
    const phi = (theta + 2 * Math.PI * k) / n;
    const re = rootR * Math.cos(phi);
    const im = rootR * Math.sin(phi);
    return {
      k,
      re: Math.abs(re) < 1e-10 ? 0 : re,
      im: Math.abs(im) < 1e-10 ? 0 : im,
      angleDeg: ((((phi * 180) / Math.PI) % 360) + 360) % 360,
    };
  });

  const formatNum = (x: number) => Number(x.toFixed(4)).toString();
  const listLatex = roots.map((w) => {
    const sign = w.im < 0 ? '-' : '+';
    return `w_{${w.k}} \\approx ${formatNum(w.re)} ${sign} ${formatNum(Math.abs(w.im))}i\\quad (${w.angleDeg.toFixed(1)}^{\\circ})`;
  });

  return {
    radius: rootR,
    roots,
    steps: [
      {
        title: 'Expresamos z en forma polar',
        detail: 'Calculamos el módulo r y el argumento principal θ.',
        math: [
          `r = |z| = ${z.modulusSurd().toLatex()} \\approx ${formatNum(r)}`,
          `\\theta = \\operatorname{Arg}(z) \\approx ${z.argDegrees().toFixed(2)}^{\\circ}`,
        ],
      },
      {
        title: 'Aplicamos la fórmula de raíces n-ésimas',
        detail: `Las ${n} raíces se distribuyen uniformemente cada ${(360 / n).toFixed(1)}° sobre la circunferencia de radio ${formatNum(rootR)}.`,
        math: [
          `w_{k} = \\sqrt[${n}]{r}\\,e^{i\\frac{\\theta + 2\\pi k}{${n}}},\\quad k = 0, 1, \\dots, ${n - 1}`,
          ...listLatex,
        ],
        tone: 'result',
      },
    ],
  };
}
