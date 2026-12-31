"use server";

import { headers } from "next/headers";
import { requireUser } from "@/features/auth/session";
import { photoPaths } from "@/features/recipes/photos";
import { auth } from "@/lib/auth";
import { audit } from "@/lib/observability";
import { prisma } from "@/lib/prisma";
import { avatarStorage } from "@/services/storage/avatars";
import { removeCovers } from "@/services/storage/recipes";
import type { ProfileErrorCode } from "./types/profile-error";

async function eraseAccount(id: string) {
  await prisma.$transaction(async tx => {
    // Bloqueia alterações nas referências das fotos até o fim da exclusão.
    const [user] = await tx.$queryRaw<{ image: string | null; email: string }[]>
      `SELECT image, email FROM "User" WHERE id = ${id} FOR UPDATE`;
    if (!user) throw new Error("Conta não encontrada");
    const recipes = await tx.$queryRaw<{ imageUrl: string | null }[]>
      `SELECT "imageUrl" FROM "Recipe" WHERE "authorId" = ${id} FOR UPDATE`;

    // Recipe.author usa Restrict; os dependentes das receitas usam Cascade.
    await tx.recipe.deleteMany({ where: { authorId: id } });
    await tx.accessAttempt.deleteMany({ where: { userId: id } });
    await tx.errorLog.deleteMany({ where: { userId: id } });
    await tx.verification.deleteMany({ where: { identifier: { in: [user.email, `email-verification-otp-${user.email}`, `pending:${id}`] } } });
    await tx.user.delete({ where: { id } });

    const avatars = user.image ? avatarStorage(id) : null;
    if (user.image && !avatars) throw new Error("Storage indisponível");
    await removeCovers(id, recipes.flatMap(recipe => photoPaths(recipe.imageUrl)));
    if (user.image && avatars) await avatars.remove(user.image);
  }, { timeout: 30000 });
}

export async function deleteAccount() {
  const { id } = await requireUser("/perfil");
  const requestHeaders = await headers();
  const log = audit<ProfileErrorCode>(requestHeaders, "/perfil", id);
  try {
    await eraseAccount(id);
  } catch (cause) {
    return log.fail({ code: "ACCOUNT_DELETE_FAILED", status: 500, cause,
      message: "Não foi possível concluir a exclusão. Tente novamente." });
  }
  // As sessões já foram excluídas em cascata, mesmo se a limpeza do cookie falhar.
  await auth.api.signOut({ headers: requestHeaders }).catch(() => undefined);
  return { success: true };
}
