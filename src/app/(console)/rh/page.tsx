'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, FileUp, Link2, Plus, Users } from 'lucide-react';

import {
  Badge,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  Input,
  ListCard,
  PageHeader,
  Sheet,
  Tabs,
  toast,
  type DataColumn,
} from '@/components/ds';
import { useAuth } from '@/lib/auth';
import { call, type BalanceRow, type MovementRow } from '@/lib/data/hr';
import { todayMx } from '@/lib/attendance';
import { exportReport } from '@/lib/xlsx';
import { ImportSheet } from './_components/import-sheet';
import { Policies } from './_components/policies';
import { RequestsTable } from './_components/requests';

type Tab = 'personas' | 'solicitudes' | 'movimientos' | 'politicas';
const MOVE_LABEL: Record<string, string> = { hire: 'Ingreso', termination: 'Baja', rehire: 'Reingreso' };

export default function RhPage() {
  const router = useRouter();
  const { canEdit } = useAuth();
  const editor = canEdit('rh');
  const [tab, setTab] = useState<Tab>('personas');
  const [terminated, setTerminated] = useState(false);
  const [rows, setRows] = useState<BalanceRow[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    setRows(null);
    void call('hr_balances', { p_include_terminated: terminated }).then(r => setRows(r.ok ? r.data : []));
  }, [terminated]);
  useEffect(load, [load]);

  const cols: DataColumn<BalanceRow>[] = [
    {
      key: 'name',
      header: 'Persona',
      sortValue: r => r.full_name,
      render: r => (
        <span>
          <span className="block font-semibold text-navy">{r.full_name}</span>
          <span className="text-[12px] text-muted">
            No. {r.employee_number}
            {r.position ? ` · ${r.position}` : ''}
          </span>
        </span>
      ),
    },
    { key: 'site', header: 'Lugar', sortValue: r => r.work_site, render: r => r.work_site ?? '—' },
    {
      key: 'hire',
      header: 'Ingreso',
      sortValue: r => r.hire_date,
      render: r => (r.hire_date ? <span className="font-mono text-[12.5px]">{r.hire_date}</span> : <Badge tone="warning">Sin fecha</Badge>),
    },
    { key: 'years', header: 'Antigüedad', align: 'right', sortValue: r => r.seniority_years, render: r => (r.hire_date ? `${r.seniority_years} a` : '—') },
    {
      key: 'available',
      header: 'Vacaciones disponibles',
      align: 'right',
      sortValue: r => r.available,
      render: r =>
        r.vacation_unlimited ? (
          <Badge tone="info">Sin límite</Badge>
        ) : (
          <span className={`font-mono tabular ${r.available < 0 ? 'text-error' : 'text-navy'}`}>{r.hire_date ? r.available : '—'}</span>
        ),
    },
    { key: 'taken', header: 'Usadas', align: 'right', hideOnMobile: true, sortValue: r => r.taken, render: r => r.taken },
    { key: 'scheduled', header: 'Programadas', align: 'right', hideOnMobile: true, sortValue: r => r.scheduled, render: r => r.scheduled },
    {
      key: 'link',
      header: 'Cuenta',
      hideOnMobile: true,
      render: r =>
        r.profile_id ? (
          <Badge tone="success">
            <Link2 size={12} aria-hidden /> Ligada
          </Badge>
        ) : (
          <span className="text-[12px] text-muted">Sin cuenta</span>
        ),
    },
    {
      key: 'state',
      header: 'Estado',
      hideOnMobile: true,
      render: r => <Badge tone={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Activa' : 'Baja'}</Badge>,
    },
  ];

  async function exportXlsx() {
    if (!rows?.length) return;
    await exportReport({
      filename: `saldos-de-vacaciones.xlsx`,
      sheet: 'Saldos',
      title: 'Saldos de vacaciones',
      details: `Personal interno · ${new Date().toLocaleDateString('es-MX', { timeZone: 'America/Mexico_City' })}`,
      columns: [
        { header: 'Número', width: 10, total: 'count' },
        { header: 'Persona', width: 30 },
        { header: 'Puesto', width: 20 },
        { header: 'Lugar', width: 18 },
        { header: 'Ingreso', width: 12 },
        { header: 'Antigüedad (años)', width: 12 },
        { header: 'Otorgadas', width: 11, total: 'sum' },
        { header: 'Ajustes', width: 10, total: 'sum' },
        { header: 'Usadas (incluye programadas)', width: 14, total: 'sum' },
        { header: 'Programadas', width: 12, total: 'sum' },
        { header: 'Vencidas', width: 10, total: 'sum' },
        { header: 'Disponibles', width: 12, total: 'sum' },
      ],
      rows: rows.map(r => [
        r.employee_number,
        r.full_name,
        r.position,
        r.work_site,
        r.hire_date,
        r.hire_date ? r.seniority_years : null,
        r.granted,
        r.adjustments,
        r.taken,
        r.scheduled,
        r.expired,
        r.vacation_unlimited ? null : r.available,
      ]),
    });
  }

  return (
    <div>
      <PageHeader
        title="Recursos humanos"
        description="Fichas del personal interno (staff y técnicos de Tumantenimiento), vacaciones, permisos, faltas, bajas y reingresos."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={Download} onClick={() => void exportXlsx()} disabled={!rows?.length}>
              Exportar Excel
            </Button>
            {editor && (
              <>
                <Button variant="secondary" icon={FileUp} onClick={() => setImporting(true)}>
                  Importar
                </Button>
                <Button icon={Plus} onClick={() => setCreating(true)}>
                  Nueva persona
                </Button>
              </>
            )}
          </div>
        }
      />
      <Tabs
        className="mb-4"
        aria-label="Secciones"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'personas', label: 'Personas', count: rows?.length },
          { value: 'solicitudes', label: 'Solicitudes' },
          { value: 'movimientos', label: 'Movimientos' },
          { value: 'politicas', label: 'Políticas' },
        ]}
      />
      {tab === 'personas' && (
        <>
          <div className="mb-3">
            <Checkbox checked={terminated} onChange={setTerminated} label="Incluir bajas" />
          </div>
          <ListCard>
            <DataTable
              rows={rows ?? []}
              loading={rows === null}
              columns={cols}
              rowKey={r => r.employee_id}
              rowHref={r => `/rh/${r.employee_id}`}
              pageSize={25}
              minWidth={980}
              empty={<EmptyState icon={Users} title="Sin personas" description="Da de alta al personal interno o impórtalo desde Excel." compact />}
            />
          </ListCard>
        </>
      )}
      {tab === 'solicitudes' && <RequestsTable people={rows ?? []} />}
      {tab === 'movimientos' && <Movements />}
      {tab === 'politicas' && <Policies />}
      <ImportSheet open={importing} onClose={() => setImporting(false)} onDone={load} />
      {creating && (
        <NewPersonSheet
          onClose={() => setCreating(false)}
          onDone={id => {
            setCreating(false);
            router.push(`/rh/${id}`);
          }}
        />
      )}
    </div>
  );
}

