'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link2, Link2Off, LogOut, RotateCcw } from 'lucide-react';

import {
  Badge,
  Button,
  Card,
  Checkbox,
  ErrorPage,
  Field,
  Input,
  Kicker,
  Modal,
  PageHeader,
  ScreenSkeleton,
  Select,
  Textarea,
  toast,
} from '@/components/ds';
import { useAuth } from '@/lib/auth';
import { todayMx } from '@/lib/attendance';
import {
  call,
  fetchCatalog,
  fetchSites,
  type Balance,
  type CatalogItem,
  type EmployeeFile,
  type LinkCandidate,
  type WorkSite,
} from '@/lib/data/hr';
import { changedFields, rebaseForm, similarNames } from '@/lib/hrForms';
import { AdjustmentsCard, DocumentsCard } from '../_components/record-extras';
import { RequestsTable } from '../_components/requests';

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MOVE_LABEL: Record<string, string> = { hire: 'Ingreso', termination: 'Baja', rehire: 'Reingreso' };
const KIND_LABEL: Record<string, string> = { staff: 'Staff', technician: 'Técnico interno' };

export default function FichaPage() {
  const { id } = useParams<{ id: string }>();
  const { canEdit } = useAuth();
  const editor = canEdit('rh');
  const [file, setFile] = useState<EmployeeFile | null | undefined>(undefined);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(() => {
    void call<'hr_employee_file', EmployeeFile>('hr_employee_file', { p_employee_id: id }).then(r => setFile(r.ok ? r.data : null));
    void call<'hr_balance', Balance>('hr_balance', { p_employee_id: id }).then(r => setBalance(r.ok ? r.data : null));
    setReloadKey(k => k + 1);
  }, [id]);
  useEffect(load, [load]);

  if (file === null) return <ErrorPage kind="404" primary={{ label: 'Volver a Recursos humanos', href: '/rh' }} />;
  if (!file) return <ScreenSkeleton kind="detail" />;
  const e = file.employee;

  return (
    <div className="grid gap-5">
      <PageHeader
        kicker={`No. ${e.employee_number}`}
        title={e.full_name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone={e.is_active ? 'success' : 'neutral'}>{e.is_active ? 'Activa' : 'Baja'}</Badge>
            {e.position && <span>{e.position}</span>}
            {e.work_site && <span>· {e.work_site}</span>}
          </span>
        }
        actions={editor ? <StatusAction file={file} onDone={load} /> : undefined}
      />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <DataCard file={file} editor={editor} onSaved={load} />
        <div className="grid content-start gap-5">
          <AccountCard file={file} editor={editor} onSaved={load} />
          <Card padded>
            <Kicker>Vacaciones</Kicker>
            {!balance ? (
              <p className="mt-2 text-[13px] text-muted">—</p>
            ) : balance.status === 'no_hire_date' ? (
              <p className="mt-2 text-[13px] text-warning-ink">Sin fecha de ingreso: captúrala para calcular sus días.</p>
            ) : balance.vacation_unlimited ? (
              <p className="mt-2 text-[13px]">Vacaciones sin límite.</p>
            ) : (
              <dl className="mt-3 grid grid-cols-3 gap-3 text-center" data-testid="balance">
                {(
                  [
                    ['Disponibles', balance.available],
                    ['Usadas', balance.taken],
                    ['De ellas programadas', balance.scheduled],
                    ['Otorgadas', balance.granted],
                    ['Ajustes', balance.adjustments],
                    ['Vencidas', balance.expired],
                  ] as const
                ).map(([l, v]) => (
                  <div key={l} className="rounded-xl bg-panel p-2">
                    <dt className="text-[11.5px] text-muted">{l}</dt>
                    <dd className={`font-mono text-[20px] tabular ${l === 'Disponibles' && v < 0 ? 'text-error' : 'text-navy'}`}>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {balance?.next_anniversary && (
              <p className="mt-3 text-[12.5px] text-muted">
                {balance.seniority_years} años de antigüedad. Próximo aniversario {balance.next_anniversary}: +{balance.next_anniversary_days} días.
              </p>
            )}
          </Card>
          <AdjustmentsCard file={file} editor={editor} onChanged={load} />
        </div>
      </div>
      <DocumentsCard file={file} editor={editor} onChanged={load} />
      <section>
        <h2 className="mb-3 font-display text-[16px] font-bold text-navy">Solicitudes</h2>
        <RequestsTable employeeId={e.id} reloadKey={reloadKey} />
      </section>
      <Card padded>
        <Kicker>Movimientos</Kicker>
        <ul className="mt-2 grid gap-1.5 text-[13px]">
          {file.movements.map(m => (
            <li key={m.id}>
              <span className="font-mono">{m.date}</span> · {MOVE_LABEL[m.kind] ?? m.kind}
              {m.reason ? ` · ${m.reason}` : ''}
              {m.note ? ` · ${m.note}` : ''}
            </li>
          ))}
          {file.movements.length === 0 && <li className="text-muted">Sin movimientos (falta la fecha de ingreso).</li>}
        </ul>
      </Card>
    </div>
  );
}

const formOf = (e: EmployeeFile['employee']) => ({
  full_name: e.full_name,
  employee_number: e.employee_number,
  position: e.position ?? '',
  work_site_id: e.work_site_id,
  department_id: e.department_id,
  hire_date: e.hire_date ?? '',
  workdays: e.workdays,
  vacation_unlimited: e.vacation_unlimited,
});

function DataCard({ file, editor, onSaved }: { file: EmployeeFile; editor: boolean; onSaved: () => void }) {
  const e = file.employee;
  const [sites, setSites] = useState<WorkSite[]>([]);
  const [deps, setDeps] = useState<CatalogItem[]>([]);
  // `base` = lo último leído de la base; `f` = lo que se ve. Solo viaja la diferencia.
  const [{ base, f }, setForm] = useState(() => ({ base: formOf(e), f: formOf(e) }));
  useEffect(() => setForm(s => ({ base: formOf(e), f: rebaseForm(s.base, s.f, formOf(e)) })), [e]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void fetchSites().then(s => setSites(s ?? []));
    void fetchCatalog('department').then(d => setDeps(d ?? []));
  }, []);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setForm(s => ({ ...s, f: { ...s.f, [k]: v } }));

  async function save() {
    setBusy(true);
    // Un texto vacío lo guarda la base como «sin dato» (puesto, fecha de ingreso).
    const r = await call('hr_employee_save', { p_id: e.id, p: changedFields(base, f) });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setError(null);
    setForm(s => ({ ...s, base: f }));
    toast.success('Ficha guardada');
    onSaved();
  }

  return (
    <Card padded className="grid content-start gap-4">
      <Kicker>Datos</Kicker>
      <fieldset disabled={!editor} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
          <Input label="Nombre completo" value={f.full_name} onChange={x => set('full_name', x.target.value)} />
          <Input label="Número" value={f.employee_number} maxLength={12} onChange={x => set('employee_number', x.target.value.toUpperCase())} />
        </div>
        <Input label="Puesto" value={f.position} onChange={x => set('position', x.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Lugar de trabajo">
            <Select
              aria-label="Lugar de trabajo"
              value={f.work_site_id}
              onChange={v => set('work_site_id', v)}
              placeholder="Sin lugar"
              disabled={!editor}
              options={sites.filter(s => s.is_active || s.id === f.work_site_id).map(s => ({ value: s.id, label: s.name }))}
            />
          </Field>
          <Field label="Departamento">
            <Select
              aria-label="Departamento"
              value={f.department_id}
              onChange={v => set('department_id', v)}
              placeholder="Sin departamento"
              disabled={!editor}
              options={deps.map(d => ({ value: d.id, label: d.name }))}
            />
          </Field>
        </div>
        <Input label="Fecha de ingreso" type="date" value={f.hire_date} max={todayMx()} onChange={x => set('hire_date', x.target.value)} />
        <Field label="Días laborables">
          <div className="flex flex-wrap gap-3">
            {DAYS.map((d, i) => (
              <Checkbox
                key={d}
                label={d}
                checked={f.workdays.includes(i + 1)}
                disabled={!editor}
                onChange={on => set('workdays', on ? [...f.workdays, i + 1].sort() : f.workdays.filter(x => x !== i + 1))}
              />
            ))}
          </div>
        </Field>
        <Checkbox checked={f.vacation_unlimited} disabled={!editor} onChange={v => set('vacation_unlimited', v)} label="Vacaciones sin límite" />
      </fieldset>
      {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      {editor && (
        <div className="flex justify-end">
          <Button onClick={() => void save()} loading={busy}>
            Guardar ficha
          </Button>
        </div>
      )}
    </Card>
  );
}

function AccountCard({ file, editor, onSaved }: { file: EmployeeFile; editor: boolean; onSaved: () => void }) {
  const e = file.employee;
  // La liga ficha↔cuenta no la mueve el propio usuario (la base lo rechaza): tu cuenta no se liga ni se desliga aquí.
  const me = useAuth().session?.user.id ?? null;
  const mine = !!e.profile_id && e.profile_id === me;
  const [candidates, setCandidates] = useState<LinkCandidate[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (editor && !e.profile_id) void call('hr_link_candidates').then(r => setCandidates(r.ok ? r.data.filter(c => !c.employee_id) : []));
  }, [editor, e.profile_id]);

  async function link(profileId: string, employeeId: string | null) {
    setBusy(true);
    const r = await call('hr_link_profile', { p_profile_id: profileId, p_employee_id: employeeId as string });
    setBusy(false);
    if (!r.ok) return toast.error(r.message);
    toast.success(employeeId ? 'Cuenta ligada a la ficha' : 'Cuenta desligada');
    setPick(null);
    onSaved();
  }
  const options = candidates.filter(c => c.profile_id !== me);
  const similar = pick ? [] : similarNames(e.full_name, options);

  return (
    <Card padded className="grid gap-3">
      <Kicker>Cuenta en la app</Kicker>
      {e.profile_id ? (
        <>
          <p className="flex items-center gap-2 text-[14px] text-navy" data-testid="linked-account">
            <Link2 size={16} aria-hidden /> Ligada a <strong>{e.profile_name}</strong>
          </p>
          <p className="text-[12.5px] text-muted">Con su cuenta ve su saldo, pide vacaciones y, si está encendido, checa desde su teléfono.</p>
          {editor && (
            <Button variant="secondary" size="sm" icon={Link2Off} loading={busy} disabled={mine} onClick={() => void link(e.profile_id!, null)}>
              Desligar
            </Button>
          )}
          {editor && mine && <p className="text-[12.5px] text-muted">Es tu propia cuenta: solo otra persona de Recursos humanos puede desligarla.</p>}
        </>
      ) : (
        <>
          <p className="text-[13px] text-muted">
            Sin cuenta. Solo se ligan cuentas de staff o de técnicos internos (nunca PROs independientes ni clientes). Tu propia cuenta no
            aparece: la liga otra persona de Recursos humanos.
          </p>
          {editor && (
            <div className="flex gap-2">
              <Select
                aria-label="Cuenta a ligar"
                value={pick}
                onChange={setPick}
                placeholder="Elige la cuenta"
                options={options.map(c => ({
                  value: c.profile_id,
                  label: c.full_name,
                  hint: [KIND_LABEL[c.kind] ?? c.kind, c.email].filter(Boolean).join(' · '),
                }))}
              />
              <Button icon={Link2} disabled={!pick} loading={busy} onClick={() => pick && void link(pick, e.id)}>
                Ligar
              </Button>
            </div>
          )}
          {similar.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted" data-testid="similar-accounts">
              {similar.length === 1 ? 'Parece ser esta cuenta:' : 'Parece ser una de estas:'}
              {similar.map(c => (
                <Button key={c.profile_id} size="sm" variant="ghost" onClick={() => setPick(c.profile_id)}>
                  {c.full_name}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function StatusAction({ file, onDone }: { file: EmployeeFile; onDone: () => void }) {
  const e = file.employee;
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayMx());
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  // `null` = no cargaron (se avisa y se reintenta); no es lo mismo que una lista vacía.
  const [reasons, setReasons] = useState<CatalogItem[] | null>([]);
  const loadReasons = useCallback(() => void fetchCatalog('termination_reason').then(setReasons), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (open && e.is_active) loadReasons();
  }, [open, e.is_active, loadReasons]);
  async function go() {
    setBusy(true);
    const r = e.is_active
      ? await call('hr_terminate', { p_employee_id: e.id, p_date: date, p_reason_id: reason as string, p_note: note || undefined })
      : await call('hr_rehire', { p_employee_id: e.id, p_date: date, p_note: note || undefined });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(e.is_active ? 'Baja registrada' : 'Reingreso registrado');
    setOpen(false);
    onDone();
  }
  return (
    <>
      <Button variant={e.is_active ? 'destructive' : 'secondary'} icon={e.is_active ? LogOut : RotateCcw} onClick={() => setOpen(true)}>
        {e.is_active ? 'Dar de baja' : 'Reingreso'}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={e.is_active ? `Dar de baja a ${e.full_name}` : `Reingreso de ${e.full_name}`}
        description={e.is_active ? 'Se cancelan sus solicitudes que empiecen después de la baja.' : 'Su antigüedad y vacaciones empiezan de nuevo desde esta fecha.'}
        tone={e.is_active ? 'danger' : 'info'}
        dismissible={!busy}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              Volver
            </Button>
            <Button variant={e.is_active ? 'destructive' : 'primary'} onClick={() => void go()} loading={busy}>
              {e.is_active ? 'Dar de baja' : 'Registrar reingreso'}
            </Button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Input label="Fecha" type="date" value={date} max={todayMx()} onChange={x => setDate(x.target.value)} />
          {e.is_active && (
            <Field label="Motivo" required error={reasons ? null : 'No pudimos cargar los motivos.'}>
              <Select aria-label="Motivo" value={reason} onChange={setReason} placeholder="Elige el motivo" options={(reasons ?? []).map(r => ({ value: r.id, label: r.name }))} />
            </Field>
          )}
          {!reasons && (
            <Button variant="secondary" size="sm" icon={RotateCcw} onClick={loadReasons}>
              Reintentar
            </Button>
          )}
          <Field label="Nota">
            <Textarea aria-label="Nota" value={note} onChange={x => setNote(x.target.value)} rows={2} />
          </Field>
          {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
        </div>
      </Modal>
    </>
  );
}
