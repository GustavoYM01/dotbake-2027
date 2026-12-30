"use server";

import { audit, userIdForLog } from "@/lib/observability";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { auth } from "@/lib/auth";
import { login, signup } from "@/features/auth/validation";

export async function authenticate(register: boolean, input: unknown) {
  const requestHeaders = await headers();
  const action = register ? "SIGNUP" : "LOGIN";
  const route = register ? "/cadastro" : "/login";
  const parsed = (register ? signup : login).safeParse(input);
  if (!parsed.success) {
    await audit(requestHeaders, route).access(action, "INVALID_INPUT", 400);
    return parsed.error.issues[0].message;
  }

  const { email, password } = parsed.data;
  try {
    if ("name" in parsed.data && typeof parsed.data.name === "string") {
      const result = await auth.api.signUpEmail({
        body: { email, password, name: parsed.data.name },
        headers: requestHeaders,
      });
      await audit(requestHeaders, route, result.user.id).access(action);
    } else {
      const result = await auth.api.signInEmail({
        body: { email, password },
        headers: requestHeaders,
      });
      await audit(requestHeaders, route, result.user.id).access(action);
    }
  } catch (error) {
    const status = error instanceof APIError ? error.statusCode : 500;
    const code = error instanceof APIError ? error.body?.code : undefined;
    await audit(requestHeaders, route).access(action,
      code && /^[A-Z_]{1,80}$/.test(code) ? code : "AUTH_ERROR", status, error);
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
  const requestHeaders = await headers();
  const id = await userIdForLog(requestHeaders);
  const log = audit(requestHeaders, "/", id);
  try {
    await auth.api.signOut({ headers: requestHeaders });
  } catch (error) {
    await log.access("LOGOUT", "LOGOUT_FAILED", 500, error);
    throw error;
  }
  if (id) await log.access("LOGOUT");
  else await log.access("LOGOUT", "NO_SESSION", 403);
  redirect("/login", RedirectType.replace);
}
