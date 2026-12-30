import { z } from "zod";
import { events } from "@/lib/client-events";
import { audit, userIdForLog } from "@/lib/observability";

const schema = z.enum(events);
const routes = z.enum(["/", "/login", "/cadastro", "/perfil", "/receitas", "/receitas/nova"]);
const counts = new Map<string, number>();
let minute = 0;

export async function POST(request: Request) {
  const { headers } = request;
  if (headers.get("x-dotbake-event") !== "1" || headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }
  if (Number(headers.get("content-length") ?? Infinity) > 64) {
    return new Response(null, { status: 413 });
  }
  const parsed = schema.safeParse(await request.text());
  if (!parsed.success) return new Response(null, { status: 400 });

  // Best-effort per-instance limit before any database work.
  const now = Math.floor(Date.now() / 60000);
  if (minute !== now) {
    counts.clear();
    minute = now;
  }
  const key = headers.get("x-vercel-forwarded-for") ?? "local";
  const count = counts.get(key) ?? 0;
  if (count >= 30 || counts.size >= 5000) return new Response(null, { status: 429 });
  counts.set(key, count + 1);

  const referer = headers.get("referer");
  const path = referer && URL.canParse(referer) ? new URL(referer).pathname : null;
  const route = routes.safeParse(path).data ?? "unknown";
  const log = audit(headers, route, await userIdForLog(headers));
  await log.error({ code: "CLIENT_" + parsed.data });
  return new Response(null, { status: 204 });
}
