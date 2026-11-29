const COOKIE = "__Host-catalan-family";
const MAX_AGE = 90 * 24 * 60 * 60;
const encoder = new TextEncoder();

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex"
};

function loginPage(status = 200, error = "") {
  return new Response(`<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Catalan</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f6fa;color:#20283a;font:16px system-ui,sans-serif}
  main{box-sizing:border-box;width:min(24rem,calc(100% - 2rem));padding:1.5rem;border:1px solid #dce0e9;border-radius:1rem;background:#fff}
  h1{margin:0 0 1rem}
  form{display:grid;gap:.9rem}
  label{display:grid;gap:.35rem}
  input,button{box-sizing:border-box;width:100%;min-height:44px;font:inherit;border-radius:.5rem;padding:.55rem .7rem}
  input{border:1px solid #818b9d}
  button{border:0;background:#243c78;color:#fff;font-weight:600}
  [role=alert]{color:#a21d26}
</style>
</head>
<body>
<main>
<h1>Catalan</h1>
${error ? `<p role="alert">${error}</p>` : ""}
<form action="/__login" method="post">
<label>Ім’я користувача<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="128"></label>
<label>Пароль<input type="password" name="password" autocomplete="current-password" required maxlength="128"></label>
<button type="submit">Увійти</button>
</form>
</main>
</body>
</html>`, {status, headers: {...privateHeaders, "Content-Type": "text/html; charset=utf-8"}});
}

function apiError(error, status) {
  return new Response(JSON.stringify({error}), {
    status,
    headers: {...privateHeaders, "Content-Type": "application/json; charset=utf-8"}
  });
}

function sessionMessage(expiry, credentials) {
  return encoder.encode(`session:${expiry}:${credentials}`);
}

async function hasSession(request, key, credentials) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)__Host-catalan-family=(\d{10})\.([a-f0-9]{64})(?:;|$)/);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  const signature = Uint8Array.from(match[2].match(/../g), byte => parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", key, signature, sessionMessage(match[1], credentials));
}

async function signIn(request, url, key, credentials) {
  if (request.headers.get("Origin") !== url.origin) return apiError("invalid_origin", 403);
  if (!(request.headers.get("Content-Type") || "").startsWith("application/x-www-form-urlencoded")) {
    return apiError("invalid_form", 415);
  }
  const form = await request.formData().catch(() => null);
  const submitted = JSON.stringify([form?.get("username"), form?.get("password")]);
  const proof = await crypto.subtle.sign("HMAC", key, encoder.encode("login:" + credentials));
  if (!await crypto.subtle.verify("HMAC", key, proof, encoder.encode("login:" + submitted))) {
    return loginPage(401, "Неправильне ім’я користувача або пароль.");
  }

  const expiry = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const signature = await crypto.subtle.sign("HMAC", key, sessionMessage(expiry, credentials));
  const token = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
  return new Response(null, {
    status: 303,
    headers: {
      ...privateHeaders,
      "Location": "/",
      "Set-Cookie": `${COOKIE}=${expiry}.${token}; Path=/; Max-Age=${MAX_AGE}; Secure; HttpOnly; SameSite=Lax`
    }
  });
}

export async function onRequest({request, env, next}) {
  const url = new URL(request.url);
  // The shared endpoint handles its own bearer authentication and CORS.
  if (url.pathname === "/api/shared-progress") return next();
  // Learning pages and static assets do not require a session.
  // Keep shared progress behind authentication.
  if (!url.pathname.startsWith("/api/") && url.pathname !== "/__login") {
    const response = await next();
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex");
    headers.set("Cache-Control", "no-cache");
    return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  }
  if (url.pathname === "/__login" && request.method === "GET") return loginPage();
  const {FAMILY_USERNAME, FAMILY_PASSWORD, FAMILY_SESSION_KEY} = env;
  if (!FAMILY_USERNAME || !FAMILY_PASSWORD || !FAMILY_SESSION_KEY) return apiError("sign_in_unavailable", 503);

  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(FAMILY_SESSION_KEY), {name: "HMAC", hash: "SHA-256"}, false, ["sign", "verify"]
  );
  const credentials = JSON.stringify([FAMILY_USERNAME, FAMILY_PASSWORD]);
  if (url.pathname === "/__login" && request.method === "POST") return signIn(request, url, key, credentials);

  if (!await hasSession(request, key, credentials)) {
    if ((request.method === "GET" || request.method === "HEAD") && !url.pathname.startsWith("/api/")) {
      return loginPage();
    }
    return apiError("sign_in_required", 401);
  }

  const response = await next();
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(privateHeaders)) headers.set(name, value);
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}
