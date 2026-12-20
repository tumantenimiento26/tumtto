// Almacén de la cola sin conexión en IndexedDB (`tumtto-checador` › `queue`, llave `client_uuid`, índice por `site`).
// Solo guarda `QueueItem`: nunca el descriptor ni una imagen. Sin IndexedDB (modo privado de algunos navegadores)
// `open()` falla y la pantalla lo dice: sin dónde guardar no se promete «guardada en este equipo».
import type { QueueItem, QueueStore } from './kioskQueue';

let opened: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opened ??= new Promise<IDBDatabase>((ok, fail) => {
    if (typeof indexedDB === 'undefined') return fail(new Error('Este navegador no puede guardar las checadas en el equipo.'));
    const req = indexedDB.open('tumtto-checador', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('queue', { keyPath: 'client_uuid' }).createIndex('site', 'site');
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error ?? new Error('No se pudo abrir el almacén de checadas del equipo.'));
  }).catch(e => {
    opened = null;
    throw e;
  });
  return opened;
}

async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((ok, fail) => {
    const t = db.transaction('queue', mode);
    const r = f(t.objectStore('queue'));
    t.oncomplete = () => ok(r.result);
    t.onerror = () => fail(t.error ?? r.error);
    t.onabort = () => fail(t.error ?? r.error);
  });
}

export const idbQueueStore: QueueStore = {
  list: site => tx('readonly', s => s.index('site').getAll(site) as IDBRequest<QueueItem[]>),
  get: async id => (await tx('readonly', s => s.get(id) as IDBRequest<QueueItem | undefined>)) ?? null,
  put: async item => void (await tx('readwrite', s => s.put(item))),
  remove: async id => void (await tx('readwrite', s => s.delete(id))),
};
