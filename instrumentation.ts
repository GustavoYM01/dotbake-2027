import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { audit, userIdForLog } = await import("./lib/observability");
  const headers = new Headers();
  for (const key of ["cookie", "x-vercel-forwarded-for"]) {
    const value = request.headers[key];
    if (typeof value === "string") headers.set(key, value);
  }
  const log = audit(headers, context.routePath, await userIdForLog(headers));
  await log.error({ code: "UNHANDLED_" + context.routeType.toUpperCase(), status: 500, cause: error });
};
