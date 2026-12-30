"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Cover } from "./ui";

export function Gallery({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  const current = index < images.length ? index : 0;
  const move = (delta: number) => setIndex((current + delta + images.length) % images.length);
  return <div className="relative aspect-square overflow-hidden rounded-2xl bg-peach">
    <Cover src={images[current]}/>
    {images.length > 1 && <>
      {[-1, 1].map(direction => <button key={direction} type="button"
        aria-label={direction < 0 ? "Foto anterior" : "Próxima foto"}
        className="absolute top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-cream/95 p-2 text-brand shadow-md hover:bg-peach"
        style={direction < 0 ? { left: 8 } : { right: 8 }}
        onClick={() => move(direction)}>
        {direction < 0 ? <ChevronLeft size={19}/> : <ChevronRight size={19}/>}
      </button>)}
      <span aria-live="polite" className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-cocoa/80 px-3 py-1 text-xs text-white">{current + 1} / {images.length}</span>
    </>}
  </div>;
}
