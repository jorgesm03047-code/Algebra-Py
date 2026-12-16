import { describe, expect, it } from 'vitest';
import { Rational, q } from '../src/core/rational';
import {
  determinant,
  equals,
  gaussJordan,
  identity,
  inverse,
  inverseByIdentitySteps,
  inverseSteps,
  multiply,
  parseGrid,
  rowEchelon,
} from '../src/core/matrix';
import {
  addMatrices,
  binaryOperationSteps,
  classifyMatrix,
  elementaryMatrixSteps,
  hillCipher,
  sarrusSteps,
} from '../src/core/matrices-extra';
import { solveCramer, solveSystem } from '../src/core/systems';
import { rankPages } from '../src/core/study';
import {
  binomialCoeff,
  buildInductionProof,
  evaluateSeries,
  expandBinomial,
  fibonacciSequence,
  hanoiMoves,
  pascalTriangle,
} from '../src/core/induction';
import { Complex, complexArithmeticSteps, nthRoots } from '../src/core/complex';
import { analyzeRoots, Poly } from '../src/core/polynomial';
import {
  dividePolynomials,
  lagrangeInterpolation,
  newtonRaphson,
  parseDescendingPoly,
  polyGcd,
  syntheticDivision,
} from '../src/core/polynomials-extra';
import { buildHash, parseHash } from '../src/core/share';
import { DEFAULTS, validateExercise } from '../src/core/exercise';
import {
  buildPolyCommands,
  buildSystemCommands,
  buildVectorCommands2D,
  buildVectorCommands3D,
} from '../src/components/visuals/GeoGebraCanvas';

describe('Unidad 1: Matrices y determinantes', () => {
  it('calcula operaciones matriciales y clasifica tipos', () => {
    const { matrix: a } = parseGrid([
      ['2', '0'],
      ['0', '2'],
    ]);
    const { matrix: b } = parseGrid([
      ['1', '3'],
      ['-1', '4'],
    ]);
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    const sum = addMatrices(a!, b!);
    expect(sum[0][0].toString()).toBe('3');
    expect(sum[1][1].toString()).toBe('6');

    const tags = classifyMatrix(a!);
    expect(tags).toContain('Diagonal');
    expect(tags).toContain('Simétrica');

    const prod = binaryOperationSteps('producto', a!, b!, Rational.ONE);
    expect(prod.result?.[0][1].toString()).toBe('6');
    expect(prod.steps[1].math?.[0]).toContain('\\cdot');
  });

  it('descompone en matrices elementales y reproduce la RREF', () => {
    const { matrix: a } = parseGrid([
      ['2', '1'],
      ['1', '1'],
    ]);
    const res = elementaryMatrixSteps(a!);
    let acc = a!;
    for (const e of res.elementaries) {
      acc = multiply(e, acc);
    }
    expect(acc[0][0].isOne()).toBe(true);
    expect(acc[0][1].isZero()).toBe(true);
    expect(acc[1][0].isZero()).toBe(true);
    expect(acc[1][1].isOne()).toBe(true);
  });

  it('coincide la regla de Sarrus con el determinante 3×3', () => {
    const { matrix: a } = parseGrid([
      ['2', '1', '0'],
      ['0', '3', '1'],
      ['1', '0', '2'],
    ]);
    expect(sarrusSteps(a!).value.equals(determinant(a!))).toBe(true);
    expect(inverse(a!)).not.toBeNull();
    const adjInv = inverseSteps(a!);
    expect(adjInv.steps.some((step) => step.title.includes('cofactor uno por uno'))).toBe(true);
    expect(adjInv.steps[1].math).toHaveLength(9);
  });

  it('calcula la forma escalonada (REF) sin eliminar arriba de los pivotes', () => {
    const { matrix: a } = parseGrid([
      ['2', '4', '2'],
      ['1', '3', '2'],
      ['3', '7', '5'],
    ]);
    const res = rowEchelon(a!);
    expect(res.pivots).toEqual([0, 1, 2]);
    // Debajo de la diagonal todos son cero y la diagonal tiene pivotes 1.
    expect(res.ref[0][0].isOne()).toBe(true);
    expect(res.ref[1][0].isZero()).toBe(true);
    expect(res.ref[2][0].isZero()).toBe(true);
    expect(res.ref[1][1].isOne()).toBe(true);
    expect(res.ref[2][1].isZero()).toBe(true);
    expect(res.ref[2][2].isOne()).toBe(true);
    // Arriba del pivote (1, 1) se conserva el valor distinto de cero.
    expect(res.ref[0][1].toString()).toBe('2');
  });

  it('calcula la inversa paso a paso por identidad [A | I] y detecta matrices singulares', () => {
    const { matrix: a } = parseGrid([
      ['2', '1', '0'],
      ['0', '3', '1'],
      ['1', '0', '2'],
    ]);
    const res = inverseByIdentitySteps(a!);
    expect(res.inverse).not.toBeNull();
    expect(equals(res.inverse!, inverse(a!)!)).toBe(true);
    expect(equals(multiply(a!, res.inverse!), identity(3))).toBe(true);
    expect(res.steps[0].math?.[0]).toContain('[A \\mid I_{3}]');
    expect(res.steps[res.steps.length - 1]?.tone).toBe('result');

    const { matrix: singular } = parseGrid([
      ['1', '2'],
      ['2', '4'],
    ]);
    const resSing = inverseByIdentitySteps(singular!);
    expect(resSing.inverse).toBeNull();
    expect(resSing.steps[resSing.steps.length - 1]?.tone).toBe('warning');
    expect(
      validateExercise('matrices', { ...DEFAULTS.matrices, singleOp: 'inversa-identidad' }),
    ).toBe(true);
    expect(validateExercise('matrices', { ...DEFAULTS.matrices, singleOp: 'escalonada' })).toBe(
      true,
    );
  });

  it('cifra y descifra correctamente con el cifrado de Hill mod 26', () => {
    const { matrix: key } = parseGrid([
      ['3', '3'],
      ['2', '5'],
    ]);
    const enc = hillCipher(key!, 'HOLA', 'cifrar');
    expect(enc.valid).toBe(true);
    const dec = hillCipher(key!, enc.output, 'descifrar');
    expect(dec.valid).toBe(true);
    expect(dec.output).toBe('HOLA');
  });
});

