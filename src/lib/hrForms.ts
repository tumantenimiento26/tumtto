// Reglas puras de los formularios de Recursos humanos (sin React ni Supabase). El backend vuelve a validar todo: aquí se
// decide qué se manda, qué se ofrece y qué se le dice a la persona antes de guardar.

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Solo lo que cambió quien edita: lo demás no viaja, para no pisar lo que otra persona guardó mientras tanto. */
export const changedFields = <T extends object>(base: T, form: T): Partial<T> =>
  Object.fromEntries(Object.entries(form).filter(([k, v]) => !same(v, base[k as keyof T]))) as Partial<T>;

/** Al releer la ficha: lo que no se ha tocado toma el valor nuevo; lo que se está editando se queda. */
export const rebaseForm = <T extends object>(base: T, form: T, fresh: T): T => ({ ...fresh, ...changedFields(base, form) });

const words = (s: string) => [
  ...new Set(
    s
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2),
  ),
];

/** Hasta tres cuentas cuyo nombre se parece al de la ficha: comparten dos palabras (o la única que tiene el nombre). */
export function similarNames<T extends { full_name: string | null }>(name: string, options: readonly T[]): T[] {
  const wanted = words(name);
  if (!wanted.length) return [];
  return options
    .filter(o => {
      const has = words(o.full_name ?? '');
      return wanted.filter(w => has.includes(w)).length >= Math.min(2, wanted.length);
    })
    .slice(0, 3);
}

/** «Aprobar al guardar» solo se ofrece (y solo cuenta) si la base lo va a aceptar: lo propio lo aprueba otra persona. */
export const canApproveOnSave = (p: { hr: boolean; own: boolean; superAdmin: boolean; typeCode: string | null | undefined }): boolean =>
  p.hr && p.typeCode !== 'absence' && (!p.own || p.superAdmin);

/** Vacaciones de quien no tiene fecha de ingreso (`hr_working_days` no puede dar su saldo): la base las rechaza. */
export const missingHireDate = (typeCode: string | null | undefined, days: { available: number | null; vacation_unlimited: boolean } | null): boolean =>
  typeCode === 'vacation' && !!days && days.available == null && !days.vacation_unlimited;

/** Días de vacaciones de un año de antigüedad: lo que está mal escrito, o `null`. */
export const vacationDaysProblem = (days: string): string | null =>
  /^\d{1,3}$/.test(days) && Number(days) <= 365 ? null : 'Escribe de 0 a 365 días.';

/** Un año nuevo de la tabla: qué falta, o `null` si se puede agregar. */
export const newYearProblem = (year: string, days: string): string | null =>
  !(Number(year) >= 1 && Number(year) <= 60) ? 'Escribe el año de antigüedad, de 1 a 60.' : vacationDaysProblem(days);

export type RuleForm = {
  name: string;
  kind: 'every_year' | 'every_n_years' | 'year_range';
  days: string;
  every: string;
  from: string;
  to: string;
  since: string;
};

/** Una regla de vacaciones: lo primero que falta para guardarla, o `null`. */
export function ruleProblem(f: RuleForm, today: string): string | null {
  const between = (s: string, min: number, max: number) => s !== '' && Number(s) >= min && Number(s) <= max;
  if (!f.name.trim()) return 'Escribe el nombre de la regla.';
  if (!between(f.days, 1, 60)) return 'Escribe cuántos días suma, de 1 a 60.';
  if (f.kind === 'every_n_years' && !between(f.every, 2, 50)) return 'Escribe cada cuántos años, de 2 a 50.';
  if (f.kind === 'year_range' && !between(f.from, 1, 60)) return 'Escribe desde qué año, de 1 a 60.';
  if (f.kind === 'year_range' && !between(f.to, Number(f.from), 60)) return `Escribe hasta qué año, de ${Number(f.from)} a 60.`;
  if (!f.since || f.since > today) return 'La vigencia no puede ser futura.';
  return null;
}
