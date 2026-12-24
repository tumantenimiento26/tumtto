'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Plus, Trash2, Upload } from 'lucide-react';

import { Button, Card, Field, Input, Kicker, Modal, Segmented, Select, Textarea, toast } from '@/components/ds';
import {
  HR_FILE_MAX,
  call,
  fetchCatalog,
  hrFileCheck,
  hrFileUrl,
  uploadHrDocument,
  type CatalogItem,
  type EmployeeFile,
  type HrDocument,
} from '@/lib/data/hr';

const when = (iso: string) =>
  new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' });
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/** Documentos del expediente: PDF, imágenes o Word de hasta 10 MB en el bucket privado `hr-files`. */
export function DocumentsCard({ file, editor, onChanged }: { file: EmployeeFile; editor: boolean; onChanged: () => void }) {
  const [types, setTypes] = useState<CatalogItem[]>([]);
  const [type, setType] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<HrDocument | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editor) void fetchCatalog('document_type').then(t => setTypes(t ?? []));
  }, [editor]);

  async function upload(f: File) {
    const chk = hrFileCheck(f.name, f.size);
    if ('error' in chk) return toast.error('No se subió', chk.error);
    setBusy(true);
    const r = await uploadHrDocument(file.employee.id, f, type);
    setBusy(false);
    if (!r.ok) return toast.error('No se subió', r.message);
    toast.success('Documento subido', f.name);
    onChanged();
  }

  async function open(d: HrDocument) {
    const r = await hrFileUrl(d.storage_path);
    if (!r.ok) return toast.error(r.message);
    window.open(r.data, '_blank', 'noopener');
  }

  async function remove() {
    if (!removing) return;
    setBusy(true);
    const r = await call('hr_document_remove', { p_id: removing.id });
    setBusy(false);
    if (!r.ok) return toast.error('No se quitó', r.message);
    toast.success('Documento quitado', removing.name);
    setRemoving(null);
    onChanged();
  }

  return (
    <Card padded as="section" className="grid gap-3">
      <Kicker>Documentos del expediente</Kicker>
      {file.documents.length === 0 ? (
        <p className="text-[13px] text-muted">Sin documentos.</p>
      ) : (
        <ul className="grid gap-2" data-testid="documents">
          {file.documents.map(d => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-panel px-3 py-2">
              <FileText size={18} aria-hidden className="text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy">{d.name}</span>
                <span className="text-[12px] text-muted">
                  {[d.document_type ?? 'Sin tipo', size(d.bytes), when(d.uploaded_at), d.uploaded_by].filter(Boolean).join(' · ')}
                </span>
              </span>
              <Button variant="ghost" size="sm" icon={ExternalLink} onClick={() => void open(d)}>
                Ver
              </Button>
              {editor && (
                <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setRemoving(d)} aria-label={`Quitar ${d.name}`}>
                  Quitar
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editor && (
        <div className="grid gap-2 border-t border-line pt-3">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Tipo de documento" className="min-w-[220px] flex-1">
              <Select
                aria-label="Tipo de documento"
                value={type}
                onChange={setType}
                placeholder="Sin tipo"
                options={types.map(t => ({ value: t.id, label: t.name }))}
              />
            </Field>
            <Button icon={Upload} loading={busy} onClick={() => input.current?.click()}>
              Subir documento
            </Button>
            <input
              ref={input}
              type="file"
              hidden
              aria-label="Archivo del documento"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx"
              onChange={e => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void upload(f);
              }}
            />
          </div>
          <p className="text-[12px] text-muted">PDF, JPG, PNG, WEBP, HEIC o Word, hasta {HR_FILE_MAX / 1024 / 1024} MB. Solo RRHH y la persona los ven.</p>
        </div>
      )}
      <Modal
        open={!!removing}
        onClose={() => setRemoving(null)}
        title="Quitar documento"
        description={`«${removing?.name ?? ''}» deja de verse en el expediente. Queda en el historial.`}
        tone="danger"
        dismissible={!busy}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRemoving(null)} disabled={busy}>
              Volver
            </Button>
            <Button variant="destructive" loading={busy} onClick={() => void remove()}>
              Quitar
            </Button>
          </div>
        }
      />
    </Card>
  );
}

