'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Download, ExternalLink, MonitorSmartphone, PenLine } from 'lucide-react';

import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Field,
  Input,
  ListCard,
  PageHeader,
  Select,
  Sheet,
  Tabs,
  Textarea,
  toast,
  type DataColumn,
} from '@/components/ds';
import { useAuth } from '@/lib/auth';
import {
  LOCATION_LABEL,
  MARK_LABEL,
  MARK_TYPES,
  ORIGIN_LABEL,
  addDays,
  attemptFor,
  distanceText,
  mapsUrl,
  todayMx,
  type Attempt,
  type MarkType,
} from '@/lib/attendance';
import { call, fetchMarks, fetchSites, type MarkRow, type WorkSite } from '@/lib/data/hr';
import { exportReport } from '@/lib/xlsx';
import { KiosksTab, SettingsTab, SitesTab } from './_components/admin-tabs';
import { FacesTab } from './_components/faces-tab';

type Tab = 'checadas' | 'lugares' | 'kioscos' | 'rostros' | 'ajustes';

export default function EntradasPage() {
  const { canEdit } = useAuth();
  const editor = canEdit('asistencia');
  const [tab, setTab] = useState<Tab>('checadas');
  const [sites, setSites] = useState<WorkSite[]>([]);
  const reloadSites = useCallback(() => void fetchSites().then(s => setSites(s ?? [])), []);
  useEffect(reloadSites, [reloadSites]);

  const tabs = [
    { value: 'checadas' as const, label: 'Checadas' },
    ...(editor
      ? [
          { value: 'lugares' as const, label: 'Lugares', count: sites.length },
          { value: 'kioscos' as const, label: 'Checadores' },
          { value: 'rostros' as const, label: 'Rostros' },
          { value: 'ajustes' as const, label: 'Ajustes' },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Entradas y salidas"
        description="Checadas del personal interno: hora, lugar y la ubicación del dispositivo con la que se registró."
        actions={
          editor ? (
            <Button variant="secondary" icon={MonitorSmartphone} href="/checador">
              Abrir checador
            </Button>
          ) : undefined
        }
      />
      <Tabs tabs={tabs} value={tab} onChange={setTab} className="mb-4" aria-label="Secciones" />
      {tab === 'checadas' && <MarksTab sites={sites} editor={editor} />}
      {tab === 'lugares' && editor && <SitesTab sites={sites} onSaved={reloadSites} />}
      {tab === 'kioscos' && editor && <KiosksTab sites={sites} />}
      {tab === 'rostros' && editor && <FacesTab sites={sites} />}
      {tab === 'ajustes' && editor && <SettingsTab />}
    </div>
  );
}

function MarksTab({ sites, editor }: { sites: WorkSite[]; editor: boolean }) {
  const today = todayMx();
  const [from, setFrom] = useState(addDays(today, -6));
  const [to, setTo] = useState(today);
  const [site, setSite] = useState<string>('all');
  const [rows, setRows] = useState<MarkRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);

  const load = useCallback(async () => {
    setRows(null);
    const r = await fetchMarks(site === 'all' ? null : site, from, to);
    if (r.ok) {
      setRows(r.data);
      setError(null);
    } else {
      setRows([]);
      setError(r.message);
    }
  }, [site, from, to]);
  useEffect(() => void load(), [load]);

  const siteOptions = useMemo(
    () => [{ value: 'all', label: 'Todos los lugares' }, ...sites.map(s => ({ value: s.id, label: s.name }))],
    [sites],
  );

  const cols: DataColumn<MarkRow>[] = [
    {
      key: 'when',
      header: 'Fecha y hora',
      sortValue: r => `${r.mark_date} ${r.mark_time}`,
      render: r => (
        <span className="font-mono text-[13px] tabular text-navy">
          {r.mark_date} {r.mark_time}
        </span>
      ),
    },
    {
      key: 'person',
      header: 'Persona',
      sortValue: r => r.full_name,
      render: r => (
        <span>
          <span className="block font-semibold text-navy">{r.full_name}</span>
          <span className="text-[12px] text-muted">No. {r.employee_number}</span>
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Movimiento',
      sortValue: r => r.mark_type,
      render: r => MARK_LABEL[r.mark_type as MarkType] ?? r.mark_type,
    },
    { key: 'site', header: 'Lugar', sortValue: r => r.work_site, render: r => r.work_site },
    {
      key: 'where',
      header: 'Ubicación del dispositivo',
      render: r =>
        r.lat != null && r.lng != null ? (
          <span className="text-[12.5px]">
            <a
              href={mapsUrl(r.lat, r.lng)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-primary hover:underline"
            >
              {r.lat.toFixed(5)}, {r.lng.toFixed(5)} <ExternalLink size={12} aria-hidden />
            </a>
            <span className="block text-muted">
              {r.accuracy_m != null ? `±${Math.round(r.accuracy_m)} m · ` : ''}
              {r.distance_m != null ? `a ${distanceText(r.distance_m)} del pin` : ''}
              {r.place ? ` · en ${r.place}` : ''}
            </span>
          </span>
        ) : (
          <span className="text-[12.5px] text-muted">Sin lectura</span>
        ),
    },
    {
      key: 'status',
      header: 'Estado',
      hideOnMobile: true,
      render: r => (
        <span className="flex flex-wrap gap-1">
          <Badge tone={r.location_status === 'inside' ? 'success' : r.location_status === 'no_pin' ? 'neutral' : 'warning'}>
            {LOCATION_LABEL[r.location_status] ?? r.location_status}
          </Badge>
          {r.offline && <Badge tone="info">Sin conexión</Badge>}
        </span>
      ),
    },
    {
      key: 'origin',
      header: 'Origen',
      hideOnMobile: true,
      render: r => (
        <span className="text-[12.5px]">
          {ORIGIN_LABEL[r.origin] ?? r.origin}
          {r.captured_by ? <span className="block text-muted">{r.captured_by}</span> : null}
          {r.reason ? <span className="block text-muted">«{r.reason}»</span> : null}
        </span>
      ),
    },
  ];

  async function exportXlsx() {
    if (!rows?.length) return;
    await exportReport({
      filename: `entradas-y-salidas-${from}-a-${to}.xlsx`,
      sheet: 'Entradas y salidas',
      title: 'Entradas y salidas',
      details: `Del ${from} al ${to} · ${siteOptions.find(o => o.value === site)?.label ?? ''}`,
      columns: [
        { header: 'Fecha', width: 12, total: 'count' },
        { header: 'Hora', width: 8 },
        { header: 'Número', width: 10 },
        { header: 'Persona', width: 28 },
        { header: 'Movimiento', width: 16 },
        { header: 'Lugar', width: 20 },
        { header: 'Latitud', width: 12, numFmt: '0.000000' },
        { header: 'Longitud', width: 12, numFmt: '0.000000' },
        { header: 'Precisión (m)', width: 12 },
        { header: 'Distancia al pin (m)', width: 14 },
        { header: 'Estado', width: 12 },
        { header: 'Origen', width: 12 },
        { header: 'Motivo', width: 28 },
      ],
      rows: rows.map(r => [
        r.mark_date,
        r.mark_time,
        r.employee_number,
        r.full_name,
        MARK_LABEL[r.mark_type as MarkType] ?? r.mark_type,
        r.work_site,
        r.lat,
        r.lng,
        r.accuracy_m != null ? Math.round(r.accuracy_m) : null,
        r.distance_m,
        LOCATION_LABEL[r.location_status] ?? r.location_status,
        ORIGIN_LABEL[r.origin] ?? r.origin,
        r.reason,
      ]),
    });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Input label="Desde" type="date" value={from} max={to} onChange={e => setFrom(e.target.value)} />
        <Input label="Hasta" type="date" value={to} min={from} max={today} onChange={e => setTo(e.target.value)} />
        <Field label="Lugar" className="min-w-[220px]">
          <Select aria-label="Lugar" value={site} onChange={setSite} options={siteOptions} />
        </Field>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" icon={Download} onClick={() => void exportXlsx()} disabled={!rows?.length}>
            Exportar Excel
          </Button>
          {editor && (
            <Button icon={PenLine} onClick={() => setManual(true)}>
              Checada manual
            </Button>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mb-3 text-[13px] text-error">{error}</p>}
      <ListCard>
        <DataTable
          rows={rows ?? []}
          loading={rows === null}
          columns={cols}
          rowKey={r => r.id}
          pageSize={25}
          minWidth={1000}
          initialSort={{ key: 'when', dir: 'desc' }}
          empty={<EmptyState icon={Clock} title="Sin checadas" description="No hay checadas en ese periodo y lugar." compact />}
        />
      </ListCard>
      {editor && <ManualSheet open={manual} onClose={() => setManual(false)} sites={sites} onSaved={load} />}
    </>
  );
}

function ManualSheet({ open, onClose, sites, onSaved }: { open: boolean; onClose: () => void; sites: WorkSite[]; onSaved: () => void }) {
  const today = todayMx();
  const [site, setSite] = useState<string | null>(null);
  const [people, setPeople] = useState<{ employee_id: string; employee_number: string; full_name: string }[]>([]);
  const [person, setPerson] = useState<string | null>(null);
  const [type, setType] = useState<MarkType>('entry');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('09:00');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Tu propia ficha: nadie se pone su checada manual (la base lo rechaza); aquí ni se ofrece.
  const [mine, setMine] = useState<string | null>(null);
  const attempt = useRef<Attempt | null>(null);

  useEffect(() => {
    if (open) void call('hr_my_employee').then(r => setMine(r.ok ? r.data : null));
  }, [open]);

  useEffect(() => {
    if (!site) return setPeople([]);
    void call('attendance_roster', { p_site: site }).then(r => {
      setPeople(r.ok ? r.data : []);
      setError(r.ok ? null : r.message);
    });
  }, [site]);

  async function save() {
    if (!site || !person) return setError('Elige el lugar y la persona.');
    setBusy(true);
    attempt.current = attemptFor(attempt.current, site, person, type, date, time);
    const r = await call('attendance_mark_manual', {
      p_site: site,
      p_employee_id: person,
      p_type: type,
      p_date: date,
      p_time: time,
      p_reason: reason,
      p_client_uuid: attempt.current.id,
    });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    attempt.current = null;
    toast.success('Checada manual registrada');
    setError(null);
    setReason('');
    onSaved();
    onClose();
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Checada manual"
      kicker="Entradas y salidas"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => void save()} loading={busy}>
            Registrar
          </Button>
        </div>
      }
    >
      <div className="grid gap-4">
        <p className="text-[13px] text-muted">Para quien olvidó checar o no pudo hacerlo. Hasta 31 días atrás y siempre con motivo.</p>
        <Field label="Lugar" required>
          <Select aria-label="Lugar" value={site} onChange={v => { setSite(v); setPerson(null); }} placeholder="Elige el lugar" options={sites.filter(s => s.is_active).map(s => ({ value: s.id, label: s.name }))} />
        </Field>
        <Field
          label="Persona"
          required
          hint={`Personas asignadas al lugar o que checaron ahí en los últimos 30 días.${mine ? ' Tu propia checada no aparece: la registra otra persona.' : ''}`}
        >
          <Select
            aria-label="Persona"
            value={person}
            onChange={setPerson}
            placeholder={site ? 'Elige a la persona' : 'Primero el lugar'}
            disabled={!site}
            options={people.filter(p => p.employee_id !== mine).map(p => ({ value: p.employee_id, label: p.full_name, hint: `No. ${p.employee_number}` }))}
          />
        </Field>
        <Field label="Movimiento" required>
          <Select aria-label="Movimiento" value={type} onChange={v => setType(v as MarkType)} options={MARK_TYPES.map(t => ({ value: t, label: MARK_LABEL[t] }))} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Fecha" type="date" value={date} max={today} min={addDays(today, -31)} onChange={e => setDate(e.target.value)} />
          <Input label="Hora" type="time" value={time} onChange={e => setTime(e.target.value)} />
        </div>
        <Field label="Motivo" required>
          <Textarea aria-label="Motivo" value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Ej. Olvidó checar al llegar" />
        </Field>
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Sheet>
  );
}
