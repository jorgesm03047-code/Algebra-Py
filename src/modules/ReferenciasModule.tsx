import { useState } from 'react';
import { buildHash, type RouteId } from '../core/share';

const RESOURCES = [
  {
    id: 'matrices',
    short: 'Matrices',
    title: 'Matrices y determinantes',
    mark: '▦',
    description: 'Operaciones, elementales, inversa, determinantes y cifrado de Hill',
    videos: [
      {
        title: 'Multiplicación de matrices como composición',
        url: 'https://www.youtube.com/watch?v=XkY2DOUCWMU',
        author: '3Blue1Brown',
        description:
          'Intuición visual y algebraica del producto matricial, dimensiones compatibles y propiedades.',
      },
      {
        title: 'Determinantes y factor de escala de áreas y volúmenes',
        url: 'https://www.youtube.com/watch?v=Ip3X9LOh2dk',
        author: '3Blue1Brown',
        description:
          'Interpretación geométrica del determinante en 2D y 3D y relación con matrices singulares.',
      },
      {
        title: 'Matriz inversa y sistemas de ecuaciones',
        url: 'https://www.youtube.com/watch?v=uQhTuRlWMxw',
        author: '3Blue1Brown',
        description:
          'Condición de invertibilidad y papel de la matriz inversa en transformaciones y criptografía.',
      },
    ],
  },
  {
    id: 'sistemas',
    short: 'Sistemas',
    title: 'Sistemas lineales',
    mark: '≡',
    description: 'Gauss-Jordan, regla de Cramer, circuitos y PageRank',
    videos: [
      {
        title: 'Eliminación Gaussiana y método de Gauss-Jordan',
        url: 'https://www.youtube.com/watch?v=eYSASx8_nyg',
        author: 'Khan Academy',
        description:
          'Procedimiento de operaciones elementales por fila para llegar a la forma escalonada reducida.',
      },
      {
        title: 'Regla de Cramer explicada geométricamente',
        url: 'https://www.youtube.com/watch?v=jBsC34PxzoM',
        author: '3Blue1Brown',
        description:
          'Por qué el cociente de determinantes entrega cada incógnita de un sistema cuadrado no singular.',
      },
    ],
  },
  {
    id: 'induccion',
    short: 'Inducción',
    title: 'Inducción y combinatoria',
    mark: 'Σ',
    description: 'Inducción matemática, Pascal, teorema del binomio, Hanoi y Fibonacci',
    videos: [
      {
        title: 'Principio de inducción matemática paso a paso',
        url: 'https://www.youtube.com/watch?v=wblW_M_HVQ8',
        author: 'Khan Academy',
        description:
          'Estructura formal del caso base, hipótesis inductiva y paso inductivo en sumatorias y divisibilidad.',
      },
      {
        title: 'Triángulo de Pascal y teorema del binomio',
        url: 'https://www.youtube.com/watch?v=0iMtlus-afo',
        author: 'Numberphile',
        description:
          'Patrones combinatorios, coeficientes binomiales y su conexión con Fibonacci y potencias de 2.',
      },
    ],
  },
  {
    id: 'complejos',
    short: 'Complejos',
    title: 'Números complejos',
    mark: 'ℂ',
    description: 'Plano de Argand, fórmula de Euler, De Moivre, raíces y fasores',
    videos: [
      {
        title: 'Fórmula de Euler y movimiento circular en el plano complejo',
        url: 'https://www.youtube.com/watch?v=mvmuCPvRoWQ',
        author: '3Blue1Brown',
        description:
          'Interpretación geométrica de e^(iθ) como rotación en el plano complejo y base del teorema de De Moivre.',
      },
      {
        title: 'Raíces n-ésimas de números complejos',
        url: 'https://www.youtube.com/watch?v=9xJ6w4yK5xE',
        author: 'Khan Academy',
        description:
          'Cálculo sistemático de las n raíces complejas y distribución angular uniforme en la circunferencia.',
      },
    ],
  },
  {
    id: 'polinomios',
    short: 'Polinomios',
    title: 'Polinomios reales',
    mark: 'P',
    description: 'División, Ruffini, algoritmo de Euclides, raíces e interpolación',
    videos: [
      {
        title: 'División sintética y teorema del residuo',
        url: 'https://www.youtube.com/watch?v=FxHWoUOq2iQ',
        author: 'Khan Academy',
        description:
          'Cómo acelerar la división entre factores lineales (x − c) y detectar raíces racionales.',
      },
      {
        title: 'Teorema Fundamental del Álgebra y factorización',
        url: 'https://www.youtube.com/watch?v=shEk8sz1oOw',
        author: '3Blue1Brown',
        description:
          'Por qué todo polinomio de grado n tiene exactamente n raíces contando multiplicidades en ℂ.',
      },
    ],
  },
] as const;

type TopicId = (typeof RESOURCES)[number]['id'];

export function ReferenciasModule({ onNavigate }: { onNavigate: (route: RouteId) => void }) {
  const [selected, setSelected] = useState<TopicId | 'todos'>('todos');
  const topics = selected === 'todos' ? RESOURCES : RESOURCES.filter(({ id }) => id === selected);
  return (
    <div className="library">
      <header className="library-intro">
        <h1>Biblioteca</h1>
        <p>Repasa cada tema con un video seleccionado y llévalo directo a la práctica.</p>
      </header>
      <div className="library-filter" role="group" aria-label="Filtrar recursos por unidad">
        <button
          type="button"
          aria-pressed={selected === 'todos'}
          onClick={() => setSelected('todos')}
        >
          Todas
        </button>
        {RESOURCES.map(({ id, short }) => (
          <button
            type="button"
            key={id}
            aria-pressed={selected === id}
            onClick={() => setSelected(id)}
          >
            {short}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {selected === 'todos' ? 'Mostrando todas las unidades' : `Mostrando ${topics[0].title}`}
      </p>
      <div className="library-topics">
        {topics.map(({ id, title, mark, description, videos }) => (
          <section key={id} className="library-topic" aria-labelledby={`library-${id}`}>
            <header className="library-topic-heading">
              <span className="library-symbol" aria-hidden="true">
                {mark}
              </span>
              <div>
                <h2 id={`library-${id}`}>{title}</h2>
                <p>{description}</p>
              </div>
              <a
                href={buildHash(id)}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  )
                    return;
                  event.preventDefault();
                  onNavigate(id);
                }}
              >
                Practicar <span className="sr-only">{title}</span>
                <span aria-hidden="true"> →</span>
              </a>
            </header>
            <ul className="library-videos">
              {videos.map((video) => (
                <li key={video.url}>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="library-video"
                  >
                    <span className="library-author">
                      <span aria-hidden="true" className="library-play" />
                      {video.author}
                    </span>
                    <h3>{video.title}</h3>
                    <p>{video.description}</p>
                    <span className="sr-only">Abre un video en una pestaña nueva</span>
                    <span className="library-external" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
