// Importaciones de RRHH: especificación de columnas, búsqueda de encabezados y lectura de celdas
// (guía de hojas de cálculo §3). Puro: sin exceljs ni Supabase; el servidor valida otra vez.
import { normalizeHeader } from './csv';

export type ImportField = {
  key: string;
  header: string;
  required: boolean;
  aliases: string[];
  kind: 'text' | 'date' | 'number';
  /** Formato, en llano, para la nota del encabezado y el diccionario. */
  format: string;
  example: string;
  /** Lista desplegable de la plantilla (valores del catálogo). */
  list?: 'sites' | 'departments';
};

export type ImportEntity = 'personas' | 'saldo_inicial';

export type ImportSpec = {
  entity: ImportEntity;
  title: string;
  /** Qué pasa con los repetidos, para «Cómo funciona». */
  rule: string;
  fields: ImportField[];
};

export const MAX_IMPORT_ROWS = 2000;

export const IMPORT_SPECS: Record<ImportEntity, ImportSpec> = {
  personas: {
    entity: 'personas',
    title: 'Personas',
    rule: 'Si el número de empleado ya existe, se actualizan sus datos (las celdas vacías no borran nada). Si no existe o viene vacío, se da de alta con el siguiente número libre.',
    fields: [
      {
        key: 'employee_number',
        header: 'Número de empleado',
        required: false,
        aliases: ['numero', 'no_empleado', 'num_empleado', 'numero_empleado', 'gafete', 'clave'],
        kind: 'text',
        format: 'Texto: letras y números, hasta 12. Vacío = el siguiente libre',
        example: '1004',
      },
      {
        key: 'full_name',
        header: 'Nombre completo',
        required: true,
        aliases: ['nombre', 'empleado', 'persona'],
        kind: 'text',
        format: 'Texto. Obligatorio para altas',
        example: 'Laura Méndez Ruiz',
      },
      {
        key: 'position',
        header: 'Puesto',
        required: false,
        aliases: ['cargo'],
        kind: 'text',
        format: 'Texto',
        example: 'Técnico de campo',
      },
      {
        key: 'work_site',
        header: 'Lugar de trabajo',
        required: false,
        aliases: ['lugar', 'sitio', 'sede', 'base'],
        kind: 'text',
        format: 'Uno de la lista (Entradas y salidas › Lugares)',
        example: 'Oficina',
        list: 'sites',
      },
      {
        key: 'department',
        header: 'Departamento',
        required: false,
        aliases: ['area', 'área'],
        kind: 'text',
        format: 'Uno de la lista (Recursos humanos › Catálogos)',
        example: 'Operación en campo',
        list: 'departments',
      },
      {
        key: 'hire_date',
        header: 'Fecha de ingreso',
        required: false,
        aliases: ['ingreso', 'fecha_ingreso', 'alta', 'fecha_alta', 'antiguedad'],
        kind: 'date',
        format: 'Fecha dd/mm/aaaa, no futura',
        example: '15/01/2024',
      },
    ],
  },
  saldo_inicial: {
    entity: 'saldo_inicial',
    title: 'Saldo inicial de vacaciones',
    rule: 'Una vez por persona: registra los días de vacaciones que ya tomó antes de usar el sistema. Si la persona ya tiene saldo inicial, la fila se rechaza.',
    fields: [
      {
        key: 'employee_number',
        header: 'Número de empleado',
        required: true,
        aliases: ['numero', 'no_empleado', 'num_empleado', 'numero_empleado', 'gafete', 'clave'],
        kind: 'text',
        format: 'Texto: el número de una persona activa',
        example: '1001',
      },
      {
        key: 'days_taken',
        header: 'Días ya tomados',
        required: true,
        aliases: ['dias', 'dias_tomados', 'tomados'],
        kind: 'number',
        format: 'Número entero de 1 a 365',
        example: '6',
      },
    ],
  },
};

/** Celda de exceljs (o texto de CSV) → texto llano. Fórmula → su resultado; fecha → AAAA-MM-DD (UTC). */
export function cellText(v: unknown): string {
  if (v == null) return '';
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : v.toISOString().slice(0, 10);
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if ('result' in o) return cellText(o.result);
    if ('formula' in o || 'sharedFormula' in o) return '';
    if (Array.isArray(o.richText))
      return (o.richText as { text?: string }[]).map(t => t.text ?? '').join('').trim();
    if ('text' in o) return cellText(o.text);
  }
  return String(v).trim();
}

