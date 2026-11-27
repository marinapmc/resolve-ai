// Hash de senha (scrypt) e tokens JWT (HS256) usando só o node:crypto.

import crypto from "node:crypto";

const SEGREDO_DEV = "resolveai-segredo-de-desenvolvimento";
const SEGREDO = process.env.JWT_SECRET || SEGREDO_DEV;
const VALIDADE_SEG = Number(process.env.JWT_EXPIRES_IN_SECONDS) || 7 * 24 * 60 * 60; // 7 dias

if (SEGREDO === SEGREDO_DEV && process.env.NODE_ENV === "production") {
  throw new Error("Defina JWT_SECRET no ambiente de produção.");
}

// ---------- SENHAS ----------
// Formato guardado: "salt:hash", ambos em hex.
export function gerarHashSenha(senha) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(senha, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function conferirSenha(senha, guardado) {
  const [salt, hash] = String(guardado || "").split(":");
  if (!salt || !hash) return false;
  const esperado = Buffer.from(hash, "hex");
  const calculado = crypto.scryptSync(senha, salt, esperado.length);
  return crypto.timingSafeEqual(esperado, calculado);
}

// ---------- JWT ----------
const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const assinar = (dados) => crypto.createHmac("sha256", SEGREDO).update(dados).digest("base64url");

export function gerarToken(payload) {
  const agora = Math.floor(Date.now() / 1000);
  const corpo = `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url({ ...payload, iat: agora, exp: agora + VALIDADE_SEG })}`;
  return `${corpo}.${assinar(corpo)}`;
}

// Devolve o payload se o token for válido e não expirado; senão, null.
export function verificarToken(token) {
  const partes = String(token || "").split(".");
  if (partes.length !== 3) return null;
  const [cabecalho, payload, assinatura] = partes;

  const esperada = Buffer.from(assinar(`${cabecalho}.${payload}`));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !crypto.timingSafeEqual(esperada, recebida)) return null;

  try {
    const dados = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof dados.exp !== "number" || dados.exp < Math.floor(Date.now() / 1000)) return null;
    return dados;
  } catch {
    return null;
  }
}
