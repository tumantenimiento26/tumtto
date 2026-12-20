// Excel con la marca de Tumantenimiento (exceljs, cargado solo al usarlo): reportes con fórmulas
// vivas, plantillas de importación y el archivo con errores. Guía de hojas de cálculo §2–§3.
import type { Workbook, Worksheet } from 'exceljs';

import { cellText, type ImportField, type ImportSpec } from './hrImport';
import { parseCsv } from './csv';

const C = {
  navy: 'FF0E2C56',
  primary: 'FF0A6BCF',
  cyan: 'FF18C1FF',
  head: 'FF0E2C56',
  headStrong: 'FF0A6BCF',
  band: 'FFF4F7FB',
  muted: 'FF5B6B82',
  line: 'FFDCE3EC',
  err: 'FFB42318',
  errTint: 'FFFDE8E6',
  white: 'FFFFFFFF',
} as const;
const BRAND = 'Tumantenimiento';
/** Filas de la banda de marca; los encabezados van debajo. */
const BAND_ROWS = 4;
const solid = (argb: string) => ({ type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb } });

async function newBook(): Promise<Workbook> {
  const { Workbook } = await import('exceljs');
  const wb = new Workbook();
  wb.creator = BRAND;
  wb.created = new Date();
  return wb;
}

let logoCache: ArrayBuffer | null | undefined;
async function logo(): Promise<ArrayBuffer | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    const r = await fetch('/brand/tm-logo-1024.png');
    logoCache = r.ok ? await r.arrayBuffer() : null;
  } catch {
    logoCache = null;
  }
  return logoCache;
}

/** Filas 1–4: logo, título, detalle y la línea de marca. */
async function band(wb: Workbook, ws: Worksheet, cols: number, title: string, details: string) {
  [40, 22, 16, 4].forEach((h, i) => (ws.getRow(i + 1).height = h));
  const t = ws.getCell(2, 2);
  t.value = title;
  t.font = { size: 15, bold: true, color: { argb: C.navy } };
  const d = ws.getCell(3, 2);
  d.value = details;
  d.font = { size: 10, color: { argb: C.muted } };
  const b = ws.getCell(1, 2);
  b.value = BRAND;
  b.font = { size: 11, bold: true, color: { argb: C.primary } };
  b.alignment = { vertical: 'bottom' };
  for (let c = 1; c <= Math.max(cols, 2); c++) ws.getCell(4, c).fill = solid(C.cyan);
  const png = await logo();
  if (png) {
    const id = wb.addImage({ buffer: png as never, extension: 'png' });
    ws.addImage(id, { tl: { col: 0.1, row: 0.1 }, ext: { width: 48, height: 48 }, editAs: 'oneCell' });
  }
  ws.getColumn(1).width = Math.max(ws.getColumn(1).width ?? 0, 9);
}

function headerRow(ws: Worksheet, row: number, headers: { text: string; strong?: boolean; note?: string }[]) {
  const r = ws.getRow(row);
  headers.forEach((h, i) => {
    const c = r.getCell(i + 1);
    c.value = h.text;
    c.font = { bold: true, color: { argb: C.white } };
    c.fill = solid(h.strong ? C.headStrong : C.head);
    c.alignment = { vertical: 'middle', wrapText: true };
    c.border = { bottom: { style: 'thin', color: { argb: C.line } } };
    if (h.note) c.note = h.note;
  });
  r.height = 22;
}