describe('Unidad 2: Sistemas de ecuaciones lineales', () => {
  it('resuelve sistemas con Gauss-Jordan y regla de Cramer', () => {
    const { matrix: aug } = parseGrid([
      ['2', '1', '-1', '8'],
      ['-3', '-1', '2', '-11'],
      ['-2', '1', '2', '-3'],
    ]);
    const gj = solveSystem(aug!);
    expect(gj.kind).toBe('unica');
    const cramer = solveCramer(aug!);
    expect(cramer.valid).toBe(true);
    expect(cramer.values.map((v) => v.toString())).toEqual(['2', '3', '-1']);
  });

  it('calcula iteraciones exactas de PageRank que suman 1', () => {
    const res = rankPages(DEFAULTS.sistemas.pageRank.links, 4);
    const total = res.scores.reduce((acc, s) => acc.add(s), Rational.ZERO);
    expect(total.equals(Rational.ONE)).toBe(true);
  });

  it('genera comandos de GeoGebra válidos para vectores 2D/3D, sistemas y polinomios', () => {
    const v2 = buildVectorCommands2D([3, 1], [1, 2]);
    expect(v2.some((c) => c.expr.includes('Polygon'))).toBe(true);
    const v3 = buildVectorCommands3D([2, 0, 1], [1, 3, 0], [0, 1, 2]);
    expect(v3.some((c) => c.expr.includes('Prism'))).toBe(true);

    const { matrix: aug } = parseGrid([
      ['2', '1', '-1', '8'],
      ['-3', '-1', '2', '-11'],
      ['-2', '1', '2', '-3'],
    ]);
    const sys = buildSystemCommands(aug!, [q(2), q(3), q(-1)]);
    expect(sys?.mode).toBe('3d');
    expect(sys?.commands.some((c) => c.expr.includes('S = (2, 3, -1)'))).toBe(true);

    const p = new Poly([q(12), q(-4), q(-3), q(1)]);
    const polyCmds = buildPolyCommands(p, [[0, 12]], 2);
    expect(polyCmds[0].expr).toContain('P(x) =');
    expect(polyCmds.some((c) => c.objectName === 'R')).toBe(true);
  });
});

