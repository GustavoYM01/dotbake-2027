import { Minus, Plus, RotateCw, Undo2 } from "lucide-react";

type Props = {
  zoom: number;
  setZoom: (value: number) => void;
  rotate: () => void;
  reset: () => void;
};

const button = "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 font-extrabold text-accent hover:bg-peach/50 disabled:opacity-40";

export function AvatarCropControls({ zoom, setZoom, rotate, reset }: Props) {
  return (
    <>
      <div className="mt-3 short:mt-1 flex items-center gap-2">
        <button type="button" className={button} aria-label="Diminuir zoom" disabled={zoom <= 1}
          onClick={() => setZoom(Math.max(1, zoom - 0.25))}>
          <Minus size={18} />
        </button>
        <input type="range" min={1} max={4} step={0.01} value={zoom} aria-label="Zoom"
          aria-valuetext={Math.round(zoom * 100) + "%"}
          className="min-w-0 flex-1 cursor-pointer accent-brand"
          onChange={event => setZoom(event.target.valueAsNumber)} />
        <button type="button" className={button} aria-label="Aumentar zoom" disabled={zoom >= 4}
          onClick={() => setZoom(Math.min(4, zoom + 0.25))}>
          <Plus size={18} />
        </button>
      </div>
      <div className="flex justify-center gap-2 text-sm">
        <button type="button" className={button} onClick={rotate}><RotateCw size={17} /> Girar 90°</button>
        <button type="button" className={button} onClick={reset}><Undo2 size={17} /> Redefinir</button>
      </div>
    </>
  );
}
