// Checador y RRHH: llamadas a los RPC (el backend valida permisos y reglas; aquí solo se tipan
// los argumentos con los tipos generados y se devuelve el mensaje en español del error).
import type { PostgrestError } from '@supabase/supabase-js';

import type { QueueItem, RosterPerson } from '@/lib/kioskQueue';
import { MOCK } from '@/lib/mock';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';

// ponytail: la maqueta (MOCK) no tiene mundo demo de checador/RRHH; no se llama a Supabase.
const MOCK_RES = { ok: false as const, message: 'No disponible en la maqueta: usa el backend local.', code: 'MOCK' };

type Fns = Database['public']['Functions'];
/** Error: `code` = código estable del servidor (`details`, p. ej. OUTSIDE_SITE); `pgCode` y `status` deciden si se reintenta. */
export type Res<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; code: string | null; pgCode?: string | null; status?: number };

type RpcResult = { data: unknown; error: Pick<PostgrestError, 'message' | 'details' | 'code'> | null; status: number };
type RpcQuery = PromiseLike<RpcResult> & { range(a: number, b: number): RpcQuery; abortSignal(s: AbortSignal): RpcQuery };

/** PostgREST corta cada lista en 1,000 filas (`max_rows`) sin avisar. */
const PAGE = 1000;
/** Lo que espera el checador a que el servidor conteste; pasado ese tiempo cuenta como «sin señal» (status 0). */
export const KIOSK_TIMEOUT_MS = 15_000;
const KIOSK_FNS = new Set([
  'checador_my_account',
  'checador_sites_nearby',
  'attendance_roster',
  'attendance_lookup',
  'attendance_identify',
  'attendance_mark',
  'attendance_mark_offline',
  'attendance_mark_manual',
  'attendance_face_register',
]);
const NO_ANSWER = 'No pudimos conectar con el servidor. Revisa la señal e inténtalo de nuevo.';

async function rpcAny(fn: string, args: unknown, from = 0): Promise<RpcResult> {
  let q = (supabase.rpc as unknown as (f: string, a: unknown) => RpcQuery)(fn, args);
  if (from) q = q.range(from, from + PAGE - 1);
  if (!KIOSK_FNS.has(fn)) return q;
  const signal = AbortSignal.timeout(KIOSK_TIMEOUT_MS);
  // La carrera cubre también la renovación de la sesión, que va antes del `fetch` y no ve la señal.
  return Promise.race([
    q.abortSignal(signal),
    new Promise<RpcResult>(done =>
      signal.addEventListener('abort', () => done({ data: null, error: { message: NO_ANSWER, details: '', code: '' }, status: 0 })),
    ),
  ]);
}

/** RPC con nombre y argumentos tipados; `details` del error trae el código estable (OUTSIDE_SITE…). Una lista llega completa. */
export async function call<K extends keyof Fns, T = Fns[K]['Returns']>(
  fn: K,
  ...args: [Fns[K]['Args']] extends [never] ? [] : [Fns[K]['Args']]
): Promise<Res<T>> {
  if (MOCK) return MOCK_RES;
  let rows: unknown[] | null = null;
  for (;;) {
    const { data, error, status } = await rpcAny(fn as string, args[0] ?? {}, rows?.length);
    if (error)
      return {
        ok: false,
        // Sin código no contestó la base (red caída, tiempo agotado, servidor abajo): el texto del navegador viene en inglés.
        message: error.code ? error.message || 'No se pudo completar. Inténtalo de nuevo.' : NO_ANSWER,
        code: error.code ? error.details || null : null,
        pgCode: error.code || null,
        status,
      };
    if (!Array.isArray(data)) return { ok: true, data: data as T };
    rows = rows ? [...rows, ...data] : data;
    if (data.length < PAGE) return { ok: true, data: rows as T };
  }
}

/** Sube una checada guardada sin conexión; lanza `{ code, details, message, status }` para que la cola decida. */
export async function uploadOfflineMark(item: QueueItem, descriptor: number[] | null): Promise<void> {
  if (MOCK) throw { message: MOCK_RES.message, status: 0 };
  const { error, status } = await rpcAny('attendance_mark_offline', {
    p_site: item.site,
    p_number: item.number,
    p_type: item.type,
    p_marked_at: item.marked_at,
    p_client_uuid: item.client_uuid,
    p_descriptor: descriptor,
    p_lat: item.lat,
    p_lng: item.lng,
    p_accuracy: item.accuracy,
  });
  if (error) throw { code: error.code, details: error.details, message: error.message, status };
}

