// Rostro del checador (porte de Armaqop `rostro.ts` vía COE). Human (@vladmandic/human, MIT) corre en el navegador:
// detecta UNA cara, revisa que sea real y esté viva (antispoof y liveness) y saca su descriptor (faceres, 1024 números).
// No se guardan fotos ni video: solo sale el descriptor, y nunca se escribe en el equipo (ver kioskQueue.ts).
// Los modelos se copian de node_modules a `public/face-models/` antes de `dev` y `build` (scripts/copy-face-models.mjs).
// Backend WebGL y SIN respaldo WASM: tfjs prueba WASM antes que WebGL y, sin los .wasm servidos, deja un 404 por carga.
import type { Config, FaceResult, Human } from '@vladmandic/human';

/** Modelo con el que se guarda el alta (`employee_faces.model`). */
export const FACE_MODEL = 'human-3.3.6/faceres';
/** Números del descriptor (`app.face_descriptor_valid` exige 1024). */
export const DESCRIPTOR_LENGTH = 1024;

const MIN_SCORE = 0.6;
const MIN_SIDE = 150;
const MAX_TURN = 0.4;
const MAX_MS = 20_000;

type Failure = 'no-face' | 'many' | 'far' | 'turned' | 'fake';
export type FaceRead = { state: 'ok'; descriptor: number[] } | { state: Failure };

export const READ_MESSAGE: Record<Failure, string> = {
  'no-face': 'Pon tu cara frente a la cámara.',
  many: 'Solo una persona frente a la cámara.',
  far: 'Acércate un poco a la cámara.',
  turned: 'Mira de frente a la cámara.',
  fake: 'No parece una persona real. Quita fotos o pantallas de enfrente.',
};

type Detected = Pick<FaceResult, 'score' | 'size' | 'real' | 'live' | 'embedding' | 'rotation'>;

/** Califica lo que Human vio en un cuadro. */
export function evaluateFaces(faces: Detected[]): FaceRead {
  if (!faces.length) return { state: 'no-face' };
  if (faces.length > 1) return { state: 'many' };
  const f = faces[0];
  if (f.score < MIN_SCORE) return { state: 'no-face' };
  if (Math.min(...f.size) < MIN_SIDE) return { state: 'far' };
  const a = f.rotation?.angle;
  if (a && (Math.abs(a.yaw) > MAX_TURN || Math.abs(a.pitch) > MAX_TURN)) return { state: 'turned' };
  if ((f.real ?? 0) < MIN_SCORE || (f.live ?? 0) < MIN_SCORE) return { state: 'fake' };
  if (f.embedding?.length !== DESCRIPTOR_LENGTH) return { state: 'no-face' };
  return { state: 'ok', descriptor: Array.from(f.embedding) };
}

/** Promedio elemento a elemento de varias tomas: el alta usa 3 para un descriptor más estable. */
export const averageDescriptors = (ds: number[][]): number[] =>
  ds[0].map((_, i) => ds.reduce((s, d) => s + d[i], 0) / ds.length);

const CONFIG: Partial<Config> = {
  modelBasePath: '/face-models/',
  backend: 'webgl',
  cacheSensitivity: 0,
  warmup: 'none',
  filter: { enabled: true, equalization: true },
  face: {
    enabled: true,
    detector: { rotation: false, maxDetected: 2, return: false },
    mesh: { enabled: true },
    iris: { enabled: false },
    attention: { enabled: false },
    description: { enabled: true },
    emotion: { enabled: false },
    antispoof: { enabled: true },
    liveness: { enabled: true },
    gear: { enabled: false },
  },
  body: { enabled: false },
  hand: { enabled: false },
  object: { enabled: false },
  gesture: { enabled: false },
  segmentation: { enabled: false },
};

let loaded: Promise<Human> | null = null;
/** Carga Human y los modelos una vez (~10 MB la primera vez; luego salen de la caché del navegador). */
export function loadFace(): Promise<Human> {
  loaded ??= import('@vladmandic/human')
    .then(async ({ default: H }) => {
      const h = new H(CONFIG);
      if (h.tf.findBackendFactory('wasm')) h.tf.removeBackend('wasm');
      await h.load();
      return h;
    })
    .catch((e: unknown) => {
      loaded = null;
      throw e;
    });
  return loaded;
}

