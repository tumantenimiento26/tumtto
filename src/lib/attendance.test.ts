import { describe, expect, it } from 'vitest';

import { addDays, attemptFor, distanceText, kioskGate, parseLatLng, todayMx } from './attendance';

const pinned = { has_pin: true, radius_m: 150 } as const;
const reading = { lat: 20.6736, lng: -103.3691, accuracy: 10 };

describe('kioskGate', () => {
  it('sin lugar elegido no deja checar', () => {
    expect(kioskGate(null, reading, false)).toMatchObject({ ok: false, reason: 'no-site' });
  });
  it('lugar con pin y sin lectura: deshabilitado (buscando o sin permiso)', () => {
    const site = { ...pinned, inside: null, distance_m: null };
    expect(kioskGate(site, null, true)).toMatchObject({ ok: false, reason: 'locating' });
    expect(kioskGate(site, null, false)).toMatchObject({ ok: false, reason: 'no-reading' });
  });
  it('lugar con pin y fuera del radio: deshabilitado con la distancia', () => {
    const g = kioskGate({ ...pinned, inside: false, distance_m: 1200 }, reading, false);
    expect(g).toMatchObject({ ok: false, reason: 'outside' });
    expect(!g.ok && g.message).toContain('1.2 km');
    expect(!g.ok && g.message).toContain('150 m');
  });
  it('lugar con pin y dentro: se puede', () => {
    expect(kioskGate({ ...pinned, inside: true, distance_m: 15 }, reading, false)).toMatchObject({ ok: true });
  });
  it('inside desconocido (null) con lectura cuenta como fuera', () => {
    expect(kioskGate({ ...pinned, inside: null, distance_m: null }, reading, false).ok).toBe(false);
  });
  it('lugar sin pin: se checa aunque no haya lectura', () => {
    expect(kioskGate({ has_pin: false, inside: null, distance_m: null, radius_m: null }, null, false)).toMatchObject({ ok: true });
  });
});

describe('attemptFor', () => {
  it('repetir lo mismo lleva el mismo identificador; otro tipo, persona u hora lleva otro', () => {
    const a = attemptFor(null, 'sitio', 'ana', 'entry', '09:00');
    expect(attemptFor(a, 'sitio', 'ana', 'entry', '09:00').id).toBe(a.id);
    for (const other of [['sitio', 'ana', 'exit', '09:00'], ['sitio', 'luis', 'entry', '09:00'], ['sitio', 'ana', 'entry', '09:05']])
      expect(attemptFor(a, ...other).id).not.toBe(a.id);
    expect(attemptFor(null, 'sitio', 'ana', 'entry', '09:00').id).not.toBe(a.id);
  });
});

describe('helpers', () => {
  it('distanceText', () => {
    expect(distanceText(849.6)).toBe('850 m');
    expect(distanceText(1234)).toBe('1.2 km');
    expect(distanceText(null)).toBe('—');
  });
  it('parseLatLng acepta lo que copia Google Maps y rechaza lo demás', () => {
    expect(parseLatLng('20.6736, -103.3691')).toEqual({ lat: 20.6736, lng: -103.3691 });
    expect(parseLatLng('20.6736 -103.3691')).toEqual({ lat: 20.6736, lng: -103.3691 });
    expect(parseLatLng('95, 10')).toBeNull();
    expect(parseLatLng('Guadalajara')).toBeNull();
  });
  it('todayMx usa la zona de México (a las 02:00 UTC aún es el día anterior)', () => {
    expect(todayMx(new Date('2026-12-16T02:00:00Z'))).toBe('2026-12-15');
  });
  it('addDays cruza meses', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