describe('Unidad 3: Inducción matemática y combinatoria', () => {
  it('genera demostraciones, sumatorias exactas y triángulo de Pascal', () => {
    const proof = buildInductionProof('suma-n', 10);
    expect(proof.checkLatex).toContain('55');

    const series = evaluateSeries('sumatoria', 'k2', 1, 5);
    expect(series.valid).toBe(true);
    expect(series.value).toBe(55n);

    expect(binomialCoeff(5, 2)).toBe(10n);
    expect(pascalTriangle(4)[4]).toEqual([1n, 4n, 6n, 4n, 1n]);

    const exp = expandBinomial('x', '2', 3);
    expect(exp.valid).toBe(true);
    expect(exp.expansionLatex).toContain('x^{3}');
  });

  it('calcula Torre de Hanoi y sucesión de Fibonacci', () => {
    expect(hanoiMoves(4)).toHaveLength(15);
    expect(fibonacciSequence(8)).toEqual([0n, 1n, 1n, 2n, 3n, 5n, 8n, 13n, 21n]);
  });
});

describe('Unidad 4: Números complejos', () => {
  it('opera números complejos exactamente y calcula potencias y raíces', () => {
    const z1 = Complex.parse('3', '2')!;
    const z2 = Complex.parse('1', '-4')!;
    const prod = complexArithmeticSteps('producto', z1, z2);
    expect(prod.result?.re.toString()).toBe('11');
    expect(prod.result?.im.toString()).toBe('-10');

    const div = complexArithmeticSteps('division', prod.result!, z2);
    expect(div.result?.re.equals(z1.re)).toBe(true);
    expect(div.result?.im.equals(z1.im)).toBe(true);

    const i = Complex.parse('0', '1')!;
    expect(i.pow(4)?.re.isOne()).toBe(true);
    expect(i.pow(4)?.im.isZero()).toBe(true);

    const roots = nthRoots(Complex.parse('1', '0')!, 4);
    expect(roots.roots).toHaveLength(4);
    expect(roots.radius).toBeCloseTo(1, 6);
  });
});

describe('Unidad 5: Polinomios reales', () => {
  it('ejecuta división larga, división sintética de Ruffini y algoritmo de Euclides', () => {
    const p = parseDescendingPoly(['1', '-3', '-4', '12'])!;
    const d = parseDescendingPoly(['1', '-2'])!;
    const div = dividePolynomials(p, d);
    expect(div.valid).toBe(true);
    expect(div.remainder.isZero()).toBe(true);

    const ruf = syntheticDivision(p, q(2));
    expect(ruf.remainder.isZero()).toBe(true);
    expect(ruf.quotient.toLatex('x')).toBe(div.quotient.toLatex('x'));

    const g = polyGcd(parseDescendingPoly(['1', '-3', '2'])!, parseDescendingPoly(['1', '-1'])!);
    expect(g.valid).toBe(true);
    expect(g.gcd.toLatex('x')).toBe('x - 1');
  });

  it('encuentra raíces, interpola con Lagrange y converge con Newton-Raphson', () => {
    const p = parseDescendingPoly(['1', '-3', '-4', '12'])!;
    const roots = analyzeRoots(p);
    expect(roots.rational.map((r) => r.value.toString())).toEqual(['3', '2', '-2']);

    const interp = lagrangeInterpolation(
      [
        [q(0), q(1)],
        [q(1), q(3)],
        [q(2), q(7)],
      ],
      q(3),
    );
    expect(interp.valid).toBe(true);
    expect(interp.evalValue.toString()).toBe('13');

    const nr = newtonRaphson(new Poly([q(-2), q(0), q(1)]), 1.5, 6);
    expect(nr.finalX).toBeCloseTo(Math.SQRT2, 6);
  });
});

describe('Enlaces compartibles y validación', () => {
  it('codifica, decodifica y valida el estado de todas las unidades', () => {
    for (const route of ['matrices', 'sistemas', 'induccion', 'complejos', 'polinomios'] as const) {
      expect(validateExercise(route, DEFAULTS[route])).toBe(true);
      const hash = buildHash(route, DEFAULTS[route]);
      const parsed = parseHash(hash);
      expect(parsed.route).toBe(route);
      expect(parsed.invalid).toBe(false);
    }
    expect(
      gaussJordan(
        parseGrid([
          ['1', '0'],
          ['0', '1'],
        ])!.matrix!,
      ).pivots,
    ).toEqual([0, 1]);
  });
});
