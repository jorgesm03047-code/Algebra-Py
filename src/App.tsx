import React, { lazy, Suspense, useEffect, useState } from 'react';
import { buildHash, parseHash, type RouteId } from './core/share';
import {
  DEFAULTS,
  isExerciseRoute,
  readDrafts,
  reportExerciseState,
  validateExercise,
  type Exercises,
} from './core/exercise';
import { Header } from './components/layout/Header';
import { ExerciseLink } from './components/export/ExerciseLink';
import { Footer } from './components/layout/Footer';
import { ShareModal } from './components/share/ShareModal';
import { InicioModule } from './modules/InicioModule';

const MatricesModule = lazy(() =>
  import('./modules/MatricesModule').then((m) => ({ default: m.MatricesModule })),
);
const SistemasModule = lazy(() =>
  import('./modules/SistemasModule').then((m) => ({ default: m.SistemasModule })),
);
const InduccionModule = lazy(() =>
  import('./modules/InduccionModule').then((m) => ({ default: m.InduccionModule })),
);
const ComplejosModule = lazy(() =>
  import('./modules/ComplejosModule').then((m) => ({ default: m.ComplejosModule })),
);
const PolinomiosModule = lazy(() =>
  import('./modules/PolinomiosModule').then((m) => ({ default: m.PolinomiosModule })),
);
const ReferenciasModule = lazy(() =>
  import('./modules/ReferenciasModule').then((m) => ({ default: m.ReferenciasModule })),
);

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteId>('inicio');
  const [states, setStates] = useState<Exercises>(() => ({
    ...DEFAULTS,
    ...readDrafts(),
  }));
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    const handleHash = () => {
      const parsed = parseHash(window.location.hash);
      setRoute(parsed.route);
      if (parsed.invalid) {
        setNotice(
          'El enlace no contiene un ejercicio válido. Cargamos tus datos guardados o un ejemplo para empezar.',
        );
      } else if (parsed.data && validateExercise(parsed.route, parsed.data)) {
        setStates((prev) => ({ ...prev, [parsed.route]: parsed.data }));
        setNotice('Ejercicio compartido cargado. Puedes editarlo y explorar el procedimiento.');
      } else {
        setNotice('');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem('algebrapy:drafts:v1', JSON.stringify(states));
      } catch {
        // El ejercicio sigue disponible aunque el navegador no permita guardar.
      }
    }, 350);
    return () => window.clearTimeout(id);
  }, [states]);

  const update = (state: unknown) => {
    if (validateExercise(route, state)) {
      setStates((prev) => ({ ...prev, [route]: state }));
      history.replaceState(null, '', buildHash(route, state));
    }
  };

  const navigate = (next: RouteId) => {
    window.location.hash = buildHash(next);
    setRoute(next);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById('main-content')?.focus());
  };

  const exerciseUrl = (forReport = false) => {
    const data = isExerciseRoute(route)
      ? forReport
        ? reportExerciseState(route, states)
        : states[route]
      : undefined;
    return `${location.origin}${location.pathname}${buildHash(route, data)}`;
  };

  return (
    <div className="app-container">
      <Header
        currentRoute={route}
        onNavigate={navigate}
        onOpenShare={() => setShareUrl(exerciseUrl())}
      />
      <main className="main-content" id="main-content" tabIndex={-1}>
        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar aviso"
              onClick={() => setNotice('')}
            >
              ×
            </button>
          </div>
        )}
        <ExerciseLink.Provider value={() => exerciseUrl(true)}>
          <Suspense fallback={<div className="loading">Cargando módulo…</div>}>
            {route === 'inicio' && <InicioModule onNavigate={navigate} />}
            {route === 'matrices' && (
              <MatricesModule initialState={states.matrices} onStateChange={update} />
            )}
            {route === 'sistemas' && (
              <SistemasModule initialState={states.sistemas} onStateChange={update} />
            )}
            {route === 'induccion' && (
              <InduccionModule initialState={states.induccion} onStateChange={update} />
            )}
            {route === 'complejos' && (
              <ComplejosModule initialState={states.complejos} onStateChange={update} />
            )}
            {route === 'polinomios' && (
              <PolinomiosModule initialState={states.polinomios} onStateChange={update} />
            )}
            {route === 'referencias' && <ReferenciasModule onNavigate={navigate} />}
          </Suspense>
        </ExerciseLink.Provider>
      </main>
      <Footer />
      <ShareModal isOpen={Boolean(shareUrl)} url={shareUrl} onClose={() => setShareUrl('')} />
    </div>
  );
};