export type MarkRow = Fns['attendance_marks_list']['Returns'][number];
export type SiteNearby = Fns['checador_sites_nearby']['Returns'][number];
export type BalanceRow = Fns['hr_balances']['Returns'][number];
export type LinkCandidate = Fns['hr_link_candidates']['Returns'][number];
export type KioskAccount = Fns['admin_checador_accounts']['Returns'][number];
export type RequestRow = Fns['hr_requests_search']['Returns'][number];
export type MovementRow = Fns['hr_movements']['Returns'][number];
export type WorkSite = Database['public']['Tables']['work_sites']['Row'];
export type HrSettings = Database['public']['Tables']['hr_settings']['Row'];
export type CatalogItem = Database['public']['Tables']['hr_catalog']['Row'];
export type AbsenceType = Database['public']['Tables']['hr_absence_types']['Row'];
export type VacationRule = Database['public']['Tables']['hr_vacation_rules']['Row'];
export type Holiday = Database['public']['Tables']['hr_holidays']['Row'];
export type VacationDays = Fns['hr_vacation_days_current']['Returns'][number];
export type CatalogKind = 'department' | 'termination_reason' | 'document_type';

export type MyAccount = {
  kind: 'kiosk' | 'staff';
  all_sites: boolean;
  work_site_id: string | null;
  work_site: string | null;
  can_mark: boolean;
};

export type Roster = RosterPerson[];

/** Resultado de `attendance_mark` / `attendance_mark_offline`. */
export type MarkResult = {
  type: string;
  time: string;
  full_name: string;
  work_site: string;
  distance_m: number | null;
  repeated: boolean;
  method: 'face' | 'id';
  offline: boolean;
};

export type Consent = {
  terms_version: string;
  signature: string;
  signed_at: string;
  registered_by: string | null;
  revoked_at: string | null;
  revoked_reason: string | null;
};

export type Lookup = {
  employee_id: string;
  employee_number: string;
  full_name: string;
  position: string | null;
  has_face: boolean;
  marks: { type: string; time: string; work_site: string }[];
  allowed: string[];
  suggested: string;
  day_over: boolean;
  /** Armada en el equipo desde la plantilla (sin señal). */
  offline?: true;
};

export type EmployeeFile = {
  employee: {
    id: string;
    employee_number: string;
    full_name: string;
    is_active: boolean;
    hire_date: string | null;
    period_start: string | null;
    period_end: string | null;
    workdays: number[];
    position: string | null;
    work_site_id: string | null;
    work_site: string | null;
    department_id: string | null;
    department: string | null;
    vacation_unlimited: boolean;
    profile_id: string | null;
    profile_name: string | null;
    has_face: boolean;
    photo_path: string | null;
  };
  movements: { id: string; kind: string; date: string; reason: string | null; note: string | null; recorded_by: string | null }[];
  documents: HrDocument[];
  adjustments: Adjustment[];
};

export type HrDocument = {
  id: string;
  name: string;
  document_type_id: string | null;
  document_type: string | null;
  storage_path: string;
  mime: string;
  bytes: number;
  uploaded_by: string | null;
  uploaded_at: string;
};

export type Adjustment = {
  id: string;
  kind: 'initial_balance' | 'adjustment';
  days: number;
  date: string;
  reason: string;
  recorded_by: string | null;
  recorded_at: string;
};

export type Balance = {
  status: 'ok' | 'no_hire_date';
  granted: number;
  adjustments: number;
  taken: number;
  scheduled: number;
  expired: number;
  available: number;
  seniority_years: number | null;
  next_anniversary: string | null;
  next_anniversary_days: number | null;
  vacation_unlimited: boolean;
};

export type ImportResult = {
  new?: number;
  updated?: number;
  unchanged?: number;
  valid?: number;
  empty: number;
  applied: number;
  errors: { row: number; employee_number?: string | null; error: string; message: string }[];
};

/** Lectura directa (RLS): lugares, ajustes y catálogos. */
export async function fetchSites(): Promise<WorkSite[] | null> {
  if (MOCK) return [];
  const { data, error } = await supabase.from('work_sites').select('*').order('name');
  return error ? null : data;
}
export async function fetchSettings(): Promise<HrSettings | null> {
  if (MOCK) return null;
  const { data } = await supabase.from('hr_settings').select('*').maybeSingle();
  return data ?? null;
}
/** `null` = no se pudo cargar (no es lo mismo que un catálogo vacío). */
export async function fetchCatalog(kind: string): Promise<CatalogItem[] | null> {
  if (MOCK) return [];
  const { data, error } = await supabase.from('hr_catalog').select('*').eq('kind', kind).eq('is_active', true).order('sort_order');
  return error ? null : data;
}
export async function fetchAbsenceTypes(): Promise<AbsenceType[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_absence_types').select('*').eq('is_active', true).order('sort_order');
  return data ?? [];
}

