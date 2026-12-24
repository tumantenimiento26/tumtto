'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Power, RotateCcw, Save } from 'lucide-react';

import { Badge, Button, Card, Checkbox, Field, Input, Kicker, Segmented, Select, toast } from '@/components/ds';
import { useAuth } from '@/lib/auth';
import { todayMx } from '@/lib/attendance';
import {
  call,
  fetchAbsenceTypesAll,
  fetchCatalogAll,
  fetchHolidays,
  fetchRules,
  fetchSettings,
  type AbsenceType,
  type CatalogItem,
  type CatalogKind,
  type Holiday,
  type HrSettings,
  type Res,
  type VacationDays,
  type VacationRule,
} from '@/lib/data/hr';

import { newYearProblem, ruleProblem, vacationDaysProblem } from '@/lib/hrForms';

/**
 * Políticas de RRHH (porte de Armaqop `TabPoliticas`): días de vacaciones por año de antigüedad (LFT 2023, editable con
 * vigencia), reglas que suman días encima, vencimiento, festivos de RRHH, tipos de ausencia y los catálogos de
 * departamentos, motivos de baja y tipos de documento. «Recursos humanos» editar escribe; ver, solo lee.
 * Nada se borra: se desactiva (y se puede reactivar), así la historia no cambia.
 */
type Sub = 'vacaciones' | 'festivos' | 'tipos' | 'catalogos';

async function run(p: Promise<Res<unknown>>, ok: string, then: () => void): Promise<boolean> {
  const r = await p;
  if (!r.ok) {
    toast.error('No se guardó', r.message);
    return false;
  }
  toast.success(ok);
  then();
  return true;
}

const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-MX', { dateStyle: 'medium', timeZone: 'UTC' });

export function Policies() {
  const { canEdit } = useAuth();
  const editor = canEdit('rh');
  const [sub, setSub] = useState<Sub>('vacaciones');
  return (
    <div className="grid gap-4">
      {!editor && <p className="text-[13px] text-muted">Solo lectura: las políticas las cambia quien edita Recursos humanos.</p>}
      <Segmented
        aria-label="Políticas"
        value={sub}
        onChange={setSub}
        options={[
          { value: 'vacaciones', label: 'Vacaciones' },
          { value: 'festivos', label: 'Festivos' },
          { value: 'tipos', label: 'Tipos de solicitud' },
          { value: 'catalogos', label: 'Catálogos' },
        ]}
      />
      {sub === 'vacaciones' && (
        <>
          <DaysTable editor={editor} />
          <Rules editor={editor} />
          <Expiry editor={editor} />
        </>
      )}
      {sub === 'festivos' && <Holidays editor={editor} />}
      {sub === 'tipos' && <AbsenceTypes editor={editor} />}
      {sub === 'catalogos' && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Catalog editor={editor} kind="department" title="Departamentos" />
          <Catalog editor={editor} kind="termination_reason" title="Motivos de baja" />
          <Catalog editor={editor} kind="document_type" title="Tipos de documento" />
        </div>
      )}
    </div>
  );
}