const headerKey = (h: string) => normalizeHeader(h.replace(/\*/g, ''));

/** Índice de columna → campo, columnas desconocidas y obligatorias que faltan. */
export function matchHeaders(head: unknown[], fields: ImportField[]) {
  const byKey = new Map<string, ImportField>();
  for (const f of fields) {
    byKey.set(headerKey(f.header), f);
    for (const a of f.aliases) byKey.set(headerKey(a), f);
  }
  const map = new Map<number, ImportField>();
  const unknown: string[] = [];
  head.forEach((cell, i) => {
    const text = cellText(cell);
    // La columna «Errores» del archivo con errores se ignora al volver a subirlo.
    if (!text || headerKey(text) === 'errores') return;
    const f = byKey.get(headerKey(text));
    if (f && ![...map.values()].includes(f)) map.set(i, f);
    else unknown.push(text);
  });
  const found = new Set(map.values());
  const missing = fields.filter(f => f.required && !found.has(f)).map(f => f.header);
  return { map, unknown, missing };
}

/** Excel serial (días desde 1899-12-30) o texto dd/mm/aaaa → AAAA-MM-DD. Lo demás se manda tal cual. */
export function normDate(raw: unknown): string {
  if (raw instanceof Date) return cellText(raw);
  if (typeof raw === 'number' && raw > 20000 && raw < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(raw) * 86400000);
    return d.toISOString().slice(0, 10);
  }
  const t = cellText(raw);
  const m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return t;
}

export type ParsedSheet = {
  /** Fila de Excel (1 = primera) de los encabezados; null si no se encontró. */
  headerRow: number | null;
  rows: Record<string, string | number>[];
  empty: number;
  unknown: string[];
  missing: string[];
  tooMany: boolean;
};

/**
 * Busca los encabezados en las primeras 15 filas (la plantilla trae la banda de marca arriba) y
 * arma una fila por renglón con su número de Excel (`row`). Las filas vacías se cuentan aparte.
 */
export function parseSheet(sheet: unknown[][], spec: ImportSpec): ParsedSheet {
  let best: { at: number; m: ReturnType<typeof matchHeaders> } | null = null;
  for (let r = 0; r < Math.min(15, sheet.length); r++) {
    const m = matchHeaders(sheet[r] ?? [], spec.fields);
    if (m.map.size > 0 && (!best || m.map.size > best.m.map.size)) best = { at: r, m };
    if (best && best.m.missing.length === 0 && best.m.map.size === spec.fields.length) break;
  }
  if (!best)
    return {
      headerRow: null,
      rows: [],
      empty: 0,
      unknown: [],
      missing: spec.fields.filter(f => f.required).map(f => f.header),
      tooMany: false,
    };
  const rows: Record<string, string | number>[] = [];
  let empty = 0;
  for (let r = best.at + 1; r < sheet.length; r++) {
    const line = sheet[r] ?? [];
    const out: Record<string, string | number> = { row: r + 1 };
    let any = false;
    for (const [i, f] of best.m.map) {
      const v = f.kind === 'date' ? normDate(line[i]) : cellText(line[i]);
      if (v !== '') any = true;
      out[f.key] = v;
    }
    if (any) rows.push(out);
    else empty++;
  }
  // Las vacías al final (formato puesto en 1,000 filas) no cuentan.
  let trailing = 0;
  for (let r = sheet.length - 1; r > best.at; r--) {
    const line = sheet[r] ?? [];
    if ([...best.m.map.keys()].some(i => cellText(line[i]) !== '')) break;
    trailing++;
  }
  return {
    headerRow: best.at + 1,
    rows,
    empty: empty - trailing,
    unknown: best.m.unknown,
    missing: best.m.missing,
    tooMany: rows.length > MAX_IMPORT_ROWS,
  };
}

export type ImportError = { row: number; employee_number?: string | null; error: string; message: string };

/** Fila de Excel → mensajes (varias por fila si el servidor manda más de uno). */
export function errorsByRow(errors: ImportError[]): Map<number, string> {
  const m = new Map<number, string>();
  for (const e of errors) m.set(e.row, m.has(e.row) ? `${m.get(e.row)}; ${e.message}` : e.message);
  return m;
}
