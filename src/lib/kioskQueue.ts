// Cola de checadas SIN CONEXIÓN del kiosco (porte de Armaqop `colaChecador.ts` vía COE). Módulo PURO: sin red ni
// IndexedDB; el almacén (`kioskQueueIdb.ts`) y la subida (`attendance_mark_offline`) entran por parámetro.
//  - En el equipo se guarda `QueueItem` y NADA más (`newItem` copia campo por campo): el descriptor del rostro nunca se
//    persiste; vive en memoria por `client_uuid` y se pierde al cerrar la página (si falta al subir va `null` y el
//    servidor contesta FACE_REQUIRED → «rechazada»: pide una checada manual).
//  - El servidor acepta la hora del equipo de hasta 7 días atrás y 5 minutos adelante (TIME_OUT_OF_RANGE): una checada
//    más vieja se marca rechazada aquí sin gastar la llamada.
//  - Un rechazo de negocio (42501/22023/P0001/P0002/23505) es FINAL. Red, 5xx, 408/429, 404 y sesión vencida son
//    TRANSITORIOS: la checada se queda y se reintenta con el mismo `client_uuid` (idempotente en el servidor).
//  - Se sube en orden de `marked_at`, de una en una; encolar dos veces el mismo `client_uuid` deja una sola.
import { allowedAfter, dayOfMark, isMarkType, suggestedAfter, timeOfMark, type MarkType } from './attendance';

export type QueueStatus = 'pending' | 'rejected';

export interface QueueItem {
  client_uuid: string;
  site: string;
  number: string;
  full_name: string;
  type: MarkType;
  /** Hora del equipo al tocar el botón (ISO, UTC). */
  marked_at: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  status: QueueStatus;
  code: string | null;
  message: string | null;
}

export interface NewMark {
  client_uuid: string;
  site: string;
  number: string;
  full_name?: string | null;
  type: MarkType;
  marked_at: string | number | Date;
  lat?: number | null;
  lng?: number | null;
  accuracy?: number | null;
}

export interface QueueStore {
  list(site: string): Promise<QueueItem[]>;
  get(clientUuid: string): Promise<QueueItem | null>;
  put(item: QueueItem): Promise<void>;
  remove(clientUuid: string): Promise<void>;
}

/** La cola de varios lugares como una sola: el orden del día de una persona no distingue lugares. */
export const acrossSites = (store: QueueStore, sites: readonly string[]): QueueStore => ({
  ...store,
  list: async () => (await Promise.all(sites.map(s => store.list(s)))).flat(),
});

/** Ventana que acepta `attendance_mark_offline`. */
export const OFFLINE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const OFFLINE_MAX_AHEAD_MS = 5 * 60 * 1000;

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Lo único que se escribe en el equipo: sin descriptor, sin imagen. */
export function newItem(c: NewMark): QueueItem {
  const at = new Date(c.marked_at);
  if (!c.client_uuid || !c.site || !c.number) throw new Error('Falta el identificador, el lugar o el número de la checada.');
  if (!isMarkType(c.type)) throw new Error('La checada es entrada, salida a comer, regreso de comer o salida.');
  if (Number.isNaN(at.getTime())) throw new Error('La hora de la checada no es válida.');
  return {
    client_uuid: c.client_uuid,
    site: c.site,
    number: c.number,
    full_name: c.full_name ?? '',
    type: c.type,
    marked_at: at.toISOString(),
    lat: num(c.lat),
    lng: num(c.lng),
    accuracy: num(c.accuracy),
    status: 'pending',
    code: null,
    message: null,
  };
}

export async function enqueue(store: QueueStore, c: NewMark): Promise<QueueItem> {
  const existing = await store.get(c.client_uuid);
  if (existing) return existing;
  const item = newItem(c);
  await store.put(item);
  return item;
}

