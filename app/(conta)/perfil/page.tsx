import { prisma } from "@/lib/prisma";
import { requireUser } from "@/features/auth/session";
import { ProfileForm } from "@/features/profile/components/profile-form";

export const metadata = { title: "Meu perfil | .bake" };

export default async function ProfilePage() {
  const { id } = await requireUser("/perfil");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id },
    select: { name: true, email: true, bio: true, image: true },
  });
  return <ProfileForm profile={user} />;
}

