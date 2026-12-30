import "server-only";
import type { ApplicationError, ErrorContext } from "@/types/application-error";
import type { HttpErrorStatus } from "@/types/http-status";
import { createHmac, randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { auth } from "./auth";

export async function userIdForLog(headers: Headers) {
  try {
    return (await auth.api.getSession({ headers, query: { disableRefresh: true } }))?.user.id;
  } catch {
    return undefined;
  }
}

export function audit<Code extends string = string>(headers: Headers, route: string, userId?: string) {
  const requestId = randomUUID();
  const ip = headers.get("x-vercel-forwarded-for")?.split(",")[0].trim();
  const secret = process.env.BETTER_AUTH_SECRET;
  const ipHash = ip && secret ? createHmac("sha256", secret).update(ip).digest("hex") : undefined;

  async function record(action?: string, code?: Code, statusCode?: HttpErrorStatus, cause?: unknown) {
    // Never persist exception messages, SQL, request bodies or raw stack paths.
    const stack = cause instanceof Error ? cause.stack?.split("\n")
      .filter(line => /^\s+at /.test(line))
      .map(line => line.match(/[\w.-]+\.[cm]?[jt]sx?:\d+:\d+\)?$/)?.[0])
      .filter(Boolean).slice(0, 10).join("\n") || undefined : undefined;
    try {
      const writes = [];
      if (action) {
        const result = !code ? "SUCCESS" : statusCode === 403 || statusCode === 429 ? "BLOCKED" : "FAILURE";
        writes.push(prisma.accessAttempt.create({ data: {
          requestId, userId, action, result, reasonCode: code, ipHash,
        } }));
      }
      if (code) {
        writes.push(prisma.errorLog.create({ data: {
          requestId, userId, route, code, statusCode, stack,
          message: (action ?? route) + ": " + code.replaceAll("_", " ").toLowerCase(),
        } }));
      }
      await prisma.$transaction(writes);
    } catch {
      console.error("AUDIT_WRITE_FAILED", { requestId, route, action, code });
    }
  }
  return {
    access: (action: string, failure?: ErrorContext<Code>) =>
      record(action, failure?.code, failure?.status, failure?.cause),
    error: ({ code, status, cause }: ErrorContext<Code>) =>
      record(undefined, code, status, cause),
    async fail({ code, message, status = 400, cause }: ApplicationError<Code>) {
      await record(undefined, code, status, cause);
      return { error: message };
    },
  };
}
