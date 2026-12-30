import "server-only";
import { cache } from "react";
import { audit } from "@/lib/observability";
import { auth } from "@/lib/auth";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const requireUser = cache(async (route: "/" | "/perfil" | "/receitas") => {
  // A sessão e o identificador de auditoria pertencem à requisição atual.
  await io();
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    if (!requestHeaders.has("next-router-prefetch") && requestHeaders.get("purpose") !== "prefetch") {
      await audit(requestHeaders, route).access(route === "/" ? "HOME" : route === "/perfil" ? "PROFILE" : "RECIPES", "NO_SESSION", 403);
    }
    redirect("/login");
  }
  return session.user;
});
