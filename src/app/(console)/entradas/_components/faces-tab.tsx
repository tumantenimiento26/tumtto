'use client';

import { useCallback, useEffect, useState } from 'react';
import { FileSignature, RotateCcw, ScanFace, Search, Trash2, UserRound } from 'lucide-react';

import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Field,
  Input,
  ListCard,
  Select,
  Sheet,
  Textarea,
  toast,
  type DataColumn,
} from '@/components/ds';
import { FaceCamera } from '@/components/checador/face-camera';
import { SignaturePad } from '@/components/checador/signature-pad';
import { MARK_LABEL, type MarkType } from '@/lib/attendance';
import { call, fetchSettings, type Consent, type Roster, type WorkSite } from '@/lib/data/hr';
import { FACE_MODEL, signatureValid } from '@/lib/face';
import type { RosterPerson } from '@/lib/kioskQueue';

/**
 * Lo que la persona lee y firma antes de dar de alta su rostro. Si cambia el texto, cambia la versión de los términos en
 * Ajustes (se guarda con la firma). Texto a revisar por el área legal de Tumantenimiento.
 */
export const FACE_TERMS = [
  'Tumantenimiento usará una plantilla numérica de tu rostro (no una foto) solo para confirmar que eres tú al checar tu entrada y tu salida.',
  'La plantilla se guarda en los servidores de Tumantenimiento, no se comparte con nadie y se borra cuando la quitas o dejas de trabajar aquí.',
  'Darla de alta es voluntario: sin ella checas con tu número de empleado. Puedes pedir en cualquier momento que se quite.',
  'Al checar también se registra la ubicación del equipo, para confirmar que estás en tu lugar de trabajo.',
];

const when = (iso: string) =>
  new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' });

type Person = Pick<RosterPerson, 'employee_number' | 'full_name' | 'position'> & {
  employee_id: string | null;
  face_registered_at: string | null;
  has_face: boolean;
};

/** Rostros del checador: quién checa en cada lugar, alta con consentimiento firmado, ver la firma y quitar el rostro. */
export function FacesTab({ sites }: { sites: WorkSite[] }) {
  const active = sites.filter(s => s.is_active);
  const [site, setSite] = useState<string | null>(null);
  const [rows, setRows] = useState<Roster | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Person | null>(null);
  const [text, setText] = useState('');
  const [found, setFound] = useState<Person[] | null>(null);
  const siteId = site ?? active[0]?.id ?? null;

  const load = useCallback(() => {
    if (!siteId) return;
    setRows(null);
    void call('attendance_roster', { p_site: siteId }).then(r => {
      if (r.ok) {
        setRows(r.data as unknown as Roster);
        setError(null);
      } else {
        setRows([]);
        setError(r.message);
      }
    });
  }, [siteId]);
  useEffect(load, [load]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!siteId || !text.trim()) return;
    const r = await call('attendance_search', { p_site: siteId, p_text: text.trim() });
    if (!r.ok) return toast.error(r.message);
    setFound(
      r.data.map(p => ({
        employee_id: null,
        employee_number: p.employee_number,
        full_name: p.full_name,
        position: p.position,
        face_registered_at: null,
        has_face: p.has_face,
      })),
    );
  }

  const cols: DataColumn<RosterPerson>[] = [
    { key: 'num', header: 'No.', sortValue: r => r.employee_number, render: r => <span className="font-mono text-[13px]">{r.employee_number}</span> },
    {
      key: 'name',
      header: 'Persona',
      sortValue: r => r.full_name,
      render: r => (
        <span>
          <span className="block font-semibold text-navy">{r.full_name}</span>
          {r.position && <span className="text-[12px] text-muted">{r.position}</span>}
        </span>
      ),
    },
    {
      key: 'face',
      header: 'Rostro',
      sortValue: r => r.face_registered_at ?? '',
      render: r =>
        r.face_registered_at ? (
          <Badge tone="success">
            <ScanFace size={12} aria-hidden /> Desde {when(r.face_registered_at)}
          </Badge>
        ) : (
          <span className="text-[12.5px] text-muted">Sin rostro (checa con su número)</span>
        ),
    },
    {
      key: 'today',
      header: 'Hoy',
      hideOnMobile: true,
      render: r => (r.marks.length ? r.marks.map(m => `${MARK_LABEL[m.type as MarkType] ?? m.type} ${m.time}`).join(' · ') : '—'),
    },
  ];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Lugar" className="min-w-[220px]">
          <Select
            aria-label="Lugar"
            value={siteId}
            onChange={v => {
              setSite(v);
              setFound(null);
            }}
            placeholder="Elige el lugar"
            options={active.map(s => ({ value: s.id, label: s.name }))}
          />
        </Field>
        <form onSubmit={search} className="flex items-end gap-2">
          <Input
            label="Buscar a otra persona"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Número o nombre"
            wrapperClassName="w-[240px]"
          />
          <Button type="submit" variant="secondary" icon={Search} disabled={!text.trim()}>
            Buscar
          </Button>
        </form>
      </div>
      <p className="text-[13px] text-muted">
        El rostro es opcional. Quien lo tiene dado de alta checa con la cámara y el servidor compara su rostro con el suyo (1 a 1); sin
        rostro, checa con su número de empleado.
      </p>
      {found && (
        <ListCard>
          <ul className="divide-y divide-line">
            {found.map(p => (
              <li key={p.employee_number}>
                <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-panel" onClick={() => setSelected(p)}>
                  <UserRound size={16} aria-hidden className="text-muted" />
                  <span className="flex-1">
                    <strong className="text-navy">{p.full_name}</strong> <span className="text-muted">· No. {p.employee_number}</span>
                  </span>
                  {p.has_face && <Badge tone="success">Con rostro</Badge>}
                </button>
              </li>
            ))}
            {found.length === 0 && <li className="px-4 py-3 text-[13px] text-muted">Nadie activo con ese número o nombre.</li>}
          </ul>
        </ListCard>
      )}
      {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      <ListCard>
        <DataTable
          rows={rows ?? []}
          loading={rows === null}
          columns={cols}
          rowKey={r => r.employee_id}
          onRowClick={r =>
            setSelected({
              employee_id: r.employee_id,
              employee_number: r.employee_number,
              full_name: r.full_name,
              position: r.position,
              face_registered_at: r.face_registered_at,
              has_face: !!r.face_registered_at,
            })
          }
          pageSize={25}
          empty={
            <EmptyState
              icon={ScanFace}
              title="Nadie checa en este lugar"
              description="Aparecen las personas asignadas al lugar y quien checó aquí en los últimos 30 días. Busca a otra persona por número o nombre."
              compact
            />
          }
        />
      </ListCard>
      {selected && siteId && (
        <FaceSheet
          person={selected}
          site={siteId}
          onClose={() => setSelected(null)}
          onChanged={() => {
            load();
            setFound(null);
          }}
        />
      )}
    </div>
  );
}

