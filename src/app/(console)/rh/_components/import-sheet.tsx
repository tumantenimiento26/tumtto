'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';

import { Badge, Button, Checkbox, Segmented, Sheet, toast } from '@/components/ds';
import { call, fetchCatalog, fetchSites, type ImportResult } from '@/lib/data/hr';
import { IMPORT_SPECS, MAX_IMPORT_ROWS, errorsByRow, parseSheet, type ImportEntity, type ParsedSheet } from '@/lib/hrImport';
import type { ReadFile } from '@/lib/xlsx';

/** Importar personas o saldo inicial: instrucciones, plantilla, vista previa con error por fila y todo o nada. */
export function ImportSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [entity, setEntity] = useState<ImportEntity>('personas');
  const spec = IMPORT_SPECS[entity];
  const [lists, setLists] = useState<{ sites: string[]; departments: string[] }>({ sites: [], departments: [] });
  const [file, setFile] = useState<ReadFile | null>(null);
  const [parsed, setParsed] = useState<ParsedSheet | null>(null);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [onlyErrors, setOnlyErrors] = useState(false);
  const [busy, setBusy] = useState<'read' | 'apply' | 'template' | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    void Promise.all([fetchSites(), fetchCatalog('department')]).then(([s, d]) =>
      setLists({ sites: (s ?? []).filter(x => x.is_active).map(x => x.name), departments: (d ?? []).map(x => x.name) }),
    );
  }, [open]);

  const reset = () => {
    setFile(null);
    setParsed(null);
    setPreview(null);
    setProblem(null);
  };
  useEffect(reset, [entity]);

  const run = (rows: ParsedSheet['rows'], validateOnly: boolean) =>
    entity === 'personas'
      ? call<'hr_employees_import', ImportResult>('hr_employees_import', { p_rows: rows, p_validate_only: validateOnly })
      : call<'hr_initial_balance_apply', ImportResult>('hr_initial_balance_apply', { p_rows: rows, p_validate_only: validateOnly });

  async function pick(f: File | undefined) {
    if (!f) return;
    reset();
    setBusy('read');
    try {
      const { readImportFile } = await import('@/lib/xlsx');
      const read = await readImportFile(f);
      const p = parseSheet(read.sheet, spec);
      setFile(read);
      setParsed(p);
      if (p.missing.length) return setProblem(`Faltan columnas obligatorias: ${p.missing.join(', ')}. Usa la plantilla.`);
      if (p.tooMany) return setProblem(`El archivo trae ${p.rows.length.toLocaleString('es-MX')} filas; el máximo es ${MAX_IMPORT_ROWS.toLocaleString('es-MX')}. Divídelo en partes.`);
      if (!p.rows.length) return setProblem('El archivo no trae filas con datos.');
      const r = await run(p.rows, true);
      if (!r.ok) return setProblem(r.message);
      setPreview(r.data);
    } catch {
      setProblem('No pudimos leer el archivo. Guárdalo como .xlsx o .csv e inténtalo otra vez.');
    } finally {
      setBusy(null);
    }
  }

  async function apply() {
    if (!parsed) return;
    setBusy('apply');
    const r = await run(parsed.rows, false);
    setBusy(null);
    if (!r.ok) return setProblem(r.message);
    if (r.data.errors.length) {
      setPreview(r.data);
      return setProblem('Cambió algo desde la vista previa: revisa los errores. No se guardó nada.');
    }
    toast.success(`Importación lista: ${r.data.applied} ${r.data.applied === 1 ? 'fila guardada' : 'filas guardadas'}`);
    reset();
    onDone();
    onClose();
  }

  const errs = useMemo(() => errorsByRow(preview?.errors ?? []), [preview]);
  const shown = (parsed?.rows ?? []).filter(r => !onlyErrors || errs.has(r.row as number)).slice(0, 300);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Importar desde Excel"
      kicker="Recursos humanos"
      width={760}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button
            icon={Upload}
            onClick={() => void apply()}
            loading={busy === 'apply'}
            disabled={!preview || preview.errors.length > 0 || busy !== null}
          >
            Importar
          </Button>
        </div>
      }
    >
      <div className="grid gap-5">
        <Segmented
          aria-label="Qué importar"
          value={entity}
          onChange={setEntity}
          options={[
            { value: 'personas', label: 'Personas' },
            { value: 'saldo_inicial', label: 'Saldo inicial de vacaciones' },
          ]}
        />
        <section className="rounded-xl border border-line bg-panel p-4 text-[13.5px] text-body">
          <p className="font-semibold text-navy">Cómo importar {spec.title.toLowerCase()}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Descarga la plantilla y llena una fila por persona. Las columnas con * son obligatorias.</li>
            <li>Sube el archivo (.xlsx o .csv, hasta 2,000 filas).</li>
            <li>Revisa la vista previa. No se guarda nada hasta que confirmes, y si hay un error no se guarda ninguna fila.</li>
          </ol>
          <p className="mt-2">{spec.rule}</p>
          <p className="mt-2 text-muted">
            Obligatorias: {spec.fields.filter(f => f.required).map(f => f.header).join(', ')}. Otras:{' '}
            {spec.fields.filter(f => !f.required).map(f => f.header).join(', ') || '—'}.
          </p>
          <Button
            className="mt-3"
            variant="secondary"
            size="sm"
            icon={FileSpreadsheet}
            loading={busy === 'template'}
            onClick={async () => {
              setBusy('template');
              const { downloadTemplate } = await import('@/lib/xlsx');
              await downloadTemplate(spec, lists);
              setBusy(null);
            }}
          >
            Descargar plantilla
          </Button>
        </section>

        <label className="grid cursor-pointer place-items-center gap-2 rounded-xl border-2 border-dashed border-line p-6 text-center text-[13.5px] text-muted hover:border-primary">
          <Upload size={22} aria-hidden />
          <span>{busy === 'read' ? 'Leyendo…' : file ? file.name : 'Elige el archivo .xlsx o .csv'}</span>
          <input
            type="file"
            accept=".xlsx,.csv"
            className="sr-only"
            aria-label="Archivo a importar"
            onChange={e => {
              void pick(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>

        {problem && <p role="alert" className="text-[13.5px] text-error">{problem}</p>}
        {parsed?.unknown.length ? (
          <p className="text-[12.5px] text-warning-ink">Columnas que no se usan: {parsed.unknown.join(', ')}.</p>
        ) : null}

        {preview && parsed && (
          <section className="grid gap-3" aria-label="Vista previa">
            <div className="flex flex-wrap items-center gap-2">
              {entity === 'personas' ? (
                <>
                  <Badge tone="success">{preview.new ?? 0} nuevas</Badge>
                  <Badge tone="info">{preview.updated ?? 0} por actualizar</Badge>
                  <Badge tone="neutral">{preview.unchanged ?? 0} sin cambios</Badge>
                </>
              ) : (
                <Badge tone="success">{preview.valid ?? 0} válidas</Badge>
              )}
              <Badge tone={preview.errors.length ? 'danger' : 'neutral'}>{errs.size} con errores</Badge>
              <div className="ml-auto flex items-center gap-3">
                <Checkbox checked={onlyErrors} onChange={setOnlyErrors} label="Solo errores" />
                {errs.size > 0 && file && parsed.headerRow && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Download}
                    onClick={async () => {
                      const { downloadErrorsFile } = await import('@/lib/xlsx');
                      await downloadErrorsFile(file, parsed.headerRow!, errs);
                    }}
                  >
                    Descargar archivo con errores
                  </Button>
                )}
              </div>
            </div>
            <div className="max-h-[380px] overflow-auto rounded-xl border border-line">
              <table className="w-full text-[12.5px]">
                <thead className="sticky top-0 bg-panel text-left text-muted">
                  <tr>
                    <th className="px-2 py-1.5">Fila</th>
                    {spec.fields.map(f => (
                      <th key={f.key} className="px-2 py-1.5">
                        {f.header}
                      </th>
                    ))}
                    <th className="px-2 py-1.5">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(r => {
                    const e = errs.get(r.row as number);
                    return (
                      <tr key={r.row} className={e ? 'bg-error/10' : 'border-t border-line'}>
                        <td className="px-2 py-1 font-mono">{r.row}</td>
                        {spec.fields.map(f => (
                          <td key={f.key} className="px-2 py-1">
                            {String(r[f.key] ?? '')}
                          </td>
                        ))}
                        <td className="px-2 py-1 text-error">{e ?? ''}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {parsed.rows.length > shown.length && (
              <p className="text-[12px] text-muted">Se muestran {shown.length} de {parsed.rows.length} filas.</p>
            )}
          </section>
        )}
      </div>
    </Sheet>
  );
}
