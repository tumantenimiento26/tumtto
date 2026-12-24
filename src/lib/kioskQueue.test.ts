import { describe, expect, it } from 'vitest';

import {
  acrossSites,
  classifyError,
  descriptorOf,
  enqueue,
  keepDescriptor,
  markOnce,
  newItem,
  personOffline,
  syncQueue,
  toUploadError,
  type NewMark,
  type QueueItem,
  type QueueStore,
  type RosterPerson,
} from './kioskQueue';

function memoryStore(): QueueStore & { rows: Map<string, QueueItem> } {
  const rows = new Map<string, QueueItem>();
  return {
    rows,
    list: async site => [...rows.values()].filter(r => r.site === site).map(r => ({ ...r })),
    get: async id => (rows.has(id) ? { ...rows.get(id)! } : null),
    put: async item => void rows.set(item.client_uuid, { ...item }),
    remove: async id => void rows.delete(id),
  };
}

const NOW = Date.parse('2026-12-19T18:00:00Z');
const mark = (id: string, at: string, extra: Partial<Parameters<typeof newItem>[0]> = {}) => ({
  client_uuid: id,
  site: 'S1',
  number: '1001',
  type: 'entry' as const,
  marked_at: at,
  ...extra,
});

describe('newItem', () => {
  it('guarda solo los campos de la checada, nunca un descriptor', () => {
    const it0 = newItem({ ...mark('a', '2026-12-19T15:00:00Z', { lat: 20.6, lng: -103.3 }), descriptor: [1, 2, 3] } as never);
    expect(Object.keys(it0).sort()).toEqual(
      ['accuracy', 'client_uuid', 'code', 'full_name', 'lat', 'lng', 'marked_at', 'message', 'number', 'site', 'status', 'type'].sort(),
    );
    expect(JSON.stringify(it0)).not.toContain('descriptor');
    expect(it0.status).toBe('pending');
  });
  it('rechaza tipo o fecha inválidos', () => {
    expect(() => newItem(mark('a', 'no es fecha'))).toThrow(/hora/);
    expect(() => newItem({ ...mark('a', '2026-12-19T15:00:00Z'), type: 'comida' as never })).toThrow(/entrada/);
  });
});

describe('enqueue', () => {
  it('el mismo client_uuid dos veces deja una sola checada', async () => {
    const s = memoryStore();
    await enqueue(s, mark('a', '2026-12-19T15:00:00Z'));
    await enqueue(s, mark('a', '2026-12-19T16:00:00Z', { type: 'exit' }));
    expect(s.rows.size).toBe(1);
    expect(s.rows.get('a')!.type).toBe('entry');
  });
});

describe('classifyError', () => {
  it('rechazos de negocio son finales; red, 5xx, 404 y sesión vencida reintentan', () => {
    expect(classifyError({ code: 'P0001', status: 400, message: 'fuera' })).toBe('final');
    expect(classifyError({ code: '22023', status: 400, message: 'x' })).toBe('final');
    expect(classifyError({ code: null, status: 0, message: 'Failed to fetch' })).toBe('transient');
    expect(classifyError({ code: null, status: 503, message: 'x' })).toBe('transient');
    expect(classifyError({ code: 'PGRST301', status: 401, message: 'JWT expired' })).toBe('transient');
    expect(classifyError({ code: null, status: 404, message: 'x' })).toBe('transient');
  });
});

describe('syncQueue', () => {
  it('sube en orden de hora, quita lo subido, marca rechazado lo final y suelta el descriptor', async () => {
    const s = memoryStore();
    await enqueue(s, mark('b', '2026-12-19T17:00:00Z', { type: 'exit' }));
    await enqueue(s, mark('a', '2026-12-19T15:00:00Z'));
    await enqueue(s, mark('c', '2026-12-19T17:30:00Z', { number: '1002' }));
    keepDescriptor('a', [0.1, 0.2]);
    const seen: [string, number[] | null][] = [];
    const r = await syncQueue({
      store: s,
      site: 'S1',
      now: () => NOW,
      upload: async (item, d) => {
        seen.push([item.client_uuid, d]);
        if (item.client_uuid === 'c') throw { code: 'P0001', details: 'OUTSIDE_SITE', message: 'Estás a 1.2 km', status: 400 };
      },
    });
    expect(seen.map(x => x[0])).toEqual(['a', 'b', 'c']);
    expect(seen[0][1]).toEqual([0.1, 0.2]);
    expect(descriptorOf('a')).toBeNull();
    expect(r.uploaded.map(i => i.client_uuid)).toEqual(['a', 'b']);
    expect(r.rejected).toHaveLength(1);
    expect(s.rows.get('c')).toMatchObject({ status: 'rejected', code: 'OUTSIDE_SITE', message: 'Estás a 1.2 km' });
    expect(r.pending).toBe(0);
  });

  it('un error de red corta y deja la checada pendiente con el mismo client_uuid', async () => {
    const s = memoryStore();
    await enqueue(s, mark('a', '2026-12-19T15:00:00Z'));
    await enqueue(s, mark('b', '2026-12-19T16:00:00Z', { type: 'exit' }));
    let calls = 0;
    const r = await syncQueue({
      store: s,
      site: 'S1',
      now: () => NOW,
      upload: async () => {
        calls++;
        throw { message: 'TypeError: Failed to fetch', status: 0 };
      },
    });
    expect(calls).toBe(1);
    expect(r.stopped?.message).toMatch(/fetch/);
    expect(r.pending).toBe(2);
    expect([...s.rows.values()].every(i => i.status === 'pending')).toBe(true);
  });

  it('más de 7 días sin señal: se marca rechazada sin llamar al servidor', async () => {
    const s = memoryStore();
    await enqueue(s, mark('old', '2026-12-11T15:00:00Z'));
    let called = false;
    const r = await syncQueue({
      store: s,
      site: 'S1',
      now: () => NOW,
      upload: async () => {
        called = true;
      },
    });
    expect(called).toBe(false);
    expect(r.rejected[0]).toMatchObject({ client_uuid: 'old', code: 'TIME_OUT_OF_RANGE' });
  });
});