export const fetchMarks = (site: string | null, from: string, to: string): Promise<Res<MarkRow[]>> =>
  call('attendance_marks_list', { p_site: site as string, p_from: from, p_to: to });

/** Alta de cuenta de kiosco (admin-users · create_checador). */
export async function createKioskAccount(input: {
  email: string;
  full_name: string;
  password: string;
  work_site_id: string | null;
  all_sites: boolean;
}): Promise<Res<{ user_id: string }>> {
  if (MOCK) return MOCK_RES;
  const { edgeMessage } = await import('./staff');
  const { data, error } = await supabase.functions.invoke('admin-users', { body: { action: 'create_checador', ...input } });
  if (error)
    return { ok: false, message: await edgeMessage(error, 'No pudimos crear la cuenta. Inténtalo de nuevo.'), code: null };
  return { ok: true, data: { user_id: (data as { user_id?: string } | null)?.user_id ?? '' } };
}

/** Políticas (lectura directa por RLS; quien ve RH las ve todas, incluso las desactivadas). */
export async function fetchCatalogAll(kind: CatalogKind): Promise<CatalogItem[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_catalog').select('*').eq('kind', kind).order('is_active', { ascending: false }).order('name');
  return data ?? [];
}
export async function fetchAbsenceTypesAll(): Promise<AbsenceType[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_absence_types').select('*').order('sort_order').order('name');
  return data ?? [];
}
export async function fetchRules(): Promise<VacationRule[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_vacation_rules').select('*').order('is_system', { ascending: false }).order('effective_from');
  return data ?? [];
}
export async function fetchHolidays(year: number): Promise<Holiday[]> {
  if (MOCK) return [];
  const { data } = await supabase
    .from('hr_holidays')
    .select('*')
    .gte('holiday_date', `${year}-01-01`)
    .lte('holiday_date', `${year}-12-31`)
    .order('holiday_date');
  return data ?? [];
}

/** Archivos del expediente (bucket privado `hr-files`). */
export const HR_FILE_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
export const HR_FILE_MAX = 10 * 1024 * 1024;

/** Extensión y tipo que acepta el bucket, o el mensaje de por qué no. */
export function hrFileCheck(name: string, bytes: number): { ext: string; mime: string } | { error: string } {
  const ext = (name.split('.').pop() ?? '').toLowerCase();
  const mime = HR_FILE_TYPES[ext];
  if (!mime || ext === name.toLowerCase()) return { error: 'Sube un PDF, una imagen (JPG, PNG, WEBP, HEIC) o un Word.' };
  if (bytes > HR_FILE_MAX) return { error: 'El archivo pesa más de 10 MB.' };
  if (bytes === 0) return { error: 'El archivo está vacío.' };
  return { ext, mime };
}

/** Sube un documento al expediente y lo registra (primero Storage, luego `hr_document_register`). */
export async function uploadHrDocument(employeeId: string, file: File, documentTypeId: string | null): Promise<Res<string>> {
  if (MOCK) return MOCK_RES;
  const chk = hrFileCheck(file.name, file.size);
  if ('error' in chk) return { ok: false, message: chk.error, code: 'INVALID_FILE' };
  const path = `${employeeId}/file/${crypto.randomUUID()}.${chk.ext}`;
  const up = await supabase.storage.from('hr-files').upload(path, file, { contentType: chk.mime, upsert: false });
  if (up.error) return { ok: false, message: 'No se pudo subir el archivo. Inténtalo de nuevo.', code: null };
  return call<'hr_document_register', string>('hr_document_register', {
    p_employee_id: employeeId,
    p_path: path,
    p_name: file.name.slice(0, 200),
    p_mime: chk.mime,
    p_bytes: file.size,
    p_document_type_id: documentTypeId ?? undefined,
  });
}

/** Liga firmada (1 minuto) para ver o descargar un archivo del expediente. */
export async function hrFileUrl(path: string): Promise<Res<string>> {
  if (MOCK) return MOCK_RES;
  const { data, error } = await supabase.storage.from('hr-files').createSignedUrl(path, 60);
  if (error || !data) return { ok: false, message: 'No se pudo abrir el archivo.', code: null };
  return { ok: true, data: data.signedUrl };
}