function FaceSheet({ person, site, onClose, onChanged }: { person: Person; site: string; onClose: () => void; onChanged: () => void }) {
  const [step, setStep] = useState<'info' | 'terms' | 'camera' | 'remove'>('info');
  const [hasFace, setHasFace] = useState(person.has_face);
  const [employeeId, setEmployeeId] = useState(person.employee_id);
  const [signature, setSignature] = useState('');
  // `null` = no cargó la versión de los términos: sin ella no se puede firmar (se avisa y se reintenta).
  const [terms, setTerms] = useState<string | null | undefined>(undefined);
  const [reason, setReason] = useState('');
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTerms = useCallback(() => {
    setTerms(undefined);
    void fetchSettings().then(s => setTerms(s?.consent_terms_version ?? null));
  }, []);
  useEffect(loadTerms, [loadTerms]);

  async function register(descriptor: number[]) {
    setBusy(true);
    const r = await call<'attendance_face_register', { employee_id: string; full_name: string }>('attendance_face_register', {
      p_site: site,
      p_number: person.employee_number,
      p_descriptor: descriptor,
      p_model: FACE_MODEL,
      p_terms_version: terms ?? '',
      p_signature: signature,
    });
    setBusy(false);
    if (!r.ok) {
      setError(r.message);
      setStep('terms');
      return;
    }
    setEmployeeId(r.data.employee_id);
    setHasFace(true);
    setStep('info');
    setError(null);
    toast.success('Rostro dado de alta', 'Desde ahora checa con su rostro.');
    onChanged();
  }

  async function remove() {
    if (!employeeId) return;
    setBusy(true);
    const r = await call('attendance_face_remove', { p_employee_id: employeeId, p_reason: reason.trim() });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setHasFace(false);
    setStep('info');
    setReason('');
    setConsent(undefined);
    setError(null);
    toast.success('Rostro quitado', 'Checa con su número de empleado.');
    onChanged();
  }

  async function showConsent() {
    if (!employeeId) {
      // Encontrada por búsqueda: el id sale de la ficha.
      const r = await call<'attendance_lookup', { employee_id: string }>('attendance_lookup', { p_site: site, p_number: person.employee_number });
      if (!r.ok) return setError(r.message);
      setEmployeeId(r.data.employee_id);
      const c = await call<'attendance_consent', Consent | null>('attendance_consent', { p_employee_id: r.data.employee_id });
      return c.ok ? setConsent(c.data) : setError(c.message);
    }
    const c = await call<'attendance_consent', Consent | null>('attendance_consent', { p_employee_id: employeeId });
    if (c.ok) setConsent(c.data);
    else setError(c.message);
  }

  const footer =
    step === 'terms' ? (
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => setStep('info')}>
          Cancelar
        </Button>
        <Button
          icon={FileSignature}
          disabled={!signatureValid(signature) || !terms}
          onClick={() => {
            setError(null);
            setStep('camera');
          }}
        >
          Acepta y firma: leer rostro
        </Button>
      </div>
    ) : step === 'remove' ? (
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => setStep('info')}>
          Cancelar
        </Button>
        <Button variant="destructive" icon={Trash2} loading={busy} disabled={reason.trim().length < 3} onClick={() => void remove()}>
          Quitar rostro
        </Button>
      </div>
    ) : (
      <div className="flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    );

  return (
    <Sheet open onClose={onClose} title={person.full_name} kicker={`No. ${person.employee_number}${person.position ? ` · ${person.position}` : ''}`} footer={footer}>
      <div className="grid gap-4">
        {error && (
          <p role="alert" className="rounded-xl bg-error-soft p-3 text-[13.5px] text-error">
            {error}
          </p>
        )}
        {step === 'info' && (
          <>
            <p className="text-[14px]" data-testid="face-status">
              {hasFace
                ? person.face_registered_at && person.has_face
                  ? `Con rostro desde ${when(person.face_registered_at)}.`
                  : 'Con rostro dado de alta.'
                : 'Sin rostro: checa con su número de empleado.'}
            </p>
            <div className="flex flex-wrap gap-2">
              {!hasFace && (
                <Button
                  icon={ScanFace}
                  onClick={() => {
                    setError(null);
                    setSignature('');
                    setStep('terms');
                  }}
                >
                  Dar de alta su rostro
                </Button>
              )}
              {(hasFace || consent !== undefined) && (
                <Button variant="secondary" icon={FileSignature} onClick={() => void showConsent()}>
                  Ver consentimiento
                </Button>
              )}
              {hasFace && (
                <Button
                  variant="destructive"
                  icon={Trash2}
                  onClick={() => {
                    setError(null);
                    setStep('remove');
                  }}
                >
                  Quitar rostro
                </Button>
              )}
            </div>
            {consent === null && <p className="text-[13px] text-muted">No hay consentimiento firmado.</p>}
            {consent && (
              <div className="grid gap-2 text-[13.5px]" data-testid="consent">
                <p>
                  Firmó el {when(consent.signed_at)} · términos {consent.terms_version}
                  {consent.registered_by ? ` · registró ${consent.registered_by}` : ''}
                  {consent.revoked_at ? ` · quitado el ${when(consent.revoked_at)} (${consent.revoked_reason})` : ''}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element -- firma en data URL */}
                <img src={consent.signature} alt={`Firma de ${person.full_name}`} className="w-60 rounded-lg border border-line bg-white" />
              </div>
            )}
          </>
        )}
        {step === 'terms' && (
          <>
            <p className="font-semibold text-navy">Antes de leer su rostro, que lea y firme:</p>
            <ul className="grid list-disc gap-1.5 pl-5 text-[14px]">
              {FACE_TERMS.map(t => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {terms === null ? (
              <div role="alert" className="flex flex-wrap items-center gap-2 text-[13px] text-error">
                No pudimos cargar la versión de los términos; sin ella no se puede firmar.
                <Button variant="secondary" size="sm" icon={RotateCcw} onClick={loadTerms}>
                  Reintentar
                </Button>
              </div>
            ) : (
              <p className="text-[12px] text-muted">Versión de los términos: {terms ?? '…'}</p>
            )}
            <SignaturePad onChange={setSignature} />
          </>
        )}
        {step === 'camera' && (
          <FaceCamera takes={3} title="Que mire de frente a la cámara" onDescriptor={d => void register(d)} onCancel={() => setStep('terms')} />
        )}
        {step === 'remove' && (
          <Field label="Motivo (obligatorio)">
            <Textarea aria-label="Motivo" value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Ej. Lo pidió la persona" />
          </Field>
        )}
      </div>
    </Sheet>
  );
}
