import { describe, expect, it } from 'vitest';

import { IMPORT_SPECS, MAX_IMPORT_ROWS, cellText, errorsByRow, matchHeaders, normDate, parseSheet } from './hrImport';

const spec = IMPORT_SPECS.personas;

describe('cellText', () => {
  it('normaliza lo que entrega exceljs', () => {
    expect(cellText({ formula: 'A1&B1', result: 'Ana López' })).toBe('Ana López');
    expect(cellText({ richText: [{ text: 'Bo' }, { text: 'dega' }] })).toBe('Bodega');
    expect(cellText({ text: 'liga', hyperlink: 'https://x' })).toBe('liga');
    expect(cellText(new Date(Date.UTC(2024, 0, 15)))).toBe('2024-01-15');
    expect(cellText({ formula: 'TODAY()' })).toBe('');
    expect(cellText(null)).toBe('');
  });
});

describe('normDate', () => {
  it('dd/mm/aaaa nunca se lee como mm/dd', () => {
    expect(normDate('03/02/2024')).toBe('2024-02-03');
    expect(normDate('3-2-2024')).toBe('2024-02-03');
  });
  it('serial de Excel y fecha UTC de exceljs', () => {
    expect(normDate(45306)).toBe('2024-01-15');
    expect(normDate(new Date(Date.UTC(2024, 0, 15)))).toBe('2024-01-15');
  });
  it('lo que no entiende va tal cual (el servidor lo reporta)', () => {
    expect(normDate('ayer')).toBe('ayer');
  });
});

describe('matchHeaders', () => {
  it('empareja por título o sinónimo sin acentos, mayúsculas ni *', () => {
    const m = matchHeaders(['NÚMERO DE EMPLEADO', 'Nombre completo *', 'Área', 'Color favorito', 'Errores'], spec.fields);
    expect([...m.map.values()].map(f => f.key)).toEqual(['employee_number', 'full_name', 'department']);
    expect(m.unknown).toEqual(['Color favorito']);
    expect(m.missing).toEqual([]);
  });
  it('avisa la obligatoria que falta', () => {
    expect(matchHeaders(['Puesto'], spec.fields).missing).toEqual(['Nombre completo']);
  });
});

describe('parseSheet', () => {
  it('encuentra los encabezados bajo la banda y conserva el número de fila de Excel', () => {
    const sheet = [
      ['Tumantenimiento'],
      ['Personas'],
      [],
      ['Número de empleado *', 'Nombre completo *', 'Fecha de ingreso'],
      ['1004', 'Laura Méndez', '15/01/2024'],
      [null, null, null],
      [null, 'Pedro Ruiz', 45306],
      [null, null, null],
      [null, null, null],
    ];
    const p = parseSheet(sheet, spec);
    expect(p.headerRow).toBe(4);
    expect(p.rows).toEqual([
      { row: 5, employee_number: '1004', full_name: 'Laura Méndez', hire_date: '2024-01-15' },
      { row: 7, employee_number: '', full_name: 'Pedro Ruiz', hire_date: '2024-01-15' },
    ]);
    expect(p.empty).toBe(1);
  });
  it('sin encabezados reconocibles: todas las obligatorias faltan', () => {
    expect(parseSheet([['a', 'b']], spec)).toMatchObject({ headerRow: null, missing: ['Nombre completo'] });
  });
  it('marca más de 2,000 filas', () => {
    const sheet = [['Nombre completo'], ...Array.from({ length: MAX_IMPORT_ROWS + 1 }, (_, i) => [`P ${i}`])];
    expect(parseSheet(sheet, spec).tooMany).toBe(true);
  });
});

it('errorsByRow junta los mensajes de una misma fila', () => {
  const m = errorsByRow([
    { row: 3, error: 'A', message: 'uno' },
    { row: 3, error: 'B', message: 'dos' },
    { row: 9, error: 'C', message: 'tres' },
  ]);
  expect(m.get(3)).toBe('uno; dos');
  expect(m.get(9)).toBe('tres');
});
