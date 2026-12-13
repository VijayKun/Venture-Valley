// A single-server presence store. Replace with shared TTL storage when scaling.
const online = new Map<string, number>();
export async function POST(request: Request) {
  const id = request.headers.get("x-valley-session") || "";
  if (!/^[a-f0-9-]{36}$/i.test(id)) return new Response(null, { status: 400 });
  const now = Date.now();
  for (const [key, expires] of online) if (expires <= now) online.delete(key);
  if (online.size < 10000 || online.has(id)) online.set(id, now + 45000);
  return Response.json(
    { count: online.size },
    { headers: { "Cache-Control": "no-store" } },
  );
}