const ADJ_LABEL = { adjustment: 'Ajuste', initial_balance: 'Saldo inicial' } as const;

/**
 * Ajustes de saldo: días que se suman o se restan con su motivo, y el saldo inicial (días ya tomados antes de usar el
 * sistema, una sola vez; se registra en negativo a la fecha de ingreso).
 */
export function AdjustmentsCard({ file, editor, onChanged }: { file: EmployeeFile; editor: boolean; onChanged: () => void }) {
  const hasInitial = file.adjustments.some(a => a.kind === 'initial_balance');
  const [kind, setKind] = useState<'adjustment' | 'initial_balance'>('adjustment');
  const [days, setDays] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const n = Number(days);
  const valid = /^-?\d{1,3}$/.test(days.trim()) && n !== 0 && Math.abs(n) <= 365 && (kind === 'adjustment' || n > 0) && reason.trim() !== '';

  async function save() {
    setBusy(true);
    const r = await call('hr_adjustment_register', {
      p_employee_id: file.employee.id,
      p_days: kind === 'initial_balance' ? -Math.abs(n) : n,
      p_reason: reason.trim(),
      p_kind: kind,
    });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(kind === 'initial_balance' ? 'Saldo inicial registrado' : 'Ajuste registrado');
    setDays('');
    setReason('');
    setError(null);
    setOpen(false);
    onChanged();
  }

  return (
    <Card padded as="section" className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <Kicker>Ajustes de saldo</Kicker>
        {editor && !open && (
          <Button size="sm" variant="secondary" icon={Plus} onClick={() => setOpen(true)}>
            Ajustar saldo
          </Button>
        )}
      </div>
      {file.adjustments.length === 0 ? (
        <p className="text-[13px] text-muted">Sin ajustes.</p>
      ) : (
        <ul className="grid gap-1.5 text-[13px]" data-testid="adjustments">
          {file.adjustments.map(a => (
            <li key={a.id} className="flex gap-2">
              <span className="font-mono">{a.date}</span>
              <span className={`font-mono tabular ${a.days < 0 ? 'text-error' : 'text-approve'}`}>{a.days > 0 ? `+${a.days}` : a.days}</span>
              <span className="flex-1">
                {ADJ_LABEL[a.kind]} · {a.reason}
                {a.recorded_by ? <span className="text-muted"> · {a.recorded_by}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      {editor && open && (
        <div className="grid gap-3 border-t border-line pt-3">
          <Segmented
            aria-label="Tipo de ajuste"
            size="sm"
            value={kind}
            onChange={k => {
              setKind(k);
              setError(null);
            }}
            options={[
              { value: 'adjustment', label: 'Ajuste' },
              { value: 'initial_balance', label: 'Saldo inicial' },
            ]}
          />
          {kind === 'initial_balance' && hasInitial ? (
            <p className="text-[13px] text-warning-ink">Ya tiene saldo inicial: corrígelo con un ajuste.</p>
          ) : (
            <>
              <Input
                label={kind === 'initial_balance' ? 'Días ya tomados antes del sistema' : 'Días (+ suma, − resta)'}
                inputMode="numeric"
                value={days}
                onChange={e => setDays(e.target.value.replace(kind === 'initial_balance' ? /[^\d]/g : /[^\d-]/g, '').slice(0, 4))}
                hint={kind === 'initial_balance' ? 'Se restan una sola vez, a la fecha de ingreso.' : 'Ej. 2 o -1. Hasta 365.'}
              />
              <Field label="Motivo" required>
                <Textarea aria-label="Motivo del ajuste" rows={2} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} />
              </Field>
            </>
          )}
          {error && (
            <p role="alert" className="text-[13px] text-error">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={() => void save()} loading={busy} disabled={!valid || (kind === 'initial_balance' && hasInitial)}>
              Registrar
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