export const sortQueue = <T extends { marked_at: string; client_uuid: string }>(items: readonly T[]): T[] =>
  [...items].sort(
    (a, b) => new Date(a.marked_at).getTime() - new Date(b.marked_at).getTime() || a.client_uuid.localeCompare(b.client_uuid),
  );

export const queueCounts = (items: readonly QueueItem[]) => ({
  pending: items.filter(i => i.status === 'pending').length,
  rejected: items.filter(i => i.status === 'rejected').length,
});

/** ¿La hora del equipo cabe en la ventana del servidor? */
export function withinOfflineWindow(markedAt: string, now = Date.now()): boolean {
  const t = new Date(markedAt).getTime();
  return t >= now - OFFLINE_MAX_AGE_MS && t <= now + OFFLINE_MAX_AHEAD_MS;
}

// Descriptor del rostro: SOLO en memoria.
const descriptors = new Map<string, number[]>();
export const keepDescriptor = (clientUuid: string, d: readonly number[]) => void descriptors.set(clientUuid, [...d]);
export const descriptorOf = (clientUuid: string): number[] | null => descriptors.get(clientUuid) ?? null;
export const dropDescriptor = (clientUuid: string) => void descriptors.delete(clientUuid);

export interface UploadError {
  code: string | null;
  status: number | null;
  message: string;
  /** Código estable del servidor (`error.details`, p. ej. OUTSIDE_SITE). */
  detail: string | null;
}

export const FINAL_CODES = ['42501', '22023', 'P0001', 'P0002', '23505'] as const;

export const sessionExpired = (e: Pick<UploadError, 'code' | 'status' | 'message'>): boolean =>
  e.status === 401 || e.code === 'PGRST301' || e.code === 'PGRST303' || /jwt (is )?expired/i.test(e.message);

export function classifyError(e: Pick<UploadError, 'code' | 'status' | 'message'>): 'final' | 'transient' {
  if (sessionExpired(e)) return 'transient';
  if ((FINAL_CODES as readonly string[]).includes(e.code ?? '')) return 'final';
  const s = e.status;
  if (s == null || s === 0 || s >= 500 || s === 408 || s === 429 || s === 404) return 'transient';
  return s >= 400 ? 'final' : 'transient';
}

export type MarkOutcome<T> = { kind: 'done'; data: T } | { kind: 'saved' } | { kind: 'rejected'; message: string };

/**
 * Una checada es UNA: el intento en línea y lo que se guarda en el equipo si el servidor no contesta llevan el mismo
 * `client_uuid` y la hora del toque. Si el servidor sí la registró y solo se perdió la respuesta, al subirla contesta
 * «ya estaba» en vez de rechazarla.
 */
export async function markOnce<T>(d: {
  mark: NewMark;
  online: boolean;
  send: (m: NewMark) => Promise<{ ok: true; data: T } | { ok: false; message: string; pgCode?: string | null; status?: number }>;
  save: (m: NewMark) => Promise<unknown>;
}): Promise<MarkOutcome<T>> {
  if (d.online) {
    const r = await d.send(d.mark);
    if (r.ok) return { kind: 'done', data: r.data };
    if (classifyError({ code: r.pgCode ?? null, status: r.status ?? null, message: r.message }) === 'final')
      return { kind: 'rejected', message: r.message };
  }
  try {
    await d.save(d.mark);
    return { kind: 'saved' };
  } catch {
    return { kind: 'rejected', message: 'No hay señal y la checada no se pudo guardar en este equipo. Inténtalo de nuevo o pide una checada manual.' };
  }
}

export interface SyncDeps {
  store: QueueStore;
  site: string;
  upload: (item: QueueItem, descriptor: number[] | null) => Promise<void>;
  onSessionExpired?: () => Promise<void>;
  descriptor?: (clientUuid: string) => number[] | null;
  now?: () => number;
}

export interface SyncResult {
  uploaded: QueueItem[];
  rejected: QueueItem[];
  pending: number;
  stopped: UploadError | null;
  busy: boolean;
}

const syncing = new Set<string>();

