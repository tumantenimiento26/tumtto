'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Check, Plus, Undo2, X } from 'lucide-react';

import {
  Badge,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  Field,
  Input,
  ListCard,
  Modal,
  Segmented,
  Select,
  Sheet,
  Textarea,
  toast,
  type DataColumn,
  type MenuItem,
  type Tone,
} from '@/components/ds';
import { useAuth } from '@/lib/auth';
import { call, fetchAbsenceTypes, type AbsenceType, type BalanceRow, type RequestRow } from '@/lib/data/hr';
import { canApproveOnSave, missingHireDate } from '@/lib/hrForms';

export const STATUS: Record<string, { label: string; tone: Tone }> = {
  requested: { label: 'Por aprobar', tone: 'warning' },
  approved: { label: 'Aprobada', tone: 'success' },
  rejected: { label: 'Rechazada', tone: 'danger' },
  cancelled: { label: 'Cancelada', tone: 'neutral' },
  voided: { label: 'Anulada', tone: 'neutral' },
};

type WorkingDays = { working_days: number; available: number | null; available_after: number | null; vacation_unlimited: boolean };
type Action = 'approve' | 'reject' | 'cancel' | 'revert' | 'void';
const ACTION_LABEL: Record<Action, string> = {
  approve: 'Aprobar',
  reject: 'Rechazar',
  cancel: 'Cancelar',
  revert: 'Revertir',
  void: 'Anular',
};

/** La ficha ligada a quien usa la consola (`null` = no tiene): lo propio se pide, no se aprueba. */
function useMyEmployee(): string | null {
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => void call('hr_my_employee').then(r => setMine(r.ok ? r.data : null)), []);
  return mine;
}

