import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { pendingUser } from "@/features/auth/verification";
import { VerificationForm } from "@/features/auth/components/verification-form";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Verificar e-mail | .bake" };

async function Challenge() {
  await io();
  const user = await pendingUser();
  if (!user) redirect("/login");
  const [code, cooldown] = await Promise.all([
    prisma.verification.findFirst({
      where: { identifier: `email-verification-otp-${user.email}` },
      orderBy: { createdAt: "desc" }, select: { expiresAt: true },
    }),
    prisma.verification.findUnique({ where: { id: `cooldown:${user.id}` }, select: { expiresAt: true } }),
  ]);
  const masked = user.email.replace(/^(.).*@/, "$1***@");
  return <VerificationForm email={masked} expires={code?.expiresAt.getTime() ?? 0}
    retry={cooldown?.expiresAt.getTime() ?? 0} />;
}

export default function VerifyEmail() {
  return <Suspense fallback={<p role="status">Carregando…</p>}><Challenge /></Suspense>;
}