// ── Días por año de antigüedad ─────────────────────────────────────────────────
function DaysTable({ editor }: { editor: boolean }) {
  const [rows, setRows] = useState<VacationDays[] | null>(null);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [newYear, setNewYear] = useState('');
  const [newDays, setNewDays] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    void call('hr_vacation_days_current').then(r => {
      setRows(r.ok ? r.data : []);
      setDraft({});
    });
  }, []);
  useEffect(load, [load]);

  const changed = Object.entries(draft).filter(([y, v]) => {
    const row = rows?.find(r => r.seniority_year === Number(y));
    return row && v !== String(row.days);
  });
  const badYear = changed.find(([, v]) => vacationDaysProblem(v))?.[0];

  async function saveAll(extra?: [number, number]) {
    setBusy(true);
    const list: [number, number][] = [...changed.map(([y, v]) => [Number(y), Number(v)] as [number, number]), ...(extra ? [extra] : [])];
    for (const [y, d] of list) {
      const r = await call('hr_vacation_days_save', { p_seniority_year: y, p_days: d });
      if (!r.ok) {
        setBusy(false);
        return toast.error(`No se guardó el año ${y}`, r.message);
      }
    }
    setBusy(false);
    toast.success(list.length === 1 ? 'Año guardado' : `${list.length} años guardados`, 'Vale para los aniversarios de hoy en adelante.');
    setNewYear('');
    setNewDays('');
    load();
  }

  const newProblem = newYearProblem(newYear, newDays);

  return (
    <Card padded as="section" className="grid gap-3">
      <Kicker>Días de vacaciones por año de antigüedad</Kicker>
      <p className="text-[13px] text-muted">
        La Ley Federal del Trabajo (2023): 12 días el primer año y suben con la antigüedad. Un cambio vale para los aniversarios de hoy
        en adelante; los ya cumplidos no cambian. Un año que no aparece toma el anterior más cercano.
      </p>
      {rows === null ? (
        <p className="text-[13px] text-muted">Cargando…</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6" data-testid="days-table">
          {rows.map(r => (
            <label key={r.seniority_year} className="grid gap-1 rounded-xl bg-panel p-2 text-[12px] text-muted">
              Año {r.seniority_year}
              <input
                aria-label={`Días del año ${r.seniority_year}`}
                inputMode="numeric"
                disabled={!editor}
                aria-invalid={!!vacationDaysProblem(draft[r.seniority_year] ?? String(r.days)) || undefined}
                value={draft[r.seniority_year] ?? String(r.days)}
                onChange={e => setDraft(x => ({ ...x, [r.seniority_year]: e.target.value.replace(/\D/g, '').slice(0, 3) }))}
                className="w-full rounded-lg border border-line bg-card px-2 py-1 font-mono text-[15px] text-navy disabled:bg-transparent disabled:border-transparent aria-invalid:border-error"
              />
              {r.previous_days != null && (
                <span className="text-[11px]">
                  antes {r.previous_days} · desde {fmt(r.effective_from)}
                </span>
              )}
            </label>
          ))}
        </div>
      )}
      {editor && (
        <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
          <Button icon={Save} loading={busy} disabled={!changed.length || !!badYear} onClick={() => void saveAll()}>
            Guardar cambios{changed.length ? ` (${changed.length})` : ''}
          </Button>
          <span className="flex-1 self-center text-[13px] text-error" role="alert">
            {badYear ? `Año ${badYear}: escribe de 0 a 365 días.` : ''}
          </span>
          <Input label="Agregar año" inputMode="numeric" value={newYear} onChange={e => setNewYear(e.target.value.replace(/\D/g, '').slice(0, 2))} wrapperClassName="w-28" />
          <Input label="Días" inputMode="numeric" value={newDays} onChange={e => setNewDays(e.target.value.replace(/\D/g, '').slice(0, 3))} wrapperClassName="w-24" />
          <Button variant="secondary" icon={Plus} disabled={!!newProblem || busy || !!badYear} onClick={() => void saveAll([Number(newYear), Number(newDays)])}>
            Agregar año
          </Button>
          {(newYear || newDays) && newProblem && <p role="status" className="basis-full text-right text-[12.5px] text-muted">{newProblem}</p>}
        </div>
      )}
    </Card>
  );
}

// ── Reglas que suman días ──────────────────────────────────────────────────────
const RULE_KIND: { value: 'every_year' | 'every_n_years' | 'year_range'; label: string }[] = [
  { value: 'every_year', label: 'En cada aniversario' },
  { value: 'every_n_years', label: 'Cada N años' },
  { value: 'year_range', label: 'Del año X al año Y' },
];

export function describeRule(r: Pick<VacationRule, 'kind' | 'days' | 'every_years' | 'year_from' | 'year_to'>): string {
  const n = r.days ?? 0;
  const days = `${n} ${n === 1 ? 'día' : 'días'}`;
  switch (r.kind) {
    case 'lft_2023':
      return 'Los días de cada aniversario salen de la tabla de arriba. Se edita ahí.';
    case 'every_year':
      return `+${days} en cada aniversario.`;
    case 'every_n_years':
      return `+${days} cada ${r.every_years} años.`;
    case 'year_range':
      return `+${days} del año ${r.year_from} al ${r.year_to}.`;
    default:
      return '';
  }
}

