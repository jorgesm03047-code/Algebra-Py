import type { RouteId } from './share';

export const TOPICS = [
  {
    id: 'matrices',
    title: 'Matrices y determinantes',
    action: 'Opera matrices, calcula determinantes y cifra con Hill',
    mark: '▦',
  },
  {
    id: 'sistemas',
    title: 'Sistemas lineales',
    action: 'Resuelve con Gauss-Jordan, Cramer o explora PageRank',
    mark: '≡',
  },
  {
    id: 'induccion',
    title: 'Inducción y combinatoria',
    action: 'Explora sumatorias, Pascal, binomio, Hanoi y Fibonacci',
    mark: 'Σ',
  },
  {
    id: 'complejos',
    title: 'Números complejos',
    action: 'Visualiza en Argand, usa De Moivre y calcula raíces n-ésimas',
    mark: 'ℂ',
  },
  {
    id: 'polinomios',
    title: 'Polinomios reales',
    action: 'Divide, aplica Ruffini, Euclides, raíces e interpolación',
    mark: 'P',
  },
] as const satisfies { id: RouteId; title: string; action: string; mark: string }[];
