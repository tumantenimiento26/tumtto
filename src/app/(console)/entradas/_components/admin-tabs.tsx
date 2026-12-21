'use client';

import { useCallback, useEffect, useState } from 'react';
import { MapPin, MonitorSmartphone, Pencil, Plus } from 'lucide-react';

import {
  Badge,
  Button,
  Card,
  Checkbox,
  DataTable,
  EmptyState,
  Field,
  Input,
  ListCard,
  Select,
  Sheet,
  Toggle,
  toast,
  type DataColumn,
} from '@/components/ds';
import { useAuth } from '@/lib/auth';
import { mapsUrl, parseLatLng, todayMx } from '@/lib/attendance';
import {
  call,
  createKioskAccount,
  fetchSettings,
  type HrSettings,
  type KioskAccount,
  type WorkSite,
} from '@/lib/data/hr';

// ── Lugares ───────────────────────────────────────────────────────────────────
export function SitesTab({ sites, onSaved }: { sites: WorkSite[]; onSaved: () => void }) {
  const [editing, setEditing] = useState<WorkSite | 'new' | null>(null);
  const cols: DataColumn<WorkSite>[] = [
    {
      key: 'name',
      header: 'Lugar',
      sortValue: s => s.name,
      render: s => (
        <span>
          <span className="block font-semibold text-navy">{s.name}</span>
          {s.address && <span className="text-[12px] text-muted">{s.address}</span>}
        </span>
      ),
    },
    {
      key: 'pin',
      header: 'Pin',
      render: s =>
        s.lat != null && s.lng != null ? (
          <a href={mapsUrl(s.lat, s.lng)} target="_blank" rel="noreferrer" className="font-mono text-[12.5px] text-primary hover:underline">
            {s.lat.toFixed(5)}, {s.lng.toFixed(5)}
          </a>
        ) : (
          <span className="text-[12.5px] text-muted">Sin pin: se checa desde cualquier lugar</span>
        ),
    },
    { key: 'radius', header: 'Radio', render: s => (s.lat == null ? '—' : s.checador_radius_m != null ? `${s.checador_radius_m} m` : 'General') },
    {
      key: 'auto',
      header: 'Faltas automáticas',
      hideOnMobile: true,
      render: s => (s.auto_absences_from ? `Desde ${s.auto_absences_from}` : <span className="text-muted">Apagadas</span>),
    },
    { key: 'active', header: 'Estado', render: s => <Badge tone={s.is_active ? 'success' : 'neutral'}>{s.is_active ? 'Activo' : 'Inactivo'}</Badge> },
  ];
  return (
    <>
      <div className="mb-3 flex justify-end">
        <Button icon={Plus} onClick={() => setEditing('new')}>
          Nuevo lugar
        </Button>
      </div>
      <ListCard>
        <DataTable
          rows={sites}
          columns={cols}
          rowKey={s => s.id}
          onRowClick={s => setEditing(s)}
          rowMenu={s => [{ label: 'Editar', icon: Pencil, onSelect: () => setEditing(s) }]}
          empty={<EmptyState icon={MapPin} title="Sin lugares" description="Da de alta la oficina, la bodega o la base donde se checa." compact />}
        />
      </ListCard>
      {editing && (
        <SiteSheet
          site={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onSaved();
          }}
        />
      )}
    </>
  );
}

