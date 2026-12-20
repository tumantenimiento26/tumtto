'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, LogOut, MapPin, MapPinOff, Search, XCircle } from 'lucide-react';

import { Button, Input, Select, Spinner } from '@/components/ds';
import { BrandMark } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { call, type Lookup, type MyAccount, type SiteNearby } from '@/lib/data/hr';
import { MARK_LABEL, MARK_TYPES, distanceText, kioskGate, type MarkType, type Reading } from '@/lib/attendance';

type Done = { ok: boolean; title: string; detail: string };

/**
 * Checador de kiosco (cuenta `checador`) o de staff con «Entradas y salidas» editar. Un lugar con
 * pin exige la ubicación del dispositivo dentro del radio: si no, los botones quedan deshabilitados.
 */
export default function ChecadorPage() {
  const router = useRouter();
  const { session, loading, signOut } = useAuth();
  const [account, setAccount] = useState<MyAccount | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [sites, setSites] = useState<SiteNearby[]>([]);
  const [siteId, setSiteId] = useState<string | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [locating, setLocating] = useState(true);
  const [number, setNumber] = useState('');
  const [person, setPerson] = useState<Lookup | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [now, setNow] = useState(() => new Date());
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Lugares que esta sesión puede usar, con distancia y si está dentro, para la lectura actual.
  const key = reading ? `${reading.lat.toFixed(5)},${reading.lng.toFixed(5)},${Math.round(reading.accuracy ?? 0)}` : 'none';
  useEffect(() => {
    if (!account?.can_mark) return;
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
  }, [account, key]);

  const site = useMemo(() => sites.find(s => s.work_site_id === siteId) ?? null, [sites, siteId]);
  const gate = kioskGate(site, reading, locating);

  const reset = useCallback(() => {
    setPerson(null);
    setNumber('');
    setLookupError(null);
    inputRef.current?.focus();
  }, []);

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    if (!siteId || !number.trim()) return;
    setBusy('lookup');
    setDone(null);
    const r = await call<'attendance_lookup', Lookup>('attendance_lookup', { p_site: siteId, p_number: number.trim() });
    setBusy(null);
    if (r.ok) {
      setPerson(r.data);
      setLookupError(null);
    } else {
      setPerson(null);
      setLookupError(r.message);
    }
  }

  async function mark(type: MarkType) {
    if (!siteId || !person) return;
    setBusy(type);
    const r = await call<'attendance_mark', { type: string; time: string; full_name: string; work_site: string; distance_m: number | null }>(
      'attendance_mark',
      {
        p_site: siteId,
        p_number: person.employee_number,
        p_type: type,
        p_client_uuid: crypto.randomUUID(),
        p_lat: reading?.lat,
        p_lng: reading?.lng,
        p_accuracy: reading?.accuracy ?? undefined,
      },
    );
    setBusy(null);
    if (r.ok) {
      setDone({
        ok: true,
        title: `${MARK_LABEL[type]} registrada`,
        detail: `${r.data.full_name} · ${r.data.time} · ${r.data.work_site}`,
      });
      reset();
      setTimeout(() => setDone(d => (d?.ok ? null : d)), 6000);
    } else setDone({ ok: false, title: 'No se registró', detail: r.message });
  }

  if (loading || (!account && !accountError))
    return (
      <main className="grid min-h-dvh place-items-center bg-page">
        <Spinner size={28} />
      </main>
    );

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
              {lookupError && <p role="alert" className="text-[14px] text-error">{lookupError}</p>}
            </form>

            {person && (
              <section className="grid gap-4 rounded-2xl border border-line bg-card p-5" aria-label="Persona">
                <div>
                  <p className="font-display text-[22px] font-bold text-navy">{person.full_name}</p>
                  <p className="text-[13px] text-muted">
                    No. {person.employee_number}
                    {person.position ? ` · ${person.position}` : ''}
                  </p>
                  <p className="mt-2 text-[13px] text-body">
                    {person.marks.length === 0
                      ? 'Hoy todavía no checa.'
                      : 'Hoy: ' + person.marks.map(m => `${MARK_LABEL[m.type as MarkType] ?? m.type} ${m.time}`).join(' · ')}
                  </p>
                  {person.has_face && (
                    <p className="mt-2 text-[13px] text-warning-ink">
                      Esta persona tiene rostro dado de alta: checa con la cámara en la app o pide una checada manual.
                    </p>
                  )}
                </div>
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
                        onClick={() => void mark(t)}
                        title={!gate.ok ? gate.message : !allowed ? 'No sigue en la secuencia de hoy' : undefined}
                      >
                        {MARK_LABEL[t]}
                      </Button>
                    );
                  })}
                </div>
                <Button variant="ghost" onClick={reset}>
                  Cancelar
                </Button>
              </section>
            )}

            {done && (
              <section
                role={done.ok ? 'status' : 'alert'}
                className={`flex items-start gap-3 rounded-2xl p-5 ${done.ok ? 'bg-approve/10 text-approve' : 'bg-error/10 text-error'}`}
              >
                {done.ok ? <CheckCircle2 size={26} aria-hidden /> : <XCircle size={26} aria-hidden />}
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
