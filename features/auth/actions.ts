"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { auth } from "@/lib/auth";
import { login, signup } from "@/features/auth/validation";

export async function authenticate(register: boolean, input: unknown) {
  const parsed = (register ? signup : login).safeParse(input);
  if (!parsed.success) return parsed.error.issues[0].message;

  const { email, password } = parsed.data;
  const requestHeaders = await headers();
  try {
    if ("name" in parsed.data && typeof parsed.data.name === "string") {
      await auth.api.signUpEmail({
        body: { email, password, name: parsed.data.name },
        headers: requestHeaders,
      });
    } else {
      await auth.api.signInEmail({
        body: { email, password },
        headers: requestHeaders,
      });
    }
  } catch (error) {
    if (error instanceof APIError) {
      switch (error.body?.code) {
        case "INVALID_EMAIL_OR_PASSWORD":
          return "E-mail ou senha incorretos.";
        case "USER_ALREADY_EXISTS":
        case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
          return "Este e-mail já está cadastrado.";
      }
    }
    return "Não foi possível acessar o serviço. Tente novamente mais tarde.";
  }
  return null;
}

export async function currentName() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.name;
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login", RedirectType.replace);
}
