'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, CloudOff, HardDriveDownload, LogOut, MapPin, MapPinOff, ScanFace, Search, XCircle } from 'lucide-react';

import { Button, Input, Select, Spinner } from '@/components/ds';
import { BrandMark } from '@/components/ui';
import { FaceCamera } from '@/components/checador/face-camera';
import { useKioskQueue, useOnline } from '@/components/checador/use-kiosk-queue';
import { useAuth } from '@/lib/auth';
import { call, type Lookup, type MarkResult, type MyAccount, type Roster, type SiteNearby } from '@/lib/data/hr';
import {
  MARK_LABEL,
  MARK_TYPES,
  distanceText,
  kioskGate,
  normalizeNumber,
  timeOfMark,
  todayMx,
  type MarkType,
  type Reading,
} from '@/lib/attendance';
import { loadFace } from '@/lib/face';
import { classifyError, personOffline } from '@/lib/kioskQueue';

type Done = { tone: 'ok' | 'saved' | 'error'; title: string; detail: string };
type Step = 'number' | 'face-mark' | 'identify';
type Failed = { message: string; pgCode?: string | null; status?: number };

/** Sin respuesta, 5xx, 408/429, 404 o sesión vencida: la checada se guarda en el equipo. Lo demás es un rechazo que se muestra. */
const transient = (r: Failed) => classifyError({ code: r.pgCode ?? null, status: r.status ?? null, message: r.message }) === 'transient';

/**
 * Checador de kiosco (cuenta `checador`) o de staff con «Entradas y salidas» editar. Un lugar con pin exige la ubicación
 * del dispositivo dentro del radio: si no, los botones quedan deshabilitados. Quien tiene rostro dado de alta checa con la
 * cámara (comparación 1:1 en el servidor). Sin señal la checada se guarda en este equipo con su hora y sube sola al volver.
 */