function SiteSheet({ site, onClose, onSaved }: { site: WorkSite | null; onClose: () => void; onSaved: () => void }) {
  const { canEdit } = useAuth();
  const [name, setName] = useState(site?.name ?? '');
  const [address, setAddress] = useState(site?.address ?? '');
  const [coords, setCoords] = useState(site?.lat != null && site?.lng != null ? `${site.lat}, ${site.lng}` : '');
  const [radius, setRadius] = useState(site?.checador_radius_m != null ? String(site.checador_radius_m) : '');
  const [active, setActive] = useState(site?.is_active ?? true);
  const [auto, setAuto] = useState(site?.auto_absences_from ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pin = coords.trim() ? parseLatLng(coords) : null;

  async function save() {
    if (coords.trim() && !pin) return setError('Escribe las coordenadas como «20.673600, -103.369100» (las copias de Google Maps).');
    setBusy(true);
    const r = await call('admin_work_site_save', {
      p_id: site?.id ?? (null as unknown as string),
      p_name: name,
      p_address: address || undefined,
      p_lat: pin?.lat,
      p_lng: pin?.lng,
      p_radius_m: radius.trim() ? Number(radius) : undefined,
      p_is_active: active,
    });
    if (r.ok && canEdit('rh') && (auto || null) !== (site?.auto_absences_from ?? null)) {
      const a = await call('hr_site_auto_absences', { p_work_site_id: r.data.id, p_from: (auto || null) as unknown as string });
      if (!a.ok) {
        setBusy(false);
        return setError(a.message);
      }
    }
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(site ? 'Lugar actualizado' : 'Lugar creado');
    onSaved();
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={site ? site.name : 'Nuevo lugar'}
      kicker="Lugar de trabajo"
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
        <Input label="Nombre" required value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Oficina" />
        <Input label="Dirección" value={address} onChange={e => setAddress(e.target.value)} />
        <Input
          label="Pin (latitud, longitud)"
          value={coords}
          onChange={e => setCoords(e.target.value)}
          placeholder="20.673600, -103.369100"
          hint="Vacío = sin pin: se checa sin ubicación. Con pin, solo dentro del radio."
          error={coords.trim() && !pin ? 'Formato: latitud, longitud' : null}
        />
        {pin && (
          <a href={mapsUrl(pin.lat, pin.lng)} target="_blank" rel="noreferrer" className="-mt-2 text-[12.5px] text-primary hover:underline">
            Ver el pin en el mapa
          </a>
        )}
        <Input
          label="Radio (metros)"
          type="number"
          min={10}
          max={5000}
          value={radius}
          onChange={e => setRadius(e.target.value)}
          hint="Vacío = el radio general de Ajustes."
          disabled={!pin}
        />
        {canEdit('rh') && (
          <Input
            label="Faltas automáticas desde"
            type="date"
            value={auto}
            max={todayMx()}
            onChange={e => setAuto(e.target.value)}
            hint="Vacío = apagadas. Cada mañana se registra falta a quien no checó un día laborable."
            disabled={!site}
          />
        )}
        <Toggle checked={active} onChange={setActive} label="Activo" />
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Sheet>
  );
}

// ── Checadores (cuentas de kiosco) ────────────────────────────────────────────
export function KiosksTab({ sites }: { sites: WorkSite[] }) {
  const [rows, setRows] = useState<KioskAccount[] | null>(null);
  const [editing, setEditing] = useState<KioskAccount | 'new' | null>(null);
  const load = useCallback(() => void call('admin_checador_accounts').then(r => setRows(r.ok ? r.data : [])), []);
  useEffect(load, [load]);
  const cols: DataColumn<KioskAccount>[] = [
    {
      key: 'name',
      header: 'Cuenta',
      sortValue: a => a.full_name,
      render: a => (
        <span>
          <span className="block font-semibold text-navy">{a.full_name}</span>
          <span className="text-[12px] text-muted">{a.email}</span>
        </span>
      ),
    },
    { key: 'site', header: 'Lugar', render: a => (a.all_sites ? 'Todos los lugares' : (a.work_site ?? <span className="text-error">Sin lugar</span>)) },
    { key: 'status', header: 'Estado', render: a => <Badge tone={a.status === 'active' ? 'success' : 'neutral'}>{a.status === 'active' ? 'Activa' : 'Suspendida'}</Badge> },
  ];
  return (
    <>
      <Card className="mb-3" padded>
        <p className="text-[13px] text-body">
          Una cuenta de checador solo abre el checador de su lugar: no ve la consola ni datos de clientes o técnicos. Entra en
          esta misma página con su correo y contraseña.
        </p>
      </Card>
      <div className="mb-3 flex justify-end">
        <Button icon={Plus} onClick={() => setEditing('new')}>
          Nueva cuenta de checador
        </Button>
      </div>
      <ListCard>
        <DataTable
          rows={rows ?? []}
          loading={rows === null}
          columns={cols}
          rowKey={a => a.profile_id}
          onRowClick={a => setEditing(a)}
          empty={<EmptyState icon={MonitorSmartphone} title="Sin checadores" description="Crea una cuenta para la tableta o computadora de cada lugar." compact />}
        />
      </ListCard>
      {editing && (
        <KioskSheet
          account={editing === 'new' ? null : editing}
          sites={sites}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

function KioskSheet({ account, sites, onClose, onSaved }: { account: KioskAccount | null; sites: WorkSite[]; onClose: () => void; onSaved: () => void }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [site, setSite] = useState<string | null>(account?.work_site_id ?? null);
  const [all, setAll] = useState(account?.all_sites ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    const r = account
      ? await call('admin_checador_account_save', { p_profile_id: account.profile_id, p_work_site_id: (all ? null : site) as string, p_all_sites: all })
      : await createKioskAccount({ email, full_name: name, password, work_site_id: all ? null : site, all_sites: all });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    toast.success(account ? 'Checador actualizado' : 'Cuenta de checador creada');
    onSaved();
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={account ? account.full_name : 'Nueva cuenta de checador'}
      kicker="Checador"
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
        {!account && (
          <>
            <Input label="Nombre de la cuenta" required value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Checador Oficina" />
            <Input label="Correo" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="off" />
            <Input
              label="Contraseña"
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              hint="Al menos 10 caracteres, con letras y números."
            />
          </>
        )}
        <Field label="Lugar" required={!all}>
          <Select
            aria-label="Lugar"
            value={site}
            onChange={setSite}
            disabled={all}
            placeholder="Elige el lugar"
            options={sites.filter(s => s.is_active).map(s => ({ value: s.id, label: s.name }))}
          />
        </Field>
        <Checkbox checked={all} onChange={setAll} label="Puede checar en todos los lugares (elige el lugar en cada turno)" />
        {error && <p role="alert" className="text-[13px] text-error">{error}</p>}
      </div>
    </Sheet>
  );
}

// ── Ajustes ──────────────────────────────────────────────────────────────────
export function SettingsTab() {
  const [s, setS] = useState<HrSettings | null>(null);
  const [f, setF] = useState({ radius: '', match: '', identify: '', margin: '', terms: '' });
  const [self, setSelf] = useState(false);
  const [busy, setBusy] = useState(false);
  const fill = (x: HrSettings | null) => {
    setS(x);
    if (!x) return;
    setF({
      radius: String(x.checador_radius_m),
      match: String(x.face_match_threshold),
      identify: String(x.face_identify_threshold),
      margin: String(x.face_identify_margin),
      terms: x.consent_terms_version,
    });
    setSelf(x.self_check_enabled);
  };
  useEffect(() => void fetchSettings().then(fill), []);
  if (!s) return null;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(x => ({ ...x, [k]: e.target.value }));
  async function save() {
    setBusy(true);
    const r = await call('hr_settings_save', {
      p_checador_radius_m: Number(f.radius),
      p_face_match_threshold: Number(f.match),
      p_face_identify_threshold: Number(f.identify),
      p_face_identify_margin: Number(f.margin),
      p_consent_terms_version: f.terms.trim(),
      p_self_check_enabled: self,
      // Se manda el valor actual: este formulario no cambia la caducidad de vacaciones (Recursos humanos › Políticas).
      p_vacation_expiry_months: s!.vacation_expiry_months as number,
    });
    setBusy(false);
    if (r.ok) {
      fill(r.data);
      toast.success('Ajustes guardados');
    } else toast.error('No se guardó', r.message);
  }
  return (
    <Card padded className="grid max-w-xl gap-5">
      <Input
        label="Radio general (metros)"
        type="number"
        min={10}
        max={5000}
        value={f.radius}
        onChange={set('radius')}
        hint="Para los lugares con pin que no tienen radio propio."
      />
      <div>
        <Toggle checked={self} onChange={setSelf} label="Checar desde el teléfono del técnico" />
        <p className="mt-1 text-[12.5px] text-muted">
          Apagado: solo se checa en los checadores de cada lugar. Encendido: el técnico interno ligado a su ficha puede checar desde
          la app, solo dentro del radio de un lugar con pin.
        </p>
      </div>
      <fieldset className="grid gap-4">
        <legend className="mb-1 text-[13px] font-semibold text-navy">Rostro</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Parecido para checar" type="number" step="0.01" min={0.3} max={0.95} value={f.match} onChange={set('match')} hint="0.3 a 0.95" />
          <Input label="Parecido para reconocer" type="number" step="0.01" min={0.3} max={0.95} value={f.identify} onChange={set('identify')} hint="0.3 a 0.95" />
          <Input label="Margen entre dos" type="number" step="0.01" min={0} max={0.3} value={f.margin} onChange={set('margin')} hint="0 a 0.3" />
        </div>
        <p className="text-[12.5px] text-muted">
          «Para checar» compara el rostro con el de su número; «para reconocer» busca a quién se parece sin número. Si dos personas
          quedan dentro del margen, el checador pide elegir. Súbelos si se confunden; bájalos si no reconoce a nadie.
        </p>
        <Input
          label="Versión de los términos del rostro"
          value={f.terms}
          maxLength={40}
          onChange={set('terms')}
          hint="Cámbiala cuando cambie el texto que se firma: cada firma guarda la versión que aceptó."
        />
      </fieldset>
      <div className="flex justify-end">
        <Button onClick={() => void save()} loading={busy}>
          Guardar
        </Button>
      </div>
    </Card>
  );
}
