"use server";

import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { login, signup } from "@/lib/validation";

const derive = promisify(scrypt);
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const cookie = "bake-session";

export async function authenticate(register: boolean, input: unknown) {
  const parsed = (register ? signup : login).safeParse(input);
  if (!parsed.success) return parsed.error.issues[0].message;
  const { email, password } = parsed.data;
  try {
    const { prisma } = await import("@/lib/prisma");
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 86400000);
    const session = { token: digest(token), expiresAt };
    if ("name" in parsed.data && typeof parsed.data.name === "string") {
      const id = randomBytes(16).toString("hex");
      const salt = randomBytes(16).toString("hex");
      const key = await derive(password, salt, 64) as Buffer;
      await prisma.user.create({ data: {
        id, email, name: parsed.data.name,
        accounts: { create: { providerId: "credential", accountId: id,
          password: salt + ":" + key.toString("hex") } },
        sessions: { create: session },
      } });
    } else {
      const user = await prisma.user.findUnique({ where: { email }, select: {
        id: true, accounts: { where: { providerId: "credential" }, select: { password: true } },
      } });
      const [salt, hash] = user?.accounts[0]?.password?.split(":") ?? [];
      const key = await derive(password, salt || "missing", 64) as Buffer;
      if (!user || !hash || hash.length !== 128 || !timingSafeEqual(key, Buffer.from(hash, "hex")))
        return "E-mail ou senha incorretos.";
      await prisma.session.create({ data: { ...session, userId: user.id } });
    }
    (await cookies()).set(cookie, token, {
      httpOnly: true, sameSite: "lax", path: "/", expires: expiresAt,
      secure: process.env.NODE_ENV === "production",
    });
    return null;
  } catch (error) {
    if (register && error instanceof Error && "code" in error && error.code === "P2002")
      return "Este e-mail já está cadastrado.";
    return "Não foi possível acessar o serviço. Tente novamente mais tarde.";
  }
}

export async function currentName() {
  const token = (await cookies()).get(cookie)?.value;
  if (!token) return null;
  const { prisma } = await import("@/lib/prisma");
  const session = await prisma.session.findUnique({
    where: { token: digest(token), expiresAt: { gt: new Date() } },
    select: { user: { select: { name: true } } },
  });
  return session?.user.name;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) {
    const { prisma } = await import("@/lib/prisma");
    await prisma.session.deleteMany({ where: { token: digest(token) } });
    jar.delete(cookie);
  }
}
