// Checador y RRHH: llamadas a los RPC (el backend valida permisos y reglas; aquí solo se tipan
// los argumentos con los tipos generados y se devuelve el mensaje en español del error).
import type { PostgrestError } from '@supabase/supabase-js';

import { MOCK } from '@/lib/mock';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';

// ponytail: la maqueta (MOCK) no tiene mundo demo de checador/RRHH; no se llama a Supabase.
const MOCK_RES = { ok: false as const, message: 'No disponible en la maqueta: usa el backend local.', code: 'MOCK' };

type Fns = Database['public']['Functions'];
export type Res<T> = { ok: true; data: T } | { ok: false; message: string; code: string | null };

const rpcAny = (fn: string, args: unknown) =>
  (supabase.rpc as unknown as (f: string, a: unknown) => PromiseLike<{ data: unknown; error: PostgrestError | null }>)(
    fn,
    args,
  );

/** RPC con nombre y argumentos tipados; `details` del error trae el código estable (OUTSIDE_SITE…). */
export async function call<K extends keyof Fns, T = Fns[K]['Returns']>(
  fn: K,
  ...args: [Fns[K]['Args']] extends [never] ? [] : [Fns[K]['Args']]
): Promise<Res<T>> {
  if (MOCK) return MOCK_RES;
  const { data, error } = await rpcAny(fn as string, args[0] ?? {});
  if (error)
    return {
      ok: false,
      message: error.message || 'No se pudo completar. Inténtalo de nuevo.',
      code: error.details || null,
    };
  return { ok: true, data: data as T };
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

export type MyAccount = {
  kind: 'kiosk' | 'staff';
  all_sites: boolean;
  work_site_id: string | null;
  work_site: string | null;
  can_mark: boolean;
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
  };
  movements: { id: string; kind: string; date: string; reason: string | null; note: string | null; recorded_by: string | null }[];
  documents: { id: string; name: string; document_type: string | null; uploaded_at: string }[];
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
export async function fetchCatalog(kind: string): Promise<CatalogItem[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_catalog').select('*').eq('kind', kind).eq('is_active', true).order('sort_order');
  return data ?? [];
}
export async function fetchAbsenceTypes(): Promise<AbsenceType[]> {
  if (MOCK) return [];
  const { data } = await supabase.from('hr_absence_types').select('*').eq('is_active', true).order('sort_order');
  return data ?? [];
}

/** Entradas y salidas en bloques de 1,000 (el RPC no corta; PostgREST sí por página). */
export async function fetchMarks(site: string | null, from: string, to: string): Promise<Res<MarkRow[]>> {
  if (MOCK) return MOCK_RES;
  const out: MarkRow[] = [];
  for (let a = 0; ; a += 1000) {
    const { data, error } = await (supabase.rpc as unknown as (
      f: string,
      x: unknown,
    ) => { range: (a: number, b: number) => PromiseLike<{ data: MarkRow[] | null; error: PostgrestError | null }> })(
      'attendance_marks_list',
      { p_site: site, p_from: from, p_to: to },
    ).range(a, a + 999);
    if (error) return { ok: false, message: error.message, code: error.details || null };
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return { ok: true, data: out };
  }
}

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
