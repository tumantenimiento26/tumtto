import { describe, expect, it } from 'vitest';

import {
  canApproveOnSave,
  changedFields,
  missingHireDate,
  newYearProblem,
  rebaseForm,
  ruleProblem,
  similarNames,
  vacationDaysProblem,
  type RuleForm,
} from './hrForms';

describe('guardar la ficha', () => {
  const opened = { full_name: 'Ana Ruiz', position: 'Auxiliar', workdays: [1, 2, 3, 4, 5], hire_date: '' };

  it('manda solo lo que cambió: los días laborables que nadie tocó no viajan', () => {
    expect(changedFields(opened, { ...opened, position: 'Supervisora' })).toEqual({ position: 'Supervisora' });
    expect(changedFields(opened, { ...opened, workdays: [1, 2, 3, 4, 5] })).toEqual({});
    expect(changedFields(opened, { ...opened, workdays: [1, 2, 3, 4, 5, 6], hire_date: '2026-01-05' })).toEqual({
      workdays: [1, 2, 3, 4, 5, 6],
      hire_date: '2026-01-05',
    });
  });

  it('al releer, lo no tocado toma lo nuevo y lo que se edita se queda', () => {
    const editing = { ...opened, full_name: 'Ana Ruiz Gómez' };
    const fresh = { ...opened, workdays: [1, 2, 3], position: 'Encargada' };
    const form = rebaseForm(opened, editing, fresh);
    expect(form).toEqual({ ...fresh, full_name: 'Ana Ruiz Gómez' });
    expect(changedFields(fresh, form)).toEqual({ full_name: 'Ana Ruiz Gómez' });
  });
});

describe('similarNames', () => {
  const accounts = ['María José Peña López', 'Jose Pena', 'Marta Peña', 'Luis Ortega', null].map(full_name => ({ full_name }));
  it('sugiere por dos palabras, sin acentos ni mayúsculas', () => {
    expect(similarNames('JOSE PEÑA', accounts).map(a => a.full_name)).toEqual(['María José Peña López', 'Jose Pena']);
  });
  it('con un nombre de una sola palabra basta esa; sin parecido no sugiere nada', () => {
    expect(similarNames('Ortega', accounts).map(a => a.full_name)).toEqual(['Luis Ortega']);
    expect(similarNames('Raúl Díaz', accounts)).toEqual([]);
    expect(similarNames('', accounts)).toEqual([]);
  });
});

describe('nueva solicitud', () => {
  const rh = { hr: true, own: false, superAdmin: false, typeCode: 'vacation' };
  it('«Aprobar al guardar» no cuenta donde la base la rechaza', () => {
    expect(canApproveOnSave(rh)).toBe(true);
    expect(canApproveOnSave({ ...rh, own: true })).toBe(false);
    expect(canApproveOnSave({ ...rh, own: true, superAdmin: true })).toBe(true);
    expect(canApproveOnSave({ ...rh, hr: false })).toBe(false);
    expect(canApproveOnSave({ ...rh, typeCode: 'absence' })).toBe(false);
  });
  it('avisa que falta la fecha de ingreso solo en vacaciones', () => {
    expect(missingHireDate('vacation', { available: null, vacation_unlimited: false })).toBe(true);
    expect(missingHireDate('vacation', { available: null, vacation_unlimited: true })).toBe(false);
    expect(missingHireDate('vacation', { available: 0, vacation_unlimited: false })).toBe(false);
    expect(missingHireDate('paid_leave', { available: null, vacation_unlimited: false })).toBe(false);
    expect(missingHireDate('vacation', null)).toBe(false);
  });
});

describe('políticas', () => {
  it('un año acepta de 0 a 365 días', () => {
    expect(['0', '12', '365'].map(vacationDaysProblem)).toEqual([null, null, null]);
    expect(['', '366', '999'].map(vacationDaysProblem)).toEqual(Array(3).fill('Escribe de 0 a 365 días.'));
  });
  it('agregar un año dice qué falta', () => {
    expect(newYearProblem('36', '30')).toBeNull();
    expect(newYearProblem('', '30')).toMatch(/año/);
    expect(newYearProblem('61', '30')).toMatch(/1 a 60/);
    expect(newYearProblem('36', '')).toMatch(/0 a 365/);
  });
  it('una regla «del año X al año Y» exige los dos y lo dice', () => {
    const f: RuleForm = { name: 'Prima', kind: 'year_range', days: '2', every: '', from: '5', to: '10', since: '2026-12-01' };
    const today = '2026-12-23';
    expect(ruleProblem(f, today)).toBeNull();
    expect(ruleProblem({ ...f, to: '' }, today)).toBe('Escribe hasta qué año, de 5 a 60.');
    expect(ruleProblem({ ...f, to: '4' }, today)).toMatch(/hasta qué año/);
    expect(ruleProblem({ ...f, from: '' }, today)).toMatch(/desde qué año/);
    expect(ruleProblem({ ...f, kind: 'every_n_years', every: '1' }, today)).toMatch(/2 a 50/);
    expect(ruleProblem({ ...f, kind: 'every_year', to: '' }, today)).toBeNull();
    expect(ruleProblem({ ...f, days: '0' }, today)).toMatch(/1 a 60/);
    expect(ruleProblem({ ...f, name: ' ' }, today)).toMatch(/nombre/);
    expect(ruleProblem({ ...f, since: '2026-12-24' }, today)).toMatch(/futura/);
  });
});
