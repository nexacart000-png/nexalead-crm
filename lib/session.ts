const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sessionSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "nexalead-local-development";
}

async function signature(payload: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(sessionSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return bytesToBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload))));
}

export async function createSessionToken() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `admin.${expiresAt}`;
  return `${payload}.${await signature(payload)}`;
}

export async function isValidSession(token?: string) {
  if (!token) return false;
  const [role, expiresAt, suppliedSignature] = token.split(".");
  if (role !== "admin" || !expiresAt || !suppliedSignature || Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;
  return suppliedSignature === await signature(`${role}.${expiresAt}`);
}

export const sessionMaxAge = SESSION_MAX_AGE_SECONDS;
