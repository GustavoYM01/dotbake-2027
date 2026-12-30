import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/features/profile/session";
import { ProfileForm } from "@/features/profile/components/profile-form";

export const metadata = { title: "Meu perfil | .bake" };

async function Profile() {
  const { id } = await requireUser("/perfil");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id },
    select: { name: true, email: true, bio: true, image: true },
  });
  return <ProfileForm profile={user} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p role="status">Carregando perfil…</p>}>
      <Profile />
    </Suspense>
  );
}