function Movements() {
  const [rows, setRows] = useState<MovementRow[] | null>(null);
  useEffect(() => void call('hr_movements', {}).then(r => setRows(r.ok ? r.data : [])), []);
  const cols: DataColumn<MovementRow>[] = [
    { key: 'date', header: 'Fecha', sortValue: r => r.movement_date, render: r => <span className="font-mono text-[12.5px]">{r.movement_date}</span> },
    { key: 'person', header: 'Persona', sortValue: r => r.full_name, render: r => `${r.full_name} · No. ${r.employee_number}` },
    { key: 'kind', header: 'Movimiento', render: r => MOVE_LABEL[r.kind] ?? r.kind },
    { key: 'reason', header: 'Motivo', render: r => r.reason ?? r.note ?? '' },
    { key: 'by', header: 'Registró', hideOnMobile: true, render: r => r.recorded_by ?? '' },
  ];
  return (
    <ListCard>
      <DataTable rows={rows ?? []} loading={rows === null} columns={cols} rowKey={r => r.id} rowHref={r => `/rh/${r.employee_id}`} initialSort={{ key: 'date', dir: 'desc' }} pageSize={25} />
    </ListCard>
  );
}

function NewPersonSheet({ onClose, onDone }: { onClose: () => void; onDone: (id: string) => void }) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  // Sin fecha de ingreso la persona no puede pedir vacaciones: viene la de hoy y se corrige aquí mismo.
  const [hire, setHire] = useState(() => todayMx());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save() {
    if (!hire) return setError('Elige la fecha de ingreso.');
    setBusy(true);
    const r = await call('hr_employee_save', {
      p_id: null as unknown as string,
      p: { full_name: name, ...(number ? { employee_number: number } : {}), hire_date: hire },
    });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(`Ficha creada: No. ${r.data.employee_number}`);
    onDone(r.data.id);
  }
  return (
    <Sheet
      open
      onClose={onClose}
      title="Nueva persona"
      kicker="Recursos humanos"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => void save()} loading={busy}>
            Crear ficha
          </Button>
        </div>
      }
    >
      <div className="grid gap-4">
        <Input label="Nombre completo" required value={name} onChange={e => setName(e.target.value)} />
        <Input label="Número de empleado" value={number} onChange={e => setNumber(e.target.value.toUpperCase())} hint="Vacío = el siguiente libre." maxLength={12} />
        <Input label="Fecha de ingreso" type="date" required max={todayMx()} value={hire} onChange={e => setHire(e.target.value)} />
        <p className="text-[12.5px] text-muted">Después, en la ficha, liga su cuenta (staff o técnico interno), lugar, puesto y días laborables.</p>
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Sheet>
  );
}
