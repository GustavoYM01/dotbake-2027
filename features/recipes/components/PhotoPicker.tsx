import { useState } from "react";
import { Camera, X } from "lucide-react";
import { toast } from "react-toastify";
import { Cover } from "../ui";
import { imageTypes } from "@/services/images/validation";
import { exceedsGalleryLimit, maxPhotos } from "../photos";

function LocalPhoto({ file }: { file: File }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="Prévia da foto" className="size-full object-cover" ref={node => {
      if (!node) return;
      const url = URL.createObjectURL(file);
      node.src = url;
      return () => URL.revokeObjectURL(url);
    }}/>
  );
}

export function PhotoPicker({ saved }: { saved: string[] }) {
  const [removed, setRemoved] = useState<number[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const existing = saved.map((url, index) => ({ url, index })).filter(item => !removed.includes(item.index));
  const count = existing.length + files.length;
  return <div className="min-w-0">
    {removed.map(i => <input key={i} type="hidden" name="removePhoto" value={i}/>)}
    {!count && <div className="aspect-[2/1] overflow-hidden rounded-2xl sm:aspect-square"><Cover/></div>}
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: count }, (_, i) => {
        const old = existing[i];
        const file = files[i - existing.length];
        return <div key={old ? old.index : file.name + file.lastModified + i} className="relative aspect-square overflow-hidden rounded-xl first:col-span-3">
          {old ? <Cover src={old.url}/> : <LocalPhoto file={file}/>}
          {!i && <span className="absolute bottom-2 left-2 rounded-full bg-cream px-2 py-1 text-xs text-accent">Capa</span>}
          <button type="button" aria-label={"Remover foto " + (i+1)} className="absolute top-1 right-1 cursor-pointer rounded-full bg-cream p-1 text-accent"
            onClick={() => old ? setRemoved([...removed, old.index]) : setFiles(files.filter(f => f !== file))}><X size={17}/></button>
        </div>;
      })}
    </div>
    {files.map((file,i) => <input key={i} type="file" hidden name="photos" ref={node => {
      if (!node) return;
      const transfer = new DataTransfer();
      transfer.items.add(file);
      node.files = transfer.files;
    }}/>)}
    <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-control border border-field bg-white p-3 text-accent focus-within:ring-2 focus-within:ring-brand">
      <Camera size={18}/>Adicionar fotos
      <input type="file" multiple className="sr-only" accept={imageTypes.join(",")} onChange={event => {
        const next = [...files, ...Array.from(event.target.files ?? [])];
        event.target.value = "";
        if (exceedsGalleryLimit(next, existing.length)) {
          toast.error("Até 6 fotos e 4 MB por envio.");
          return;
        }
        setFiles(next);
      }}/>
    </label>
    <p className="mt-2 text-center text-xs text-muted">Até 6 fotos. JPG, PNG ou WebP. 4 MB por envio</p>
    {!!removed.length && <button type="button" className="mt-2 text-sm text-accent underline" onClick={() => setRemoved([])} disabled={files.length + saved.length > maxPhotos}>Restaurar fotos</button>}
  </div>;
}
