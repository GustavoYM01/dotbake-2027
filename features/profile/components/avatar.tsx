import Image from "next/image";
import { UserRound } from "lucide-react";

export function Avatar({ image, name }: { image: string | null; name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return (
    <div className="grid size-18 sm:size-22 shrink-0 place-items-center overflow-hidden rounded-full bg-peach text-3xl font-black text-brand-dark ring-4 ring-white shadow-md">
      {image ? (
        <Image unoptimized src={image} width={88} height={88} className="size-full object-cover" alt="Foto de perfil" />
      ) : initials || <UserRound aria-label="Sem foto" />}
    </div>
  );
}