/** Sube lo pendiente en orden (`site` solo evita dos subidas a la vez); un error transitorio corta y deja el resto para el siguiente intento. */
export async function syncQueue(d: SyncDeps): Promise<SyncResult> {
  const res: SyncResult = { uploaded: [], rejected: [], pending: 0, stopped: null, busy: false };
  if (syncing.has(d.site)) return { ...res, busy: true };
  syncing.add(d.site);
  const now = d.now ?? Date.now;
  const reject = async (item: QueueItem, err: Pick<UploadError, 'detail' | 'code' | 'message'>) => {
    const r: QueueItem = { ...item, status: 'rejected', code: err.detail ?? err.code, message: err.message };
    await d.store.put(r);
    dropDescriptor(item.client_uuid);
    res.rejected.push(r);
  };
  try {
    const queue = sortQueue((await d.store.list(d.site)).filter(i => i.status === 'pending'));
    for (const item of queue) {
      if (!withinOfflineWindow(item.marked_at, now())) {
        await reject(item, {
          detail: 'TIME_OUT_OF_RANGE',
          code: '22023',
          message: 'Pasaron más de 7 días sin señal y el servidor ya no la acepta.',
        });
        continue;
      }
      try {
        await d.upload(item, (d.descriptor ?? descriptorOf)(item.client_uuid));
        await d.store.remove(item.client_uuid);
        dropDescriptor(item.client_uuid);
        res.uploaded.push(item);
      } catch (e) {
        const err = toUploadError(e);
        if (classifyError(err) === 'final') {
          await reject(item, err);
          continue;
        }
        if (sessionExpired(err)) await d.onSessionExpired?.().catch(() => undefined);
        res.stopped = err;
        break;
      }
    }
    res.pending = (await d.store.list(d.site)).filter(i => i.status === 'pending').length;
    return res;
  } finally {
    syncing.delete(d.site);
  }
}

/** Lo lanzado por la subida (un error de PostgREST o de red) como `UploadError`. */
export function toUploadError(e: unknown): UploadError {
  const o = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return {
    code: text(o.code),
    status: typeof o.status === 'number' ? o.status : null,
    message: text(o.message) ?? 'No pudimos subir la checada.',
    detail: text(o.details) ?? text(o.detail),
  };
}

/** Una persona de `attendance_roster` (se guarda en memoria con señal). */
export interface RosterPerson {
  employee_id: string;
  employee_number: string;
  full_name: string;
  position: string | null;
  face_registered_at: string | null;
  marks: { type: string; time: string; work_site: string }[];
}

export interface OfflinePerson {
  employee_id: string;
  employee_number: string;
  full_name: string;
  position: string | null;
  has_face: boolean;
  marks: { type: string; time: string; work_site: string }[];
  allowed: MarkType[];
  suggested: MarkType;
  day_over: boolean;
  offline: true;
}

/**
 * Sin señal: la persona del número tecleado vista desde la plantilla en memoria, con lo que ya traía más lo que está en
 * la cola de hoy. `null` = ese número no está en la plantilla de este lugar.
 */
export function personOffline(
  roster: readonly RosterPerson[],
  number: string,
  queue: readonly QueueItem[],
  today: string,
): OfflinePerson | null {
  const p = roster.find(r => r.employee_number === number);
  if (!p) return null;
  const local = sortQueue(
    queue.filter(i => i.number === number && i.status === 'pending' && dayOfMark(i.marked_at) === today),
  ).map(i => ({ type: i.type as string, time: timeOfMark(i.marked_at), work_site: 'sin subir' }));
  const marks = [...p.marks, ...local];
  const last = marks[marks.length - 1]?.type ?? null;
  return {
    employee_id: p.employee_id,
    employee_number: p.employee_number,
    full_name: p.full_name,
    position: p.position,
    has_face: !!p.face_registered_at,
    marks,
    allowed: allowedAfter(last),
    suggested: suggestedAfter(last),
    day_over: last === 'exit',
    offline: true,
  };
}
