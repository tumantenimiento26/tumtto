// `call` con el cliente REAL de supabase-js; solo la red es de mentira y se porta como PostgREST (corta en 1,000 filas).
import { createClient } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const net = vi.hoisted(() => ({ fetch: (() => Promise.reject(new Error('sin red'))) as typeof fetch }));
vi.mock('@/lib/supabase', () => ({
  supabase: createClient('http://db.test', 'anon', { global: { fetch: (u, o) => net.fetch(u, o) }, auth: { persistSession: false } }),
}));

const { call, fetchCatalog, fetchMarks } = await import('./hr');

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
let paths: string[] = [];
/** PostgREST: `limit`/`offset` de la URL y nunca más de 1,000 filas por respuesta. */
const postgrest =
  (total: number): typeof fetch =>
  async input => {
    const url = new URL(String(input));
    paths.push(url.pathname + url.search);
    const from = Number(url.searchParams.get('offset') ?? 0);
    const size = Math.min(1000, Number(url.searchParams.get('limit') ?? 1000));
    return json(Array.from({ length: Math.max(0, Math.min(size, total - from)) }, (_, i) => ({ id: from + i })));
  };

beforeEach(() => void (paths = []));
afterEach(() => vi.restoreAllMocks());

describe('listas de más de 1,000 filas', () => {
  it.each([0, 3, 1000, 1001, 2500])('llegan completas: %i', async total => {
    net.fetch = postgrest(total);
    const r = await call('hr_requests_search', {});
    expect(r.ok && r.data.length).toBe(total);
    expect(r.ok && new Set(r.data.map(x => x.id)).size).toBe(total);
  });
  it('las entradas y salidas también', async () => {
    net.fetch = postgrest(2001);
    const r = await fetchMarks(null, '2026-12-01', '2026-12-31');
    expect(r.ok && r.data.length).toBe(2001);
  });
  it('si falla una página se dice; no se entrega la lista a medias', async () => {
    let n = 0;
    net.fetch = async (u, o) => (n++ ? json({ code: '57014', message: 'tardó demasiado', details: null, hint: null }, 500) : postgrest(1500)(u, o));
    expect(await call('hr_requests_search', {})).toMatchObject({ ok: false, message: 'tardó demasiado' });
  });
  it('lo que no es lista llega tal cual, en una sola llamada', async () => {
    net.fetch = async u => (paths.push(String(u)), json({ status: 'ok' }));
    expect(await call('hr_balance', { p_employee_id: 'x' })).toEqual({ ok: true, data: { status: 'ok' } });
    expect(paths).toHaveLength(1);
  });
});

describe('cuando el servidor no contesta', () => {
  it('la red caída se explica en español y cuenta como sin señal', async () => {
    net.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
    const r = await call('attendance_lookup', { p_site: 's', p_number: '1001' });
    expect(r).toMatchObject({ ok: false, status: 0, pgCode: null, message: expect.stringMatching(/^No pudimos conectar/) });
  });
  it('el checador deja de esperar a los 15 segundos', async () => {
    const real = AbortSignal.timeout.bind(AbortSignal);
    const spy = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => real(20));
    net.fetch = () => new Promise(() => undefined); // ni contesta ni atiende la señal
    const r = await call('attendance_mark', { p_site: 's', p_number: '1001', p_type: 'entry' });
    expect(spy).toHaveBeenCalledWith(15_000);
    expect(r).toMatchObject({ ok: false, status: 0, message: expect.stringMatching(/^No pudimos conectar/) });
  }, 3000);
  it('un rechazo de la base conserva su mensaje y su código', async () => {
    net.fetch = async () => json({ code: 'P0001', message: 'Estás a 1.2 km', details: 'OUTSIDE_SITE', hint: null }, 400);
    expect(await call('attendance_lookup', { p_site: 's', p_number: '1001' })).toMatchObject({ ok: false, message: 'Estás a 1.2 km', code: 'OUTSIDE_SITE', pgCode: 'P0001' });
  });
  it('un catálogo que no cargó no es un catálogo vacío', async () => {
    net.fetch = async () => json({ code: '42501', message: 'x', details: null, hint: null }, 403);
    expect(await fetchCatalog('termination_reason')).toBeNull();
    net.fetch = async () => json([]);
    expect(await fetchCatalog('termination_reason')).toEqual([]);
  });
});
