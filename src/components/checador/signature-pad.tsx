'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { Eraser } from 'lucide-react';

import { Button } from '@/components/ds';

const W = 320;
const H = 130;

/** Recuadro de firma con el dedo o el mouse. `onChange` recibe el PNG en data URL, o «» si está vacío. */
export function SignaturePad({ onChange }: { onChange: (png: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.strokeStyle = '#0e2c56';
  }, []);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height] as const;
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = e.currentTarget.getContext('2d')!;
    g.beginPath();
    g.moveTo(...point(e));
    drawing.current = true;
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const g = e.currentTarget.getContext('2d')!;
    g.lineTo(...point(e));
    g.stroke();
    dirty.current = true;
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (dirty.current) onChange(canvas.current!.toDataURL('image/png'));
  };
  const clear = () => {
    canvas.current!.getContext('2d')!.clearRect(0, 0, W, H);
    dirty.current = false;
    onChange('');
  };

  return (
    <div className="grid justify-items-start gap-2">
      <canvas
        ref={canvas}
        width={W}
        height={H}
        role="img"
        aria-label="Recuadro para firmar"
        data-testid="signature-pad"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="w-full max-w-[320px] cursor-crosshair touch-none rounded-xl border border-dashed border-line bg-white"
        style={{ aspectRatio: `${W} / ${H}` }}
      />
      <Button variant="ghost" size="sm" icon={Eraser} onClick={clear}>
        Borrar firma
      </Button>
    </div>
  );
}
