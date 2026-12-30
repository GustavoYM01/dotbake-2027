"use server";

import { isHttpErrorStatus } from "@/types/http-status";
import { isProviderCode, type AuthErrorCode } from "@/features/auth/types/auth-error";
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
    await audit<AuthErrorCode>(requestHeaders, route).access(action, { code: "INVALID_INPUT", status: 400 });
    return parsed.error.issues[0].message;
  }

  const { email, password } = parsed.data;
  try {
    if ("name" in parsed.data && typeof parsed.data.name === "string") {
      const result = await auth.api.signUpEmail({
        body: { email, password, name: parsed.data.name },
        headers: requestHeaders,
      });
      await audit<AuthErrorCode>(requestHeaders, route, result.user.id).access(action);
    } else {
      const result = await auth.api.signInEmail({
        body: { email, password },
        headers: requestHeaders,
      });
      await audit<AuthErrorCode>(requestHeaders, route, result.user.id).access(action);
    }
  } catch (error) {
    const status = error instanceof APIError ? error.statusCode : 500;
    const code = error instanceof APIError ? error.body?.code : undefined;
    await audit<AuthErrorCode>(requestHeaders, route).access(action, {
      code: isProviderCode(code) ? code : "AUTH_ERROR",
      status: isHttpErrorStatus(status) ? status : 500,
      cause: error,
    });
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
  const log = audit<AuthErrorCode>(requestHeaders, "/", id);
  try {
    await auth.api.signOut({ headers: requestHeaders });
  } catch (error) {
    await log.access("LOGOUT", { code: "LOGOUT_FAILED", status: 500, cause: error });
    throw error;
  }
  if (id) await log.access("LOGOUT");
  else await log.access("LOGOUT", { code: "NO_SESSION", status: 403 });
  redirect("/login", RedirectType.replace);
}
