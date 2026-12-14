import { validateExercise } from './exercise';

/**
 * Enlaces para compartir ejercicios en AlgebraPy.
 *
 * El estado de cada módulo se serializa dentro del hash de la URL para que no se
 * necesite servidor ni base de datos al compartir ejercicios.
 */
export const ROUTES = [
  'inicio',
  'matrices',
  'sistemas',
  'induccion',
  'complejos',
  'polinomios',
  'referencias',
] as const;
export type RouteId = (typeof ROUTES)[number];

export interface ParsedHash {
  route: RouteId;
  data: unknown;
  invalid?: boolean;
}

/** Codifica texto UTF-8 en base64 apto para URL sin caracteres reservados. */
export function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeState(state: unknown): string {
  return toBase64Url(JSON.stringify({ version: 1, state }));
}

/** Devuelve null si el texto está dañado para que un enlace roto nunca detenga la aplicación. */
export function decodeState(encoded: string): unknown {
  try {
    if (encoded.length > 20000) return null;
    const value: unknown = JSON.parse(fromBase64Url(encoded));
    if (value && typeof value === 'object' && 'version' in value) {
      return value.version === 1 && 'state' in value ? value.state : null;
    }
    return value;
  } catch {
    return null;
  }
}

export function parseHash(hash: string): ParsedHash {
  const clean = hash.replace(/^#\/?/, '');
  const [path, query = ''] = clean.split('?');
  const route = (ROUTES as readonly string[]).includes(path) ? (path as RouteId) : 'inicio';
  const params = new URLSearchParams(query);
  const d = params.get('d');
  const decoded = d ? decodeState(d) : null;
  const valid = d ? validateExercise(route, decoded) : true;
  return { route, data: valid ? decoded : null, invalid: !valid };
}

export function buildHash(route: RouteId, data?: unknown): string {
  const base = `#/${route === 'inicio' ? '' : route}`;
  return data === undefined || data === null ? base : `${base}?d=${encodeState(data)}`;
}