function Rules({ editor }: { editor: boolean }) {
  const today = todayMx();
  const [rules, setRules] = useState<VacationRule[]>([]);
  const [f, setF] = useState({ name: '', kind: 'every_year' as (typeof RULE_KIND)[number]['value'], days: '', every: '', from: '', to: '', since: today });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => void fetchRules().then(setRules), []);
  useEffect(load, [load]);
  const n = (s: string) => (/^\d{1,2}$/.test(s) ? Number(s) : NaN);
  const problem = ruleProblem(f, today);

  async function add() {
    setBusy(true);
    const done = await run(
      call('hr_rule_save', {
        p_name: f.name.trim(),
        p_kind: f.kind,
        p_days: n(f.days),
        p_every_years: f.kind === 'every_n_years' ? n(f.every) : undefined,
        p_year_from: f.kind === 'year_range' ? n(f.from) : undefined,
        p_year_to: f.kind === 'year_range' ? n(f.to) : undefined,
        p_effective_from: f.since,
      }),
      'Regla agregada',
      load,
    );
    setBusy(false);
    if (done) setF(x => ({ ...x, name: '', days: '', every: '', from: '', to: '' }));
  }

  return (
    <Card padded as="section" className="grid gap-3">
      <Kicker>Reglas de vacaciones</Kicker>
      <p className="text-[13px] text-muted">
        La tabla de días siempre aplica. Las reglas que agregues suman días encima, solo desde su fecha de vigencia. Una regla no se
        edita: se desactiva y se agrega otra.
      </p>
      <ul className="grid gap-2" data-testid="rules">
        {rules.map(r => {
          const active = r.effective_from <= today && (!r.effective_to || r.effective_to > today);
          return (
            <li key={r.id} className="flex flex-wrap items-start gap-3 rounded-xl bg-panel px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy">
                  {r.name}{' '}
                  {r.is_system ? (
                    <Badge tone="info">Tabla</Badge>
                  ) : active ? (
                    <Badge tone="success">Vigente</Badge>
                  ) : (
                    <Badge tone="neutral">{r.effective_to ? 'Desactivada' : 'Aún no vigente'}</Badge>
                  )}
                </p>
                <p className="text-[12.5px] text-muted">{describeRule(r)}</p>
                {!r.is_system && (
                  <p className="text-[12px] text-muted">
                    Desde {fmt(r.effective_from)}
                    {r.effective_to ? ` hasta ${fmt(r.effective_to)}` : ''}
                  </p>
                )}
              </div>
              {editor && !r.is_system && (!r.effective_to || r.effective_to > today) && (
                <Button variant="ghost" size="sm" icon={Power} onClick={() => void run(call('hr_rule_deactivate', { p_id: r.id }), 'Regla desactivada', load)}>
                  Desactivar
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {editor && (
        <div className="grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <Input label="Nombre de la regla" value={f.name} maxLength={80} onChange={e => setF(x => ({ ...x, name: e.target.value }))} placeholder="Ej. Prima de antigüedad" />
          <Field label="Cuándo suma">
            <Select aria-label="Cuándo suma" value={f.kind} onChange={v => setF(x => ({ ...x, kind: v as typeof x.kind }))} options={RULE_KIND} />
          </Field>
          <Input label="Días que suma" inputMode="numeric" value={f.days} onChange={e => setF(x => ({ ...x, days: e.target.value.replace(/\D/g, '').slice(0, 2) }))} hint="1 a 60" />
          {f.kind === 'every_n_years' && (
            <Input label="Cada cuántos años" inputMode="numeric" value={f.every} onChange={e => setF(x => ({ ...x, every: e.target.value.replace(/\D/g, '').slice(0, 2) }))} hint="2 a 50" />
          )}
          {f.kind === 'year_range' && (
            <div className="grid grid-cols-2 gap-3">
              <Input label="Del año" required inputMode="numeric" value={f.from} onChange={e => setF(x => ({ ...x, from: e.target.value.replace(/\D/g, '').slice(0, 2) }))} />
              <Input label="Al año" required inputMode="numeric" value={f.to} onChange={e => setF(x => ({ ...x, to: e.target.value.replace(/\D/g, '').slice(0, 2) }))} />
            </div>
          )}
          <Input
            label="Vigente desde"
            type="date"
            max={today}
            value={f.since}
            onChange={e => setF(x => ({ ...x, since: e.target.value }))}
            hint="Los aniversarios anteriores no la reciben."
          />
          <div className="flex flex-wrap items-center gap-3 self-end">
            <Button icon={Plus} loading={busy} disabled={!!problem} onClick={() => void add()}>
              Agregar regla
            </Button>
            {problem && <p role="status" className="text-[12.5px] text-muted">{problem}</p>}
          </div>
        </div>
      )}
    </Card>
  );
}

// ── Vencimiento ────────────────────────────────────────────────────────────────
function Expiry({ editor }: { editor: boolean }) {
  const [s, setS] = useState<HrSettings | null>(null);
  const [on, setOn] = useState(false);
  const [months, setMonths] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void fetchSettings().then(x => {
      setS(x);
      setOn(x?.vacation_expiry_months != null);
      setMonths(x?.vacation_expiry_months != null ? String(x.vacation_expiry_months) : '');
    });
  }, []);
  if (!s) return null;
  const m = Number(months);
  const bad = on && !(/^\d{1,3}$/.test(months) && m >= 1 && m <= 120);
  async function save() {
    setBusy(true);
    const r = await call('hr_settings_save', {
      // Solo cambia el vencimiento; lo demás va con su valor actual (y el servidor lo ignora si no administras el checador).
      p_checador_radius_m: s!.checador_radius_m,
      p_face_match_threshold: s!.face_match_threshold,
      p_face_identify_threshold: s!.face_identify_threshold,
      p_face_identify_margin: s!.face_identify_margin,
      p_consent_terms_version: s!.consent_terms_version,
      p_self_check_enabled: s!.self_check_enabled,
      p_vacation_expiry_months: (on ? m : null) as number,
    });
    setBusy(false);
    if (!r.ok) return toast.error('No se guardó', r.message);
    setS(r.data);
    toast.success('Vencimiento guardado', on ? `Vencen a los ${m} meses.` : 'Sin vencimiento.');
  }
  return (
    <Card padded as="section" className="grid gap-3">
      <Kicker>Vencimiento de las vacaciones</Kicker>
      <p className="text-[13px] text-muted">
        Si vencen, los días de cada aniversario se pierden a los N meses (el más viejo se gasta primero). Por omisión no vencen.
      </p>
      {editor ? (
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            aria-label="Vencimiento"
            size="sm"
            value={on ? 'si' : 'no'}
            onChange={v => setOn(v === 'si')}
            options={[
              { value: 'no', label: 'Sin vencimiento' },
              { value: 'si', label: 'Vencen' },
            ]}
          />
          {on && (
            <span className="flex items-center gap-2 text-[13px]">
              a los
              <Input aria-label="Meses" inputMode="numeric" value={months} onChange={e => setMonths(e.target.value.replace(/\D/g, '').slice(0, 3))} wrapperClassName="w-20" error={bad} />
              meses (1 a 120)
            </span>
          )}
        </div>
      ) : (
        <p className="text-[14px] text-navy">{s.vacation_expiry_months == null ? 'Sin vencimiento.' : `Vencen a los ${s.vacation_expiry_months} meses.`}</p>
      )}
      {editor && (
        <div>
          <Button variant="secondary" icon={Save} loading={busy} disabled={bad} onClick={() => void save()}>
            Guardar vencimiento
          </Button>
        </div>
      )}
    </Card>
  );
}

// ── Festivos de RRHH ───────────────────────────────────────────────────────────
function Holidays({ editor }: { editor: boolean }) {
  const thisYear = Number(todayMx().slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const [rows, setRows] = useState<Holiday[] | null>(null);
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const load = useCallback(() => void fetchHolidays(year).then(setRows), [year]);
  useEffect(load, [load]);

  async function save() {
    const ok = await run(call('hr_holiday_save', { p_date: date, p_name: name.trim(), p_is_active: true }), editing ? 'Festivo guardado' : 'Festivo agregado', load);
    if (ok) {
      setDate('');
      setName('');
      setEditing(false);
    }
  }

  return (
    <Card padded as="section" className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Kicker>Festivos de RRHH</Kicker>
        <Segmented
          size="sm"
          aria-label="Año"
          value={String(year)}
          onChange={v => setYear(Number(v))}
          options={[thisYear - 1, thisYear, thisYear + 1].map(y => ({ value: String(y), label: String(y) }))}
        />
      </div>
      <p className="text-[13px] text-muted">
        Días que no cuentan como laborables para las vacaciones ni para las faltas automáticas. Son los de descanso obligatorio de la
        ley; agrega los días que da la empresa. Distintos de los festivos de tarifas de servicios.
      </p>
      <ul className="grid gap-1.5" data-testid="holidays">
        {(rows ?? []).map(h => (
          <li key={h.holiday_date} className="flex flex-wrap items-center gap-3 rounded-xl bg-panel px-3 py-2 text-[13.5px]">
            <span className="w-32 font-mono">{fmt(h.holiday_date)}</span>
            <span className={`flex-1 ${h.is_active ? 'text-navy' : 'text-muted line-through'}`}>{h.name}</span>
            {!h.is_active && <Badge tone="neutral">Desactivado</Badge>}
            {editor && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  onClick={() => {
                    setDate(h.holiday_date);
                    setName(h.name);
                    setEditing(true);
                  }}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={h.is_active ? Power : RotateCcw}
                  onClick={() =>
                    void run(
                      call('hr_holiday_save', { p_date: h.holiday_date, p_name: h.name, p_is_active: !h.is_active }),
                      h.is_active ? 'Festivo desactivado' : 'Festivo reactivado',
                      load,
                    )
                  }
                >
                  {h.is_active ? 'Desactivar' : 'Reactivar'}
                </Button>
              </>
            )}
          </li>
        ))}
        {rows?.length === 0 && <li className="text-[13px] text-muted">Sin festivos en {year}.</li>}
      </ul>
      {editor && (
        <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
          <Input label="Fecha" type="date" value={date} disabled={editing} onChange={e => setDate(e.target.value)} wrapperClassName="w-44" />
          <Input label="Nombre" value={name} maxLength={80} onChange={e => setName(e.target.value)} wrapperClassName="min-w-[220px] flex-1" placeholder="Ej. Aniversario de la empresa" />
          <Button icon={editing ? Save : Plus} disabled={!date || !name.trim()} onClick={() => void save()}>
            {editing ? 'Guardar cambios' : 'Agregar festivo'}
          </Button>
          {editing && (
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(false);
                setDate('');
                setName('');
              }}
            >
              Cancelar
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

// ── Tipos de solicitud (ausencia) ──────────────────────────────────────────────
function AbsenceTypes({ editor }: { editor: boolean }) {
  const [rows, setRows] = useState<AbsenceType[]>([]);
  const [editing, setEditing] = useState<AbsenceType | null>(null);
  const [name, setName] = useState('');
  const [paid, setPaid] = useState(false);
  const load = useCallback(() => void fetchAbsenceTypesAll().then(setRows), []);
  useEffect(load, [load]);

  async function save() {
    const ok = await run(
      call('hr_absence_type_save', { p_name: name.trim(), p_paid: paid, p_is_active: editing?.is_active ?? true, p_id: editing?.id }),
      editing ? 'Tipo guardado' : 'Tipo agregado',
      load,
    );
    if (ok) {
      setEditing(null);
      setName('');
      setPaid(false);
    }
  }

  return (
    <Card padded as="section" className="grid gap-3">
      <Kicker>Tipos de solicitud</Kicker>
      <p className="text-[13px] text-muted">
        Lo que la persona pide o RRHH registra. Los del sistema (vacaciones, falta, permisos, incapacidad) no se cambian; los tuyos se
        editan o se desactivan.
      </p>
      <ul className="grid gap-1.5" data-testid="absence-types">
        {rows.map(t => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-panel px-3 py-2 text-[13.5px]">
            <span className={`flex-1 font-semibold ${t.is_active ? 'text-navy' : 'text-muted line-through'}`}>{t.name}</span>
            <Badge tone={t.paid ? 'success' : 'neutral'}>{t.paid ? 'Con goce' : 'Sin goce'}</Badge>
            {t.is_system && <Badge tone="info">Sistema</Badge>}
            {editor && !t.is_system && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  onClick={() => {
                    setEditing(t);
                    setName(t.name);
                    setPaid(t.paid);
                  }}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={t.is_active ? Power : RotateCcw}
                  onClick={() =>
                    void run(
                      call('hr_absence_type_save', { p_name: t.name, p_paid: t.paid, p_is_active: !t.is_active, p_id: t.id }),
                      t.is_active ? 'Tipo desactivado' : 'Tipo reactivado',
                      load,
                    )
                  }
                >
                  {t.is_active ? 'Desactivar' : 'Reactivar'}
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      {editor && (
        <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
          <Input label={editing ? 'Nombre' : 'Nuevo tipo'} value={name} maxLength={60} onChange={e => setName(e.target.value)} wrapperClassName="min-w-[220px] flex-1" placeholder="Ej. Permiso por paternidad" />
          <Checkbox checked={paid} onChange={setPaid} label="Con goce de sueldo" />
          <Button icon={editing ? Save : Plus} disabled={!name.trim()} onClick={() => void save()}>
            {editing ? 'Guardar cambios' : 'Agregar tipo'}
          </Button>
          {editing && (
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(null);
                setName('');
                setPaid(false);
              }}
            >
              Cancelar
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

// ── Catálogos ──────────────────────────────────────────────────────────────────
function Catalog({ editor, kind, title }: { editor: boolean; kind: CatalogKind; title: string }) {
  const [rows, setRows] = useState<CatalogItem[]>([]);
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [name, setName] = useState('');
  const load = useCallback(() => void fetchCatalogAll(kind).then(setRows), [kind]);
  useEffect(load, [load]);

  async function save() {
    const ok = await run(
      call('hr_catalog_save', { p_id: (editing?.id ?? null) as string, p_kind: kind, p_name: name.trim(), p_is_active: editing?.is_active ?? true }),
      editing ? 'Nombre guardado' : 'Agregado',
      load,
    );
    if (ok) {
      setEditing(null);
      setName('');
    }
  }

  return (
    <Card padded as="section" className="grid content-start gap-3">
      <Kicker>{title}</Kicker>
      <ul className="grid gap-1" data-testid={`catalog-${kind}`}>
        {rows.map(i => (
          <li key={i.id} className="flex items-center gap-1 text-[13.5px]">
            <span className={`flex-1 ${i.is_active ? 'text-navy' : 'text-muted line-through'}`}>{i.name}</span>
            {editor && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  aria-label={`Renombrar ${i.name}`}
                  onClick={() => {
                    setEditing(i);
                    setName(i.name);
                  }}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={i.is_active ? Power : RotateCcw}
                  aria-label={`${i.is_active ? 'Desactivar' : 'Reactivar'} ${i.name}`}
                  onClick={() =>
                    void run(
                      call('hr_catalog_save', { p_id: i.id, p_kind: kind, p_name: i.name, p_is_active: !i.is_active }),
                      i.is_active ? 'Desactivado' : 'Reactivado',
                      load,
                    )
                  }
                />
              </>
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="text-[13px] text-muted">Vacío.</li>}
      </ul>
      {editor && (
        <div className="grid gap-2 border-t border-line pt-3">
          <Input
            label={editing ? `Nuevo nombre de «${editing.name}»` : 'Agregar'}
            value={name}
            maxLength={80}
            onChange={e => setName(e.target.value)}
            hint={editing ? undefined : 'Si el nombre ya existía desactivado, se reactiva.'}
          />
          <div className="flex gap-2">
            <Button size="sm" icon={editing ? Save : Plus} disabled={!name.trim()} onClick={() => void save()}>
              {editing ? 'Guardar' : 'Agregar'}
            </Button>
            {editing && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(null);
                  setName('');
                }}
              >
                Cancelar
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
