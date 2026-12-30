import { report } from "@/lib/client-events";
import { useRef, useState, type RefObject } from "react";
import type { Area } from "react-easy-crop";
import { cropImage } from "../utils/crop-image";

const center = { x: 0, y: 0 };

export function useImageCrop(onApply: (file: File) => void) {
  const image = useRef<RefObject<HTMLImageElement> | null>(null);
  const [crop, setCrop] = useState(center);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState<Area | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() {
    setRotation(0);
    setZoom(1);
    setCrop(center);
  }

  async function apply() {
    const element = image.current?.current;
    if (!element || !area || busy) return;
    setBusy(true);
    try {
      onApply(await cropImage(element, area, rotation));
    } catch {
      report("PHOTO_CROP");
      setError("Não foi possível recortar a foto. Tente novamente.");
      setBusy(false);
    }
  }

  return {
    crop, setCrop, zoom, setZoom, rotation, reset, apply, busy, error,
    ready: !!area?.width && !!area.height,
    rotate: () => {
      setCrop(({ x, y }) => ({ x: -y, y: x }));
      setRotation(value => (value + 90) % 360);
    },
    setImageRef: (ref: RefObject<HTMLImageElement>) => { image.current = ref; },
    onCropAreaChange: (_: Area, pixels: Area) => setArea(pixels),
    onImageError: () => {
      report("PHOTO_OPEN");
      setError("Não foi possível abrir esta imagem. Escolha outra foto.");
    },
  };
}
