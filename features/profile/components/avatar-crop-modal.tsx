import { useEffect, useRef } from "react";
import Cropper from "react-easy-crop";
import { X } from "lucide-react";
import { useImageCrop } from "../useHooks/use-image-crop";
import { AvatarCropControls } from "./avatar-crop-controls";

type Props = {
  source: string;
  onApply: (file: File) => void;
  onCancel: () => void;
};

export function AvatarCropModal({ source, onApply, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const editor = useImageCrop(onApply);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="crop-title"
      aria-describedby="crop-help"
      onCancel={event => {
        event.preventDefault();
        if (!editor.busy) onCancel();
      }}
      className="m-auto max-h-[95dvh] w-[min(420px,94vw)] overscroll-contain rounded-3xl bg-cream p-5 text-center text-cocoa shadow-card backdrop:bg-cocoa/60 sm:p-7 short:p-4 wide-short:w-[min(94vw,720px)] wide-short:open:grid wide-short:grid-cols-[minmax(0,1fr)_minmax(232px,1fr)] wide-short:gap-x-4 wide-short:content-center"
    >
      <button type="button" aria-label="Fechar editor" disabled={editor.busy} onClick={onCancel}
        className="absolute top-2 right-2 cursor-pointer rounded-full p-2 text-muted hover:bg-peach/50">
        <X size={20} />
      </button>
      <h2 id="crop-title" className="text-2xl font-black wide-short:self-end wide-short:text-xl">Ajustar foto</h2>
      <p id="crop-help" className="mt-1 mb-4 text-sm text-muted short:mb-2 wide-short:mb-0">Arraste a foto para ajustar o enquadramento.</p>
      <div className="relative mx-auto aspect-square w-full max-w-[min(48dvh,calc(95dvh_-_284px))] min-w-[min(100%,10rem)] wide-short:col-start-1 wide-short:row-start-1 wide-short:row-span-4 wide-short:self-center wide-short:max-w-[calc(95dvh_-_2rem)] overflow-hidden rounded-2xl bg-cocoa">
        <Cropper
          image={source}
          aspect={1}
          cropShape="round"
          showGrid={false}
          objectFit="cover"
          maxZoom={4}
          crop={editor.crop}
          zoom={editor.zoom}
          rotation={editor.rotation}
          onCropChange={editor.setCrop}
          onZoomChange={editor.setZoom}
          onCropAreaChange={editor.onCropAreaChange}
          setImageRef={editor.setImageRef}
          mediaProps={{ alt: "Prévia do recorte", onError: editor.onImageError }}
        />
      </div>
      {editor.error && <p role="alert" className="mt-3 text-sm text-accent">{editor.error}</p>}
      <fieldset className="min-w-0" disabled={editor.busy}>
        <AvatarCropControls zoom={editor.zoom} setZoom={editor.setZoom} rotate={editor.rotate} reset={editor.reset} />
        <div className="mt-4 flex gap-3 short:mt-2 short:text-sm">
          <button type="button" onClick={onCancel}
            className="flex-1 cursor-pointer rounded-control border border-field py-3 font-extrabold text-accent hover:bg-peach/40">
            Cancelar
          </button>
          <button type="button" disabled={!editor.ready} onClick={editor.apply}
            className="flex-1 cursor-pointer rounded-control bg-brand py-3 font-extrabold text-white hover:bg-brand-dark disabled:opacity-50">
            {editor.busy ? "Aplicando…" : "Aplicar foto"}
          </button>
        </div>
      </fieldset>
    </dialog>
  );
}
