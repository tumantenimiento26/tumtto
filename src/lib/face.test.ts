import { describe, expect, it } from 'vitest';

import { DESCRIPTOR_LENGTH, averageDescriptors, evaluateFaces, howToEnable, signatureValid } from './face';

const good = {
  score: 0.95,
  size: [220, 260] as [number, number],
  real: 0.9,
  live: 0.9,
  embedding: Array.from({ length: DESCRIPTOR_LENGTH }, (_, i) => i / DESCRIPTOR_LENGTH),
  rotation: { angle: { roll: 0, yaw: 0.1, pitch: 0.05 }, matrix: [], gaze: { bearing: 0, strength: 0 } },
};

describe('evaluateFaces', () => {
  it('una cara buena da su descriptor de 1024', () => {
    const r = evaluateFaces([good as never]);
    expect(r.state).toBe('ok');
    expect(r.state === 'ok' && r.descriptor.length).toBe(1024);
  });
  it('guía cada falla', () => {
    expect(evaluateFaces([]).state).toBe('no-face');
    expect(evaluateFaces([good, good] as never).state).toBe('many');
    expect(evaluateFaces([{ ...good, size: [90, 120] }] as never).state).toBe('far');
    expect(evaluateFaces([{ ...good, rotation: { ...good.rotation, angle: { roll: 0, yaw: 0.7, pitch: 0 } } }] as never).state).toBe('turned');
    expect(evaluateFaces([{ ...good, real: 0.2 }] as never).state).toBe('fake');
    expect(evaluateFaces([{ ...good, embedding: [1, 2, 3] }] as never).state).toBe('no-face');
  });
});

describe('averageDescriptors', () => {
  it('promedia elemento a elemento', () => {
    expect(averageDescriptors([[1, 2], [3, 4], [5, 9]])).toEqual([3, 5]);
  });
});

describe('signatureValid', () => {
  it('acepta un PNG en data URL dentro del tope y rechaza lo demás', () => {
    const png = 'data:image/png;base64,' + 'A'.repeat(400);
    expect(signatureValid(png)).toBe(true);
    expect(signatureValid('')).toBe(false);
    expect(signatureValid('data:image/jpeg;base64,' + 'A'.repeat(400))).toBe(false);
    expect(signatureValid('data:image/png;base64,' + 'A'.repeat(70000))).toBe(false);
  });
});

describe('howToEnable', () => {
  it('distingue iPad (se presenta como Mac con toques) de Android y escritorio', () => {
    expect(howToEnable('Cámara', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', 5)).toMatch(/iPhone o iPad/);
    expect(howToEnable('Cámara', 'Mozilla/5.0 (Linux; Android 14)', 5)).toMatch(/Android/);
    expect(howToEnable('Cámara', 'Mozilla/5.0 (Windows NT 10.0)', 0)).toMatch(/Configuración del sitio/);
  });
});
