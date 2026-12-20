'use client';

import { useCallback, useEffect, useState } from 'react';

import { uploadOfflineMark } from '@/lib/data/hr';
import { enqueue, keepDescriptor, queueCounts, syncQueue, type NewMark, type QueueItem } from '@/lib/kioskQueue';
import { idbQueueStore } from '@/lib/kioskQueueIdb';
import { supabase } from '@/lib/supabase';

/** ¿Hay red? (`navigator.onLine` y sus eventos). */
export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  return online;
}

/** La cola sin conexión de un lugar: lo guardado en el equipo, subirlo al volver la señal (y cada minuto) y quitar rechazadas. */
export function useKioskQueue(site: string | null) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [noStore, setNoStore] = useState<string | null>(null);

  const read = useCallback(async () => {
    if (!site) return setItems([]);
    try {
      setItems(await idbQueueStore.list(site));
      setNoStore(null);
    } catch (e) {
      setNoStore(e instanceof Error ? e.message : 'Este navegador no puede guardar checadas en el equipo.');
    }
  }, [site]);

  const upload = useCallback(async () => {
    if (!site) return null;
    const r = await syncQueue({
      store: idbQueueStore,
      site,
      upload: uploadOfflineMark,
      onSessionExpired: async () => void (await supabase.auth.refreshSession()),
    }).catch(() => null);
    await read();
    return r;
  }, [site, read]);

  const save = useCallback(
    async (c: NewMark, descriptor: number[] | null) => {
      const item = await enqueue(idbQueueStore, c);
      if (descriptor) keepDescriptor(c.client_uuid, descriptor);
      await read();
      return item;
    },
    [read],
  );

  const remove = useCallback(
    async (id: string) => {
      await idbQueueStore.remove(id);
      await read();
    },
    [read],
  );

  useEffect(() => {
    void read().then(() => (navigator.onLine ? upload() : null));
    const back = () => void upload();
    window.addEventListener('online', back);
    const t = setInterval(() => navigator.onLine && void upload(), 60_000);
    return () => {
      window.removeEventListener('online', back);
      clearInterval(t);
    };
  }, [read, upload]);

  return { items, ...queueCounts(items), noStore, save, upload, remove };
}
