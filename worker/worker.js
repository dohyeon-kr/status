// Cloudflare Worker: pass every request to the home server; when it does not
// answer (down, rebooting, nginx 502/503/504), show the status page instead.
// Runs only on hostnames that are proxied (orange cloud) and listed in routes.
const STATUS_PAGE = "https://dohyeon-kr.github.io/status/";
const ORIGIN_DOWN = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530]);

export default {
  async fetch(request) {
    let res;
    try {
      res = await fetch(request);
    } catch (e) {
      return fallback(request);
    }
    if (ORIGIN_DOWN.has(res.status)) return fallback(request);
    return res;
  },
};

async function fallback(request) {
  const headers = {
    "cache-control": "no-store",
    "retry-after": "300",
    "x-robots-tag": "noindex",
  };
  const accept = request.headers.get("accept") || "";
  const isPage = (request.method === "GET" || request.method === "HEAD") && accept.includes("text/html");
  if (!isPage) {
    return new Response(JSON.stringify({ error: "maintenance", status: STATUS_PAGE }), {
      status: 503,
      headers: { ...headers, "content-type": "application/json; charset=utf-8" },
    });
  }
  let body = "<!doctype html><meta charset=utf-8><title>점검 중</title>" +
    "<p>서버가 잠시 응답하지 않아요. <a href=\"" + STATUS_PAGE + "\">상태 보기</a></p>";
  try {
    const page = await fetch(STATUS_PAGE, { cf: { cacheTtl: 60 } });
    if (page.ok) body = await page.text();
  } catch (e) {}
  return new Response(request.method === "HEAD" ? null : body, {
    status: 503,
    headers: { ...headers, "content-type": "text/html; charset=utf-8" },
  });
}