export default function ChecadorPage() {
  const router = useRouter();
  const { session, loading, signOut } = useAuth();
  const online = useOnline();
  const [account, setAccount] = useState<MyAccount | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteNearby[]>([]);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [locating, setLocating] = useState(true);
  const [roster, setRoster] = useState<Roster>([]);
  const [number, setNumber] = useState('');
  const [person, setPerson] = useState<Lookup | null>(null);
  const [candidates, setCandidates] = useState<Lookup[]>([]);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [step, setStep] = useState<Step>('number');
  const [pendingType, setPendingType] = useState<MarkType | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [now, setNow] = useState(() => new Date());
  const inputRef = useRef<HTMLInputElement>(null);
  const queue = useKioskQueue(siteId);

  useEffect(() => {
    if (!loading && !session) router.replace('/login');
  }, [loading, session, router]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!session) return;
    void call<'checador_my_account', MyAccount>('checador_my_account').then(r => {
      if (r.ok) {
        setAccount(r.data);
        if (r.data.work_site_id && !r.data.all_sites) setSiteId(r.data.work_site_id);
      } else setAccountError(r.message);
    });
  }, [session]);

  // Ubicación del dispositivo, en vivo.
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocating(false);
      return;
    }
    const id = navigator.geolocation.watchPosition(
      p => {
        setReading({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy ?? null });
        setLocating(false);
      },
      () => {
        setReading(null);
        setLocating(false);
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  // Lugares que esta sesión puede usar, con distancia y si está dentro, para la lectura actual. Sin señal se queda la última
  // respuesta (el servidor vuelve a medir la checada guardada al subirla).
  const key = reading ? `${reading.lat.toFixed(5)},${reading.lng.toFixed(5)},${Math.round(reading.accuracy ?? 0)}` : 'none';
  useEffect(() => {
    if (!account?.can_mark || !online) return;
    void call('checador_sites_nearby', {
      p_lat: reading?.lat,
      p_lng: reading?.lng,
      p_accuracy: reading?.accuracy ?? undefined,
    }).then(r => {
      if (!r.ok) return;
      setSites(r.data);
      setSiteId(cur => cur ?? (r.data.length === 1 ? r.data[0].work_site_id : (r.data.find(s => s.inside)?.work_site_id ?? null)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, key, online]);

  // Plantilla del lugar con sus checadas de hoy: con ella se checa sin señal. Solo en memoria.
  const loadRoster = useCallback(() => {
    if (!siteId || !navigator.onLine) return;
    void call('attendance_roster', { p_site: siteId }).then(r => {
      if (r.ok) setRoster(r.data as unknown as Roster);
    });
  }, [siteId]);
  useEffect(() => {
    setRoster([]);
    loadRoster();
    const t = setInterval(loadRoster, 5 * 60_000);
    return () => clearInterval(t);
  }, [loadRoster]);
  const anyFace = roster.some(p => p.face_registered_at);
  // Con señal se dejan listos los modelos del rostro: sin señal la cámara los toma de la caché del navegador.
  useEffect(() => {
    if (anyFace && online) void loadFace().catch(() => undefined);
  }, [anyFace, online]);

  const site = useMemo(() => sites.find(s => s.work_site_id === siteId) ?? null, [sites, siteId]);
  const gate = kioskGate(site, reading, locating);

  const reset = useCallback(() => {
    setPerson(null);
    setCandidates([]);
    setFaceDescriptor(null);
    setPendingType(null);
    setStep('number');
    setNumber('');
    setLookupError(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    const n = normalizeNumber(number);
    if (!siteId || !n) return;
    setBusy('lookup');
    setDone(null);
    setLookupError(null);
    if (online) {
      const r = await call<'attendance_lookup', Lookup>('attendance_lookup', { p_site: siteId, p_number: n });
      if (r.ok || !transient(r)) {
        setBusy(null);
        if (r.ok) setPerson(r.data);
        else {
          setPerson(null);
          setLookupError(r.message);
        }
        return;
      }
    }
    setBusy(null);
    const local = personOffline(roster, n, queue.items, todayMx());
    if (local) setPerson(local);
    else {
      setPerson(null);
      setLookupError('Sin señal no encontramos ese número en la lista de este lugar. Inténtalo cuando vuelva la señal.');
    }
  }

  async function saveOffline(p: Lookup, type: MarkType, descriptor: number[] | null) {
    if (queue.noStore) {
      setDone({ tone: 'error', title: 'No se registró', detail: `Sin señal y ${queue.noStore.charAt(0).toLowerCase()}${queue.noStore.slice(1)}` });
      return;
    }
    const at = new Date().toISOString();
    await queue.save(
      {
        client_uuid: crypto.randomUUID(),
        site: siteId!,
        number: p.employee_number,
        full_name: p.full_name,
        type,
        marked_at: at,
        lat: reading?.lat,
        lng: reading?.lng,
        accuracy: reading?.accuracy,
      },
      descriptor,
    );
    setDone({
      tone: 'saved',
      title: `${MARK_LABEL[type]} guardada en este equipo`,
      detail: `${p.full_name} · ${timeOfMark(at)} · sin señal: se sube sola al volver la conexión.`,
    });
    reset();
  }

  async function mark(type: MarkType, descriptor: number[] | null) {
    if (!siteId || !person) return;
    const p = person;
    setBusy(type);
    setStep('number');
    if (!navigator.onLine) {
      await saveOffline(p, type, descriptor);
      setBusy(null);
      return;
    }
    const r = await call<'attendance_mark', MarkResult>('attendance_mark', {
      p_site: siteId,
      p_number: p.employee_number,
      p_type: type,
      p_descriptor: descriptor ?? undefined,
      p_client_uuid: crypto.randomUUID(),
      p_lat: reading?.lat,
      p_lng: reading?.lng,
      p_accuracy: reading?.accuracy ?? undefined,
    });
    if (r.ok) {
      setBusy(null);
      setDone({
        tone: 'ok',
        title: `${MARK_LABEL[type]} registrada`,
        detail: [r.data.full_name, r.data.time, r.data.work_site, r.data.method === 'face' ? 'con rostro' : 'con número', r.data.repeated ? 'ya estaba registrada' : null]
          .filter(Boolean)
          .join(' · '),
      });
      reset();
      loadRoster();
      setTimeout(() => setDone(d => (d?.tone === 'ok' ? null : d)), 6000);
      return;
    }
    if (transient(r)) await saveOffline(p, type, descriptor);
    else setDone({ tone: 'error', title: 'No se registró', detail: r.message });
    setBusy(null);
  }

  function request(type: MarkType) {
    if (person?.has_face && !faceDescriptor) {
      setPendingType(type);
      setStep('face-mark');
    } else void mark(type, faceDescriptor);
  }

  async function identify(descriptor: number[]) {
    if (!siteId) return;
    setStep('number');
    setBusy('identify');
    const r = await call<'attendance_identify', { employees: Lookup[] }>('attendance_identify', { p_site: siteId, p_descriptor: descriptor });
    setBusy(null);
    if (!r.ok) return setLookupError(r.message);
    setFaceDescriptor(descriptor);
    if (r.data.employees.length === 1) setPerson(r.data.employees[0]);
    else setCandidates(r.data.employees);
  }

  if (loading || (!account && !accountError))
    return (
      <main className="grid min-h-dvh place-items-center bg-page">
        <Spinner size={28} />
      </main>
    );

  const disabledReason = !gate.ok ? gate.message : null;

  return (
    <main className="min-h-dvh bg-page text-body">
      <header className="flex items-center justify-between gap-4 bg-deep px-5 py-3 text-white">
        <div className="flex items-center gap-3">
          <BrandMark size={34} className="rounded-lg" />
          <div>
            <p className="font-display text-[17px] font-bold leading-tight">Checador</p>
            <p className="text-[12.5px] text-white/70">{account?.work_site ?? (account?.all_sites ? 'Todos los lugares' : 'Sin lugar')}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="font-mono text-[22px] tabular" aria-live="off">
            {now.toLocaleTimeString('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
          <button
            type="button"
            onClick={() => void signOut().then(() => router.replace('/login'))}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-white/80 hover:bg-white/10"
          >
            <LogOut size={15} aria-hidden /> Salir
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-3xl gap-5 px-5 py-8">
        {!online && (
          <p role="status" data-testid="kiosk-offline" className="flex items-start gap-2 rounded-2xl bg-warning-soft p-4 text-[14px] text-warning-ink">
            <CloudOff size={18} aria-hidden className="mt-0.5 shrink-0" />
            Sin señal: las checadas se guardan en este equipo con su hora y se suben solas al volver la conexión.
          </p>
        )}
        {(queue.pending > 0 || queue.rejected > 0 || queue.noStore) && (
          <section
            data-testid="kiosk-queue"
            className={`grid gap-2 rounded-2xl p-4 text-[14px] ${queue.rejected ? 'bg-error/10 text-error' : 'bg-info-soft text-navy'}`}
          >
            {queue.noStore && <p>{queue.noStore} Sin señal no se podrá checar en este equipo.</p>}
            {queue.pending > 0 && (
              <p className="flex items-center gap-2">
                <HardDriveDownload size={16} aria-hidden />
                {queue.pending} checada{queue.pending === 1 ? '' : 's'} guardada{queue.pending === 1 ? '' : 's'} en este equipo; se suben al
                volver la señal.
              </p>
            )}
            {queue.items
              .filter(i => i.status === 'rejected')
              .map(i => (
                <p key={i.client_uuid}>
                  {i.full_name || i.number} · {MARK_LABEL[i.type]} de las {timeOfMark(i.marked_at)} no se subió: {i.message} Pide una
                  checada manual.{' '}
                  <button type="button" className="underline" onClick={() => void queue.remove(i.client_uuid)}>
                    Quitar
                  </button>
                </p>
              ))}
            {queue.pending > 0 && online && (
              <div>
                <Button variant="secondary" size="sm" onClick={() => void queue.upload()}>
                  Subir ahora
                </Button>
              </div>
            )}
          </section>
        )}

        {accountError || !account?.can_mark ? (
          <section className="rounded-2xl border border-line bg-card p-6">
            <p className="font-semibold text-navy">Este usuario no puede checar</p>
            <p className="mt-1 text-[14px] text-muted">
              {accountError ?? 'La cuenta del checador no tiene un lugar asignado. Pide a quien administra Entradas y salidas que le asigne uno.'}
            </p>
          </section>
        ) : (
          <>
            <section className="grid gap-3 rounded-2xl border border-line bg-card p-5">
              {(account.kind === 'staff' || account.all_sites) && (
                <label className="grid gap-1.5 text-[13px] font-semibold text-navy">
                  Lugar
                  <Select
                    aria-label="Lugar"
                    value={siteId}
                    onChange={v => {
                      setSiteId(v);
                      reset();
                    }}
                    placeholder="Elige el lugar"
                    options={sites.map(s => ({
                      value: s.work_site_id,
                      label: s.name,
                      hint: s.has_pin ? (s.distance_m != null ? `a ${distanceText(s.distance_m)}` : 'con pin') : 'sin pin',
                    }))}
                  />
                </label>
              )}
              <p
                data-testid="kiosk-location"
                className={`flex items-start gap-2 text-[14px] ${gate.ok ? 'text-approve' : 'text-warning-ink'}`}
                role="status"
              >
                {gate.ok ? <MapPin size={18} aria-hidden className="mt-0.5 shrink-0" /> : <MapPinOff size={18} aria-hidden className="mt-0.5 shrink-0" />}
                <span>
                  {gate.ok ? gate.note : gate.message}
                  {reading && (
                    <span className="block text-[12px] text-muted">
                      Ubicación del dispositivo: {reading.lat.toFixed(5)}, {reading.lng.toFixed(5)}
                      {reading.accuracy != null ? ` (±${Math.round(reading.accuracy)} m)` : ''}
                    </span>
                  )}
                </span>
              </p>
            </section>

            {step === 'identify' && (
              <section className="rounded-2xl border border-line bg-card p-5">
                <FaceCamera takes={1} title="¿Quién eres?" onDescriptor={d => void identify(d)} onCancel={() => setStep('number')} />
              </section>
            )}
            {step === 'face-mark' && person && pendingType && (
              <section className="rounded-2xl border border-line bg-card p-5">
                <FaceCamera
                  takes={1}
                  title={`${person.full_name} · ${MARK_LABEL[pendingType]}`}
                  onDescriptor={d => void mark(pendingType, d)}
                  onCancel={() => setStep('number')}
                />
              </section>
            )}

            {step === 'number' && !person && (
              <form onSubmit={lookup} className="grid gap-3 rounded-2xl border border-line bg-card p-5">
                <label htmlFor="kiosk-number" className="text-[13px] font-semibold text-navy">
                  Número de empleado
                </label>
                <div className="flex gap-3">
                  <Input
                    id="kiosk-number"
                    ref={inputRef}
                    value={number}
                    onChange={e => setNumber(e.target.value.toUpperCase())}
                    inputMode="text"
                    autoComplete="off"
                    autoFocus
                    placeholder="Ej. 1001"
                    wrapperClassName="flex-1"
                    className="font-mono text-[22px]"
                    maxLength={12}
                  />
                  <Button type="submit" icon={Search} size="lg" loading={busy === 'lookup'} disabled={!siteId || !number.trim()}>
                    Buscar
                  </Button>
                </div>
                {anyFace && (
                  <div>
                    <Button
                      variant="secondary"
                      icon={ScanFace}
                      loading={busy === 'identify'}
                      disabled={!online || !siteId}
                      title={!online ? 'Sin señal: teclea tu número' : undefined}
                      onClick={() => {
                        setDone(null);
                        setLookupError(null);
                        setStep('identify');
                      }}
                    >
                      Checar con mi rostro
                    </Button>
                  </div>
                )}
                {lookupError && (
                  <p role="alert" className="text-[14px] text-error">
                    {lookupError}
                  </p>
                )}
                {candidates.length > 1 && (
                  <div className="grid gap-2" aria-label="¿Quién eres?">
                    <p className="text-[13px] text-muted">El rostro se parece a dos personas. Elige quién eres:</p>
                    {candidates.map(c => (
                      <Button
                        key={c.employee_id}
                        variant="secondary"
                        onClick={() => {
                          setPerson(c);
                          setCandidates([]);
                        }}
                      >
                        {c.full_name} · No. {c.employee_number}
                      </Button>
                    ))}
                  </div>
                )}
              </form>
            )}

            {step === 'number' && person && (
              <section className="grid gap-4 rounded-2xl border border-line bg-card p-5" aria-label="Persona">
                <div>
                  <p className="font-display text-[22px] font-bold text-navy">{person.full_name}</p>
                  <p className="text-[13px] text-muted">
                    No. {person.employee_number}
                    {person.position ? ` · ${person.position}` : ''}
                    {person.offline ? ' · sin señal' : ''}
                  </p>
                  <p className="mt-2 text-[13px] text-body">
                    {person.marks.length === 0
                      ? 'Hoy todavía no checa.'
                      : 'Hoy: ' + person.marks.map(m => `${MARK_LABEL[m.type as MarkType] ?? m.type} ${m.time}`).join(' · ')}
                  </p>
                  {person.has_face && (
                    <p className="mt-2 flex items-center gap-1.5 text-[13px] text-navy">
                      <ScanFace size={15} aria-hidden />
                      {faceDescriptor ? 'Rostro leído: elige qué checas.' : 'Tiene rostro dado de alta: al elegir, se abre la cámara.'}
                    </p>
                  )}
                </div>
                {person.day_over ? (
                  <p className="text-[14px] text-muted">Ya checó su salida de hoy: un turno por día.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {MARK_TYPES.map(t => {
                      const allowed = person.allowed.includes(t);
                      return (
                        <Button
                          key={t}
                          size="lg"
                          variant={t === person.suggested && allowed ? 'primary' : 'secondary'}
                          disabled={!gate.ok || !allowed || busy !== null}
                          loading={busy === t}
                          onClick={() => request(t)}
                          title={disabledReason ?? (!allowed ? 'No sigue en la secuencia de hoy' : undefined)}
                        >
                          {MARK_LABEL[t]}
                        </Button>
                      );
                    })}
                  </div>
                )}
                <Button variant="ghost" onClick={reset}>
                  {faceDescriptor ? 'No soy yo' : 'Cancelar'}
                </Button>
              </section>
            )}

            {done && (
              <section
                role={done.tone === 'error' ? 'alert' : 'status'}
                className={`flex items-start gap-3 rounded-2xl p-5 ${
                  done.tone === 'ok' ? 'bg-approve/10 text-approve' : done.tone === 'saved' ? 'bg-info-soft text-navy' : 'bg-error/10 text-error'
                }`}
              >
                {done.tone === 'error' ? <XCircle size={26} aria-hidden /> : done.tone === 'saved' ? <HardDriveDownload size={26} aria-hidden /> : <CheckCircle2 size={26} aria-hidden />}
                <div>
                  <p className="text-[18px] font-bold">{done.title}</p>
                  <p className="text-[14px] text-body">{done.detail}</p>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