/**
 * Pruebas sin una cara real: con `NEXT_PUBLIC_FACE_TEST=1` la lectura sale de `window.__faceTest` (1024 números o el
 * estado a simular). Sin la variable (producción) la rama se elimina del bundle.
 */
const testRead: (() => FaceRead) | null =
  process.env.NEXT_PUBLIC_FACE_TEST === '1'
    ? () => {
        const v = (window as { __faceTest?: unknown }).__faceTest;
        if (Array.isArray(v)) return { state: 'ok', descriptor: v as number[] };
        return { state: typeof v === 'string' && v in READ_MESSAGE ? (v as Failure) : 'no-face' };
      }
    : null;

export async function readFace(video: HTMLVideoElement): Promise<FaceRead> {
  if (testRead) return testRead();
  const h = await loadFace();
  const r = await h.detect(video);
  return evaluateFaces(r.face);
}

const pause = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Lee cuadros hasta juntar `takes` lecturas buenas y las promedia; `onRead` guía a la persona con cada estado. */
export async function captureFace(
  video: HTMLVideoElement,
  takes: number,
  onRead: (r: FaceRead, good: number) => void,
  signal: AbortSignal,
): Promise<number[]> {
  const good: number[][] = [];
  const until = Date.now() + MAX_MS;
  while (good.length < takes) {
    if (signal.aborted) throw new DOMException('Cancelado', 'AbortError');
    if (Date.now() > until) throw new Error('No se pudo leer el rostro. Busca mejor luz, mira de frente y vuelve a intentarlo.');
    const r = await readFace(video);
    if (r.state === 'ok') good.push(r.descriptor);
    onRead(r, good.length);
    await pause(r.state === 'ok' ? 300 : 120);
  }
  return averageDescriptors(good);
}

/** Pide la cámara; sin https `navigator.mediaDevices` no existe y se dice en claro. */
export function requestCamera(video: MediaTrackConstraints): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return Promise.reject(
      Object.assign(new Error('Este navegador no puede usar la cámara aquí. Abre la página en Chrome o Safari con la dirección segura (https).'), {
        name: 'NoCamera',
      }),
    );
  }
  return navigator.mediaDevices.getUserMedia({ video, audio: false });
}

/** Dónde se reactiva un permiso bloqueado. El iPad se presenta como Mac: `touches > 1`. */
export function howToEnable(permission: 'Cámara' | 'Ubicación', agent: string, touches: number): string {
  if (/iPhone|iPod|iPad/.test(agent) || (/Macintosh/.test(agent) && touches > 1))
    return `En el iPhone o iPad: Ajustes › el navegador › ${permission}, y elige «Permitir».`;
  if (/Android/.test(agent)) return `En Android: toca el ícono a la izquierda de la dirección › Permisos › ${permission} › Permitir.`;
  return `Toca el ícono a la izquierda de la dirección › Configuración del sitio › ${permission} › Permitir.`;
}

export function cameraMessage(e: unknown): string {
  const n = (e as { name?: string } | null)?.name;
  if (n === 'NotAllowedError' || n === 'SecurityError') {
    const where = typeof navigator === 'undefined' ? '' : ' ' + howToEnable('Cámara', navigator.userAgent, navigator.maxTouchPoints);
    return 'La cámara está bloqueada para esta página.' + where;
  }
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Este equipo no tiene una cámara disponible.';
  if (n === 'NotReadableError') return 'Otra app está usando la cámara. Ciérrala y vuelve a intentarlo.';
  return e instanceof Error && e.message ? e.message : 'No se pudo usar la cámara.';
}

/** Tope de la firma que acepta la base (`attendance_face_register`): caracteres del data URL PNG. */
export const MAX_SIGNATURE = 61440;
export const signatureValid = (s: string): boolean =>
  s.length <= MAX_SIGNATURE &&
  s.length >= 200 &&
  /^data:image\/png;base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s);