/** Lista de solicitudes (todas o de una persona) con sus acciones según el permiso que da el backend. */
export function RequestsTable({ employeeId, people, reloadKey }: { employeeId?: string; people?: BalanceRow[]; reloadKey?: number }) {
  const { canEdit } = useAuth();
  const mine = useMyEmployee();
  const [filter, setFilter] = useState<'pending' | 'all'>(employeeId ? 'all' : 'pending');
  const [rows, setRows] = useState<RequestRow[] | null>(null);
  const [acting, setActing] = useState<{ row: RequestRow; action: Action } | null>(null);
  const [creating, setCreating] = useState(false);

  const [tick, setTick] = useState(0);
  const load = useCallback(() => setTick(t => t + 1), []);
  // Una sola lectura por cambio, y una respuesta vieja (p. ej. «Por aprobar» tras pasar a «Todas»)
  // ya no pisa la lista.
  useEffect(() => {
    let live = true;
    setRows(null);
    void call('hr_requests_search', {
      p_statuses: filter === 'pending' ? ['requested'] : undefined,
      p_employee_id: employeeId,
    }).then(r => live && setRows(r.ok ? r.data : []));
    return () => {
      live = false;
    };
  }, [filter, employeeId, reloadKey, tick]);

  const cols: DataColumn<RequestRow>[] = [
    ...(employeeId
      ? []
      : [
          {
            key: 'person',
            header: 'Persona',
            sortValue: (r: RequestRow) => r.full_name,
            render: (r: RequestRow) => (
              <span>
                <span className="block font-semibold text-navy">{r.full_name}</span>
                <span className="text-[12px] text-muted">No. {r.employee_number}</span>
              </span>
            ),
          },
        ]),
    {
      key: 'type',
      header: 'Tipo',
      sortValue: r => r.type_name,
      render: r => (
        <span>
          {r.type_name}
          {r.origin === 'automatic' && <span className="block text-[12px] text-muted">Automática</span>}
          {r.advance && <span className="block text-[12px] text-warning-ink">Adelanto</span>}
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Fechas',
      sortValue: r => r.start_date,
      render: r => (
        <span className="font-mono text-[12.5px] tabular">
          {r.start_date}
          {r.end_date !== r.start_date ? ` → ${r.end_date}` : ''}
        </span>
      ),
    },
    { key: 'days', header: 'Días', align: 'right', sortValue: r => r.working_days, render: r => r.working_days },
    { key: 'status', header: 'Estado', render: r => <Badge tone={STATUS[r.status]?.tone ?? 'neutral'}>{STATUS[r.status]?.label ?? r.status}</Badge> },
    {
      key: 'note',
      header: 'Nota',
      hideOnMobile: true,
      render: r => <span className="text-[12.5px] text-muted">{r.reason ?? r.note ?? ''}</span>,
    },
  ];

  const menu = (r: RequestRow): MenuItem[] =>
    (
      [
        ['approve', r.can_approve, Check],
        ['reject', r.can_reject, X],
        ['cancel', r.can_cancel, X],
        ['revert', r.can_revert, Undo2],
        ['void', r.can_void, X],
      ] as const
    )
      .filter(([, ok]) => ok)
      .map(([action, , icon]) => ({ label: ACTION_LABEL[action], icon, onSelect: () => setActing({ row: r, action }) }));

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <Segmented
          aria-label="Filtro de solicitudes"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'pending', label: 'Por aprobar' },
            { value: 'all', label: 'Todas' },
          ]}
        />
        {(canEdit('rh') || (mine && employeeId === mine)) && (
          <Button icon={Plus} onClick={() => setCreating(true)}>
            Nueva solicitud
          </Button>
        )}
      </div>
      <ListCard>
        <DataTable
          rows={rows ?? []}
          loading={rows === null}
          columns={cols}
          rowKey={r => r.id}
          rowMenu={menu}
          pageSize={20}
          initialSort={{ key: 'dates', dir: 'desc' }}
          empty={<EmptyState icon={CalendarCheck} title="Sin solicitudes" description={filter === 'pending' ? 'No hay nada por aprobar.' : 'Todavía no hay solicitudes.'} compact />}
        />
      </ListCard>
      {acting && (
        <ResolveModal
          row={acting.row}
          action={acting.action}
          onClose={() => setActing(null)}
          onDone={() => {
            setActing(null);
            load();
          }}
        />
      )}
      {creating && (
        <NewRequestSheet
          employeeId={employeeId}
          people={people}
          mine={mine}
          onClose={() => setCreating(false)}
          onDone={() => {
            setCreating(false);
            setFilter('all');
            load();
          }}
        />
      )}
    </>
  );
}

function ResolveModal({ row, action, onClose, onDone }: { row: RequestRow; action: Action; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const [advance, setAdvance] = useState(row.advance);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsReason = action !== 'approve';
  async function go() {
    setBusy(true);
    const r = await call('hr_request_resolve', { p_id: row.id, p_action: action, p_reason: reason || undefined, p_advance: advance });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(`Solicitud: ${ACTION_LABEL[action].toLowerCase()} listo`);
    onDone();
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={`${ACTION_LABEL[action]} ${row.type_name.toLowerCase()}`}
      description={`${row.full_name} · ${row.start_date}${row.end_date !== row.start_date ? ` → ${row.end_date}` : ''} · ${row.working_days} días`}
      tone={action === 'approve' ? 'success' : 'warning'}
      dismissible={!busy}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Volver
          </Button>
          <Button variant={action === 'approve' ? 'approve' : 'destructive'} onClick={() => void go()} loading={busy}>
            {ACTION_LABEL[action]}
          </Button>
        </div>
      }
    >
      <div className="grid gap-3">
        {needsReason && (
          <Field label="Motivo" required={action !== 'cancel'}>
            <Textarea aria-label="Motivo" value={reason} onChange={e => setReason(e.target.value)} rows={3} />
          </Field>
        )}
        {action === 'approve' && row.type_code === 'vacation' && (
          <Checkbox checked={advance} onChange={setAdvance} label="Aprobar como adelanto si no le alcanzan los días" />
        )}
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Modal>
  );
}