/** Servidor de mentira con las dos reglas de la base: el mismo `client_uuid` devuelve la checada que ya tenía y el orden del día. */
function fakeServer() {
  const saved: { uuid: string; type: string }[] = [];
  return {
    saved,
    mark(m: Pick<NewMark, 'client_uuid' | 'type'>) {
      const same = saved.find(x => x.uuid === m.client_uuid);
      if (same) return { type: same.type, repeated: true };
      const last = saved.at(-1)?.type;
      if (m.type === 'entry' ? last : !last)
        throw { code: 'P0001', details: 'SEQUENCE', message: 'No sigue en el orden del día.', status: 400 };
      saved.push({ uuid: m.client_uuid, type: m.type });
      return { type: m.type, repeated: false };
    },
  };
}

describe('markOnce', () => {
  const m = mark('u1', '2026-12-19T15:00:00Z');

  it('si el servidor la registró y se perdió la respuesta, al subirla queda una sola y no se rechaza', async () => {
    const server = fakeServer();
    const s = memoryStore();
    const r = await markOnce({
      mark: m,
      online: true,
      send: async x => {
        server.mark(x);
        return { ok: false as const, message: 'sin respuesta', status: 0 };
      },
      save: x => enqueue(s, x),
    });
    expect(r).toEqual({ kind: 'saved' });
    const up = await syncQueue({ store: s, site: 'S1', now: () => NOW, upload: async i => void server.mark(i) });
    expect(up.rejected).toEqual([]);
    expect(up.uploaded).toHaveLength(1);
    expect(server.saved).toHaveLength(1);
  });

  it('un rechazo de la base se muestra y no se guarda; sin señal ni siquiera se intenta en línea', async () => {
    const s = memoryStore();
    const save = (x: NewMark) => enqueue(s, x);
    expect(await markOnce({ mark: m, online: true, send: async () => ({ ok: false, message: 'Estás lejos', pgCode: 'P0001', status: 400 }), save })).toEqual({
      kind: 'rejected',
      message: 'Estás lejos',
    });
    expect(s.rows.size).toBe(0);
    let sent = 0;
    const offline = await markOnce({ mark: m, online: false, send: async () => (sent++, { ok: true as const, data: 1 }), save });
    expect([offline.kind, sent, s.rows.size]).toEqual(['saved', 0, 1]);
  });

  it('si el equipo no puede guardarla, lo dice (no se queda trabada ni promete «guardada»)', async () => {
    const r = await markOnce({ mark: m, online: false, send: async () => ({ ok: true, data: 1 }), save: () => Promise.reject(new Error('QuotaExceededError')) });
    expect(r).toMatchObject({ kind: 'rejected', message: expect.stringMatching(/no se pudo guardar en este equipo/) });
  });
});

describe('acrossSites', () => {
  it('entrada en un lugar y salida en otro suben juntas y en el orden del día', async () => {
    const server = fakeServer();
    const s = memoryStore();
    await enqueue(s, mark('sale', '2026-12-19T17:00:00Z', { type: 'exit', site: 'A' }));
    await enqueue(s, mark('entra', '2026-12-19T15:00:00Z', { site: 'B' }));
    await enqueue(s, mark('ajena', '2026-12-19T15:00:00Z', { site: 'C' }));
    const r = await syncQueue({ store: acrossSites(s, ['A', 'B']), site: 'A,B', now: () => NOW, upload: async i => void server.mark(i) });
    expect(r.uploaded.map(i => i.client_uuid)).toEqual(['entra', 'sale']);
    expect(r.rejected).toEqual([]);
    expect([...s.rows.keys()]).toEqual(['ajena']);
  });
});

describe('toUploadError', () => {
  it('toma el código estable de `details` de PostgREST', () => {
    expect(toUploadError({ code: 'P0001', details: 'FACE_REQUIRED', message: 'm', status: 400 })).toEqual({
      code: 'P0001',
      status: 400,
      message: 'm',
      detail: 'FACE_REQUIRED',
    });
  });
});

describe('personOffline', () => {
  const roster: RosterPerson[] = [
    {
      employee_id: 'e1',
      employee_number: '1001',
      full_name: 'Persona Uno',
      position: null,
      face_registered_at: '2026-12-01T00:00:00Z',
      marks: [{ type: 'entry', time: '09:00', work_site: 'Oficina' }],
    },
  ];
  it('suma las checadas pendientes de hoy y calcula lo que sigue', async () => {
    const q = [newItem(mark('x', '2026-12-19T20:00:00Z', { type: 'lunch_out' }))];
    const p = personOffline(roster, '1001', q, '2026-12-19')!;
    expect(p.marks.map(m => m.type)).toEqual(['entry', 'lunch_out']);
    expect(p.marks[1]).toMatchObject({ time: '14:00', work_site: 'sin subir' });
    expect(p.allowed).toEqual(['lunch_return', 'exit']);
    expect(p.has_face).toBe(true);
  });
  it('número fuera de la plantilla: null', () => {
    expect(personOffline(roster, '9999', [], '2026-12-19')).toBeNull();
  });
  it('tras la salida el día terminó', () => {
    const q = [newItem(mark('y', '2026-12-19T23:00:00Z', { type: 'exit' }))];
    expect(personOffline(roster, '1001', q, '2026-12-19')).toMatchObject({ day_over: true, allowed: [] });
  });
});
