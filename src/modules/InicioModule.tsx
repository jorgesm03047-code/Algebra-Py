import { useState, type MouseEvent } from 'react';
import { buildHash, type RouteId } from '../core/share';
import { TOPICS } from '../core/topics';

export function InicioModule({ onNavigate }: { onNavigate: (route: RouteId) => void }) {
  const [n, setN] = useState(5);
  const cx = 210;
  const cy = 152;
  const r = 96;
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
        <h1 id="home-title">Aprende álgebra superior paso a paso.</h1>
        <p>
          Resuelve ejercicios con fracciones exactas, entiende cómo plantear cada procedimiento y
          visualiza conceptos en 2D y 3D.
        </p>
        <div className="home-actions">
          <a
            className="home-btn home-btn-primary"
            href="#/sistemas"
            onClick={(e) => navigate(e, 'sistemas')}
          >
            Abrir un sistema lineal
          </a>
          <a
            className="home-btn home-btn-tinted"
            href="#temas"
            onClick={(event) => {
              event.preventDefault();
              const topics = document.getElementById('temas');
              topics?.focus();
              topics?.scrollIntoView({ block: 'start' });
            }}
          >
            Explorar temas
          </a>
        </div>
      </section>

      <section className="home-experiment" aria-labelledby="experiment-title">
        <div className="experiment-header">
          <h2 id="experiment-title">Raíces n-ésimas de la unidad</h2>
          <p>Soluciones de zⁿ = 1 en el plano complejo.</p>
        </div>
        <div className="experiment-canvas">
          <svg
            viewBox="0 0 420 304"
            role="img"
            aria-label={`Polígono regular de las ${n} raíces de la unidad en el plano complejo`}
          >
            <defs>
              <pattern id="home-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#edf2f5" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="420" height="304" fill="url(#home-grid)" />
            <path d="M 36 152 H 384 M 210 24 V 280" stroke="#c7d3dc" fill="none" />
            <text x="376" y="142" fill="#526572" fontSize="12">
              Re
            </text>
            <text x="218" y="34" fill="#526572" fontSize="12">
              Im
            </text>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#b7c6d0"
              strokeDasharray="4 4"
              strokeWidth="1.4"
            />
            <polygon
              points={vertices.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
              fill="#e2eff6"
              fillOpacity="0.82"
              stroke="#145779"
              strokeWidth="2"
            />
            {vertices.map(([x, y], i) => (
              <g key={i}>
                <line x1={cx} y1={cy} x2={x} y2={y} stroke="#8fb3c8" strokeWidth="1.2" />
                <circle cx={x} cy={y} r="4.5" fill={i === 0 ? '#dc8307' : '#145779'} />
              </g>
            ))}
            <circle cx={cx} cy={cy} r="3.5" fill="#145779" />
          </svg>
        </div>
        <div className="experiment-footer">
          <label className="experiment-slider" htmlFor="home-roots-n">
            <span>Índice</span>
            <output aria-hidden="true">n = {n}</output>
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

      <section id="temas" className="home-topics" tabIndex={-1} aria-labelledby="topics-title">
        <div className="home-section-head">
          <h2 id="topics-title">Temas</h2>
        </div>
        <ul className="grouped-list">
          {TOPICS.map((topic) => (
            <li key={topic.id}>
              <a href={buildHash(topic.id)} onClick={(event) => navigate(event, topic.id)}>
                <span className="topic-badge" aria-hidden="true">
                  {topic.mark}
                </span>
                <div className="topic-copy">
                  <h3>{topic.title}</h3>
                  <p>{topic.action}</p>
                </div>
                <span className="topic-chevron" aria-hidden="true">
                  ›
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="home-library-link">
          ¿Prefieres repasar con video?{' '}
          <a href="#/referencias" onClick={(event) => navigate(event, 'referencias')}>
            Abrir la Biblioteca →
          </a>
        </p>
      </section>
    </div>
  );
}
