'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

import { Button } from '@/components/ds';
import { READ_MESSAGE, captureFace, cameraMessage, loadFace, requestCamera } from '@/lib/face';

/**
 * Cámara frontal que lee el rostro: `takes` lecturas buenas promediadas (1 para checar o identificar, 3 para el alta).
 * Solo sale el descriptor (1024 números); ni foto ni video se guardan ni se envían.
 */
export function FaceCamera({
  takes,
  title,
  onDescriptor,
  onCancel,
}: {
  takes: number;
  title: string;
  onDescriptor: (d: number[]) => void;
  onCancel: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [guide, setGuide] = useState('Preparando la cámara…');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const done = useRef(onDescriptor);
  useEffect(() => {
    done.current = onDescriptor;
  });

  useEffect(() => {
    const ctl = new AbortController();
    let stream: MediaStream | null = null;
    (async () => {
      try {
        const [s] = await Promise.all([
          requestCamera({ facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }),
          loadFace(),
        ]);
        if (ctl.signal.aborted) return s.getTracks().forEach(t => t.stop());
        stream = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play();
        setGuide('Mira de frente a la cámara.');
        const d = await captureFace(
          v,
          takes,
          (r, good) => setGuide(r.state === 'ok' ? `Listo ${good} de ${takes}…` : READ_MESSAGE[r.state]),
          ctl.signal,
        );
        done.current(d);
      } catch (e) {
        if ((e as { name?: string }).name !== 'AbortError') setError(cameraMessage(e));
      }
    })();
    return () => {
      ctl.abort();
      stream?.getTracks().forEach(t => t.stop());
    };
  }, [takes, attempt]);

  return (
    <div className="grid justify-items-center gap-3" data-testid="face-camera">
      <p className="font-display text-[18px] font-bold text-navy">{title}</p>
      <div className="relative aspect-[3/4] w-[min(100%,340px)] overflow-hidden rounded-2xl bg-deep">
        <video
          ref={video}
          muted
          playsInline
          aria-label="Vista de la cámara"
          className="h-full w-full -scale-x-100 object-cover"
        />
        <div aria-hidden className="absolute inset-[14%_18%] rounded-[50%] border-[3px] border-dashed border-white/60" />
      </div>
      {error ? (
        <p role="alert" className="max-w-sm text-center text-[14px] text-error">
          {error}
        </p>
      ) : (
        <p role="status" aria-live="polite" className="text-[16px] font-semibold text-body">
          {guide}
        </p>
      )}
      <div className="flex gap-2">
        {error && (
          <Button
            icon={RotateCcw}
            onClick={() => {
              setError(null);
              setAttempt(a => a + 1);
            }}
          >
            Intentar de nuevo
          </Button>
        )}
        <Button variant="secondary" icon={X} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