function NewRequestSheet({
  employeeId,
  people,
  mine,
  onClose,
  onDone,
}: {
  employeeId?: string;
  people?: BalanceRow[];
  mine: string | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { canEdit, adminRole } = useAuth();
  const hr = canEdit('rh');
  const [types, setTypes] = useState<AbsenceType[]>([]);
  const [person, setPerson] = useState<string | null>(employeeId ?? null);
  const [type, setType] = useState<string | null>(null);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [note, setNote] = useState('');
  const [approve, setApprove] = useState(hr);
  const [advance, setAdvance] = useState(false);
  const [days, setDays] = useState<WorkingDays | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => void fetchAbsenceTypes().then(setTypes), []);
  useEffect(() => {
    if (!person || !start || !end || end < start) return setDays(null);
    void call<'hr_working_days', WorkingDays>('hr_working_days', {
      p_employee_id: person,
      p_from: start,
      p_to: end,
      p_absence_type_id: type ?? undefined,
    }).then(r => setDays(r.ok ? r.data : null));
  }, [person, start, end, type]);

  const typeCode = types.find(t => t.id === type)?.code;
  const isVacation = typeCode === 'vacation';
  // Una marca que ya no se ofrece (otra persona, otro tipo) tampoco cuenta.
  const mayApprove = canApproveOnSave({ hr, own: !!person && person === mine, superAdmin: adminRole === 'super_admin', typeCode });
  const approving = mayApprove && approve;

  async function save() {
    if (!person || !type || !start || !end) return setError('Completa persona, tipo y fechas.');
    setBusy(true);
    const r = await call('hr_request_create', {
      p_employee_id: person,
      p_absence_type_id: type,
      p_start_date: start,
      p_end_date: end,
      p_note: note || undefined,
      p_approve: approving,
      p_advance: approving && isVacation && advance,
    });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(approving ? 'Registrada y aprobada' : typeCode === 'absence' ? 'Falta registrada' : 'Solicitud enviada');
    onDone();
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Nueva solicitud"
      kicker="Vacaciones, permisos y faltas"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => void save()} loading={busy}>
            Guardar
          </Button>
        </div>
      }
    >
      <div className="grid gap-4">
        {!employeeId && (
          <Field label="Persona" required>
            <Select
              aria-label="Persona"
              value={person}
              onChange={setPerson}
              placeholder="Elige a la persona"
              options={(people ?? []).filter(p => p.is_active).map(p => ({ value: p.employee_id, label: p.full_name, hint: `No. ${p.employee_number}` }))}
            />
          </Field>
        )}
        <Field label="Tipo" required>
          <Select aria-label="Tipo" value={type} onChange={setType} placeholder="Elige el tipo" options={types.filter(t => hr || t.code !== 'absence').map(t => ({ value: t.id, label: t.name }))} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Del" type="date" value={start} onChange={e => setStart(e.target.value)} required />
          <Input label="Al" type="date" value={end} min={start} onChange={e => setEnd(e.target.value)} required />
        </div>
        {days && (
          <p className="text-[13px] text-body" data-testid="request-days">
            {days.working_days} {days.working_days === 1 ? 'día laborable' : 'días laborables'}
            {isVacation && days.available != null ? ` · disponibles ${days.available}, quedarían ${days.available_after}` : ''}
          </p>
        )}
        {missingHireDate(typeCode, days) && (
          <p role="alert" className="text-[13px] text-warning-ink">
            No tiene fecha de ingreso: sin ella no se calculan sus vacaciones ni se puede guardar.{' '}
            {hr ? 'Captúrala primero en su ficha.' : 'Pide a Recursos humanos que la registre.'}
          </p>
        )}
        <Field label="Nota">
          <Textarea aria-label="Nota" value={note} onChange={e => setNote(e.target.value)} rows={2} />
        </Field>
        {mayApprove && <Checkbox checked={approve} onChange={setApprove} label="Aprobar al guardar" />}
        {approving && isVacation && <Checkbox checked={advance} onChange={setAdvance} label="Permitir adelanto si no le alcanzan los días" />}
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Sheet>
  );
}