async function save(wb: Workbook, filename: string) {
  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const colLetter = (n: number) => {
  let s = '';
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};

export type ReportColumn = {
  header: string;
  width?: number;
  /** 'int' suma en el renglón de totales con SUBTOTAL(109); 'count' cuenta con SUBTOTAL(103). */
  total?: 'sum' | 'count';
  numFmt?: string;
};

/**
 * Reporte con la marca: encabezados fijos, filtro, filas alternadas y un renglón de totales con
 * fórmulas vivas (SUBTOTAL sigue al filtro) con su resultado ya calculado.
 */
export async function exportReport(opts: {
  filename: string;
  sheet: string;
  title: string;
  details: string;
  columns: ReportColumn[];
  rows: (string | number | null)[][];
}) {
  const wb = await newBook();
  const ws = wb.addWorksheet(opts.sheet.slice(0, 31).replace(/[[\]:*?/\\]/g, ' '), {
    views: [{ state: 'frozen', ySplit: BAND_ROWS + 1 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  await band(wb, ws, opts.columns.length, opts.title, opts.details);
  const head = BAND_ROWS + 1;
  headerRow(ws, head, opts.columns.map(c => ({ text: c.header })));
  opts.columns.forEach((c, i) => (ws.getColumn(i + 1).width = c.width ?? 16));
  opts.rows.forEach((values, k) => {
    const r = ws.getRow(head + 1 + k);
    values.forEach((v, i) => {
      const cell = r.getCell(i + 1);
      // Nunca se escribe como fórmula un texto que empiece con «=».
      cell.value = typeof v === 'string' && /^[=+\-@]/.test(v) ? `'${v}` : v;
      if (opts.columns[i]?.numFmt) cell.numFmt = opts.columns[i].numFmt!;
      if (k % 2 === 1) cell.fill = solid(C.band);
    });
  });
  const first = head + 1;
  const last = head + opts.rows.length;
  if (opts.rows.length > 0 && opts.columns.some(c => c.total)) {
    const t = ws.getRow(last + 1);
    t.getCell(1).value = 'Total';
    opts.columns.forEach((c, i) => {
      if (!c.total) return;
      const col = colLetter(i + 1);
      const result =
        c.total === 'sum'
          ? opts.rows.reduce((s, r) => s + (typeof r[i] === 'number' ? (r[i] as number) : 0), 0)
          : opts.rows.filter(r => r[i] != null && r[i] !== '').length;
      t.getCell(i + 1).value = {
        formula: `SUBTOTAL(${c.total === 'sum' ? 109 : 103},${col}${first}:${col}${last})`,
        result,
      };
    });
    t.font = { bold: true, color: { argb: C.navy } };
    t.eachCell(c => (c.border = { top: { style: 'thin', color: { argb: C.navy } } }));
  }
  ws.autoFilter = { from: { row: head, column: 1 }, to: { row: head, column: opts.columns.length } };
  wb.calcProperties.fullCalcOnLoad = true;
  await save(wb, opts.filename);
}

/** Plantilla: «Instrucciones» (pasos, diccionario y ejemplos) y «Datos» (sin filas de ejemplo). */
export async function downloadTemplate(spec: ImportSpec, lists: { sites: string[]; departments: string[] }) {
  const wb = await newBook();
  const ins = wb.addWorksheet('Instrucciones');
  await band(wb, ins, 5, `Plantilla: ${spec.title}`, 'Llena la hoja «Datos» y súbela en Recursos humanos › Importar.');
  const steps = [
    '1. Llena una fila por persona en la hoja «Datos». Las columnas con * son obligatorias.',
    '2. No cambies los encabezados. Puedes borrar las columnas que no uses (salvo las obligatorias).',
    '3. Sube el archivo (.xlsx o .csv, hasta 2,000 filas) y revisa la vista previa. No se guarda nada hasta que confirmes.',
    `4. ${spec.rule}`,
  ];
  steps.forEach((s, i) => {
    const c = ins.getCell(BAND_ROWS + 2 + i, 1);
    c.value = s;
    c.alignment = { wrapText: true, vertical: 'top' };
    ins.mergeCells(BAND_ROWS + 2 + i, 1, BAND_ROWS + 2 + i, 5);
    ins.getRow(BAND_ROWS + 2 + i).height = 30;
  });
  const dictAt = BAND_ROWS + 2 + steps.length + 1;
  headerRow(ins, dictAt, [
    { text: 'Columna' },
    { text: 'Obligatoria' },
    { text: 'Formato' },
    { text: 'Valores permitidos' },
    { text: 'Ejemplo' },
  ]);
  spec.fields.forEach((f, i) => {
    const allowed = f.list === 'sites' ? lists.sites : f.list === 'departments' ? lists.departments : [];
    ins.getRow(dictAt + 1 + i).values = [
      f.header,
      f.required ? 'Sí' : 'No',
      f.format,
      allowed.length ? allowed.join(', ') : '—',
      f.example,
    ];
    ins.getRow(dictAt + 1 + i).alignment = { wrapText: true, vertical: 'top' };
  });
  [24, 12, 42, 40, 22].forEach((w, i) => (ins.getColumn(i + 1).width = w));
  const exAt = dictAt + spec.fields.length + 2;
  ins.getCell(exAt, 1).value = 'Ejemplo de cómo se ve una fila (no la copies a «Datos»):';
  ins.getCell(exAt, 1).font = { bold: true, color: { argb: C.navy } };
  headerRow(ins, exAt + 1, spec.fields.map(f => ({ text: f.header + (f.required ? ' *' : '') })));
  ins.getRow(exAt + 2).values = spec.fields.map(f => f.example);

  const ws = wb.addWorksheet('Datos', { views: [{ state: 'frozen', ySplit: BAND_ROWS + 1 }] });
  await band(wb, ws, spec.fields.length, spec.title, 'Una fila por persona. Las columnas con * son obligatorias.');
  const head = BAND_ROWS + 1;
  headerRow(
    ws,
    head,
    spec.fields.map(f => ({ text: f.header + (f.required ? ' *' : ''), strong: f.required, note: f.format })),
  );
  // Listas: escritas en la fórmula si caben en 255 caracteres; si no, en la hoja oculta «Listas».
  let listsWs: Worksheet | null = null;
  const listRef = (values: string[], col: number): string | null => {
    if (values.length === 0) return null;
    const inline = `"${values.map(v => v.replace(/"/g, '')).join(',')}"`;
    if (inline.length <= 255 && !values.some(v => v.includes(','))) return inline;
    listsWs ??= wb.addWorksheet('Listas', { state: 'hidden' });
    values.forEach((v, i) => (listsWs!.getCell(i + 2, col).value = v));
    const L = colLetter(col);
    return `Listas!$${L}$2:$${L}$${values.length + 1}`;
  };
  spec.fields.forEach((f: ImportField, i) => {
    const col = ws.getColumn(i + 1);
    col.width = Math.max(16, f.header.length + 4);
    const values = f.list === 'sites' ? lists.sites : f.list === 'departments' ? lists.departments : [];
    const ref = listRef(values, i + 1);
    for (let r = head + 1; r <= head + 1000; r++) {
      const c = ws.getCell(r, i + 1);
      if (f.kind === 'text') c.numFmt = '@';
      if (f.kind === 'date') c.numFmt = 'dd/mm/yyyy';
      if (ref) c.dataValidation = { type: 'list', allowBlank: true, formulae: [ref], showErrorMessage: true };
    }
  });
  wb.views = [{ x: 0, y: 0, width: 12000, height: 8000, firstSheet: 0, activeTab: 1, visibility: 'visible' }];
  await save(wb, `plantilla-${spec.entity.replace(/_/g, '-')}-v1.xlsx`);
}

/** Archivo leído: una matriz de celdas por fila (índice 0 = fila 1 de Excel) y el libro original. */
export type ReadFile = { name: string; sheet: unknown[][]; xlsx: ArrayBuffer | null; sheetName: string | null };

/** Lee la hoja «Datos» (o la primera) de un .xlsx, o un .csv (UTF-8 o Windows-1252). */
export async function readImportFile(file: File): Promise<ReadFile> {
  const buf = await file.arrayBuffer();
  if (/\.csv$/i.test(file.name)) {
    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch {
      text = new TextDecoder('windows-1252').decode(buf);
    }
    text = text.replace(/^\uFEFF/, '');
    const first = text.split(/\r?\n/, 1)[0] ?? '';
    if ((first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0)) text = text.replace(/;/g, ',');
    return { name: file.name, sheet: parseCsv(text), xlsx: null, sheetName: null };
  }
  const wb = await newBook();
  await wb.xlsx.load(buf);
  const ws = wb.getWorksheet('Datos') ?? wb.worksheets.find(w => w.state !== 'hidden') ?? wb.worksheets[0];
  if (!ws) return { name: file.name, sheet: [], xlsx: buf, sheetName: null };
  const sheet: unknown[][] = [];
  ws.eachRow({ includeEmpty: true }, (row, n) => {
    const vals = (row.values as unknown[]).slice(1);
    sheet[n - 1] = vals;
  });
  for (let i = 0; i < sheet.length; i++) sheet[i] ??= [];
  return { name: file.name, sheet, xlsx: buf, sheetName: ws.name };
}

/** El mismo archivo con una columna «Errores» y las filas con error en rojo, listo para corregir y volver a subir. */
export async function downloadErrorsFile(read: ReadFile, headerRow: number, errors: Map<number, string>) {
  const wb = await newBook();
  let ws: Worksheet | undefined;
  if (read.xlsx) {
    await wb.xlsx.load(read.xlsx);
    ws = (read.sheetName && wb.getWorksheet(read.sheetName)) || wb.worksheets[0];
  }
  if (!ws) {
    ws = wb.addWorksheet('Datos');
    read.sheet.forEach((r, i) => (ws!.getRow(i + 1).values = (r as unknown[]).map(cellText)));
  }
  const head = ws.getRow(headerRow);
  let errCol = 0;
  head.eachCell({ includeEmpty: false }, (c, n) => {
    if (cellText(c.value).toLowerCase() === 'errores') errCol = n;
  });
  if (!errCol) errCol = Math.max(head.cellCount, ws.columnCount) + 1;
  const hc = head.getCell(errCol);
  hc.value = 'Errores';
  hc.font = { bold: true, color: { argb: C.white } };
  hc.fill = solid(C.err);
  ws.getColumn(errCol).width = 60;
  for (let r = headerRow + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const msg = errors.get(r);
    row.getCell(errCol).value = msg ?? null;
    if (msg) {
      for (let c = 1; c < errCol; c++) row.getCell(c).fill = solid(C.errTint);
      row.getCell(errCol).font = { color: { argb: C.err } };
    }
  }
  await save(wb, read.name.replace(/\.(xlsx|csv)$/i, '') + '-con-errores.xlsx');
}
