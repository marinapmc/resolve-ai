// Cliente HTTP da API do ResolveAí.
// Endereço configurável em .env: VITE_API_URL=http://localhost:3000/api

const BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/$/, "");
const CHAVE_TOKEN = "resolveai.token";

// ---------- TOKEN ----------
// try/catch porque o localStorage pode estar bloqueado (aba anônima, etc.).
export function lerToken() {
  try {
    return localStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

export function salvarToken(token) {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN, token);
    else localStorage.removeItem(CHAVE_TOKEN);
  } catch {
    /* sem persistência: a sessão dura só até recarregar a página */
  }
}

// ---------- ERROS ----------
// status: código HTTP (0 = sem conexão). campos: { campo: mensagem } de validação.
export class ApiError extends Error {
  constructor(mensagem, status, campos = {}) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

// Avisa o AuthContext quando a sessão expira (resposta 401).
let aoExpirarSessao = () => {};
export const definirAoExpirarSessao = (fn) => {
  aoExpirarSessao = fn;
};

// Monta "?a=1&b=x,y" ignorando valores vazios.
function querystring(params = {}) {
  const qs = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor === undefined || valor === null || valor === "") continue;
    if (Array.isArray(valor)) {
      if (valor.length) qs.set(chave, valor.join(","));
    } else qs.set(chave, String(valor));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

// api("/profissionais", { params: { q: "ana" } })
// api("/pedidos", { metodo: "POST", corpo: {...} })
export async function api(caminho, { metodo = "GET", corpo, params, signal } = {}) {
  const headers = { Accept: "application/json" };
  const token = lerToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (corpo !== undefined) headers["Content-Type"] = "application/json";

  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}${querystring(params)}`, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiError("Não foi possível conectar ao servidor. Verifique se a API está rodando.", 0);
  }

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    if (resposta.status === 401 && token) aoExpirarSessao();
    throw new ApiError(dados?.erro || `Erro ${resposta.status}`, resposta.status, dados?.campos);
  }
  return dados;
}
