import { useState, type MouseEvent } from 'react';
import { buildHash, type RouteId } from '../core/share';
import { TOPICS } from '../core/topics';

export function InicioModule({ onNavigate }: { onNavigate: (route: RouteId) => void }) {
  const [n, setN] = useState(5);
  const cx = 210;
  const cy = 160;
  const r = 104;
  const vertices = Array.from({ length: n }, (_, k) => {
    const angle = (2 * Math.PI * k) / n;
    return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)] as const;
  });

  const navigate = (event: MouseEvent<HTMLAnchorElement>, route: RouteId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    onNavigate(route);
  };

  return (
    <div className="home">
      <section className="home-intro" aria-labelledby="home-title">
        <h1 id="home-title">Resuelve ejercicios de álgebra superior aplicada paso a paso.</h1>
        <p>
          Practica matrices, sistemas lineales, inducción matemática, números complejos y polinomios
          reales con fracciones exactas, gráficas interactivas y exportación a PDF.
        </p>
        <div className="home-actions">
          <a className="btn btn-primary" href="#/sistemas" onClick={(e) => navigate(e, 'sistemas')}>
            Probar un sistema de ecuaciones
          </a>
          <a
            className="btn btn-outline"
            href="#temas"
            onClick={(event) => {
              event.preventDefault();
              const topics = document.getElementById('temas');
              topics?.focus();
              topics?.scrollIntoView({ block: 'start' });
            }}
          >
            Explorar unidades
          </a>
        </div>
      </section>

      <section id="temas" className="home-topics" tabIndex={-1} aria-labelledby="topics-title">
        <h2 id="topics-title">Unidades de Álgebra Superior Aplicada (FCCA 002)</h2>
        <ul>
          {TOPICS.map((topic) => (
            <li key={topic.id}>
              <a href={buildHash(topic.id)} onClick={(event) => navigate(event, topic.id)}>
                <span className="topic-mark" aria-hidden="true">
                  {topic.mark}
                </span>
                <div>
                  <h3>{topic.title}</h3>
                  <p>{topic.action}</p>
                </div>
                <span className="topic-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-experiment" aria-labelledby="experiment-title">
        <div className="experiment-header">
          <h2 id="experiment-title">Explora las raíces n-ésimas de la unidad</h2>
          <p>
            Mueve el control y observa cómo las soluciones de zⁿ = 1 forman un polígono regular.
          </p>
        </div>
        <svg
          viewBox="0 0 420 320"
          role="img"
          aria-label={`Polígono regular de las ${n} raíces de la unidad en el plano complejo`}
        >
          <defs>
            <pattern id="home-grid" width="34" height="34" patternUnits="userSpaceOnUse">
              <path d="M 34 0 L 0 0 0 34" fill="none" stroke="#e8edf0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="420" height="320" fill="url(#home-grid)" />
          <path d="M 35 160 H 385 M 210 25 V 295" stroke="#b7c4cc" fill="none" />
          <text x="380" y="150" fill="#667582" fontSize="12">
            Re
          </text>
          <text x="218" y="34" fill="#667582" fontSize="12">
            Im
          </text>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#aebcc5"
            strokeDasharray="5 4"
            strokeWidth="1.4"
          />
          <polygon
            points={vertices.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
            fill="#dbeaf2"
            fillOpacity="0.7"
            stroke="#176184"
            strokeWidth="2"
          />
          {vertices.map(([x, y], i) => (
            <g key={i}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="#7aa8c2" strokeWidth="1.2" />
              <circle cx={x} cy={y} r="4.5" fill={i === 0 ? '#dc8307' : '#176184'} />
            </g>
          ))}
          <circle cx={cx} cy={cy} r="3.5" fill="#176184" />
        </svg>
        <div className="experiment-footer">
          <label className="experiment-slider" htmlFor="home-roots-n">
            Índice de raíz <output aria-hidden="true">n = {n}</output>
            <input
              id="home-roots-n"
              type="range"
              min="3"
              max="12"
              step="1"
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
            />
          </label>
        </div>
      </section>

      <section className="home-tools" aria-labelledby="tools-title">
        <h2 id="tools-title">Herramientas</h2>
        <div>
          <a href="#/matrices" onClick={(event) => navigate(event, 'matrices')}>
            Matrices y Cifrado de Hill
          </a>
          <a href="#/referencias" onClick={(event) => navigate(event, 'referencias')}>
            Biblioteca del curso
          </a>
        </div>
      </section>
    </div>
  );
}
