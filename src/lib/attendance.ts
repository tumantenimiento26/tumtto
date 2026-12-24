// Reglas puras del checador (sin React ni Supabase). El backend vuelve a validar todo:
// aquí solo se decide qué muestra y qué deja tocar la pantalla.

export type MarkType = 'entry' | 'lunch_out' | 'lunch_return' | 'exit';

export const MARK_TYPES: readonly MarkType[] = ['entry', 'lunch_out', 'lunch_return', 'exit'];

export const MARK_LABEL: Record<MarkType, string> = {
  entry: 'Entrada',
  lunch_out: 'Salida a comer',
  lunch_return: 'Regreso de comer',
  exit: 'Salida',
};

/** Lo que se puede checar tras la última checada del día (espejo de `app.mark_allowed_after`). */
export function allowedAfter(last: string | null | undefined): MarkType[] {
  switch (last) {
    case 'entry':
      return ['lunch_out', 'exit'];
    case 'lunch_out':
      return ['lunch_return', 'exit'];
    case 'lunch_return':
      return ['exit'];
    case 'exit':
      return [];
    default:
      return ['entry'];
  }
}

/** El botón resaltado (espejo de `suggested` en `attendance_lookup`). */
export const suggestedAfter = (last: string | null | undefined): MarkType =>
  last === 'entry' || last === 'lunch_out' || last === 'lunch_return' ? 'exit' : 'entry';

/** «HH:MM» y «AAAA-MM-DD» en la zona de México de un instante (la checada sin conexión usa la hora del equipo). */
const hhmmMx = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', hour12: false });
export const timeOfMark = (iso: string | number | Date): string => hhmmMx.format(new Date(iso)).replace(/^24:/, '00:');
export const dayOfMark = (iso: string | number | Date): string => todayMx(new Date(iso));

/** Número de empleado como lo teclea la persona: mayúsculas, dígitos y guion, sin ceros a la izquierda (espejo de `app.employee_number_normalize`). */
export const normalizeNumber = (text: string): string => text.replace(/[^0-9A-Za-z-]/g, '').toUpperCase().replace(/^0+/, '');

/**
 * El `client_uuid` de un envío: repetir LO MISMO lleva el mismo (si la respuesta se perdió, el servidor contesta «ya estaba»
 * en vez de rechazarlo); otra persona, tipo u hora es otra checada y lleva uno nuevo.
 */
export type Attempt = { key: string; id: string };
export const attemptFor = (prev: Attempt | null, ...what: string[]): Attempt => {
  const key = what.join('|');
  return prev?.key === key ? prev : { key, id: crypto.randomUUID() };
};

export const isMarkType = (v: unknown): v is MarkType =>
  typeof v === 'string' && (MARK_TYPES as readonly string[]).includes(v);

/** Lectura del GPS del dispositivo. */
export type Reading = { lat: number; lng: number; accuracy: number | null };

/** Lugar como lo devuelve checador_sites_nearby / checador_location_check. */
export type SiteCheck = {
  has_pin: boolean;
  inside: boolean | null;
  distance_m: number | null;
  radius_m: number | null;
};

export type KioskGate =
  | { ok: true; note: string | null }
  | { ok: false; reason: 'no-site' | 'locating' | 'no-reading' | 'outside'; message: string };

/**
 * ¿Se puede checar en este lugar con esta lectura? Un lugar con pin exige lectura y estar dentro
 * del radio (el backend rechaza igual: LOCATION_REQUIRED / OUTSIDE_SITE); sin pin, siempre.
 */
export function kioskGate(
  site: SiteCheck | null,
  reading: Reading | null,
  locating: boolean,
): KioskGate {
  if (!site) return { ok: false, reason: 'no-site', message: 'Elige el lugar donde está este checador.' };
  if (!site.has_pin) return { ok: true, note: 'Este lugar no tiene pin: se checa sin ubicación.' };
  if (!reading)
    return locating
      ? { ok: false, reason: 'locating', message: 'Buscando la ubicación del dispositivo…' }
      : {
          ok: false,
          reason: 'no-reading',
          message: 'No hay ubicación del dispositivo. Permite la ubicación en el navegador para checar aquí.',
        };
  if (site.inside !== true)
    return {
      ok: false,
      reason: 'outside',
      message: `Estás a ${distanceText(site.distance_m)} del lugar. Solo se puede checar a menos de ${site.radius_m ?? '—'} m.`,
    };
  return { ok: true, note: `Dentro del lugar (a ${distanceText(site.distance_m)}).` };
}

/** «850 m», «1.2 km». */
export function distanceText(m: number | null | undefined): string {
  if (m == null || !Number.isFinite(m)) return '—';
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

/** Liga a Google Maps con 6 decimales (~10 cm). */
export const mapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

export const LOCATION_LABEL: Record<string, string> = {
  inside: 'Dentro',
  no_pin: 'Sin pin',
  not_applicable: 'Manual',
};

export const ORIGIN_LABEL: Record<string, string> = {
  kiosk: 'Checador',
  self: 'Teléfono',
  manual: 'Manual',
};

/** Coordenadas escritas a mano («20.6736, -103.3691» o pegadas de Google Maps). */
export function parseLatLng(text: string): { lat: number; lng: number } | null {
  const m = text.trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

/** «2026-12-15» en la zona de México (la del backend). */
export function todayMx(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now);
}

/** Suma días a una fecha AAAA-MM-DD. */
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
