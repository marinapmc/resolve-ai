import { ler } from "../db/index.js";
import { verificarToken } from "../lib/auth.js";
import { naoAutenticado, proibido } from "../lib/erros.js";

// Exige "Authorization: Bearer <token>" e coloca o usuário em req.usuario.
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");
  const payload = tipo === "Bearer" ? verificarToken(token) : null;
  if (!payload) throw naoAutenticado("Sessão inválida ou expirada. Entre novamente.");

  const usuario = ler().usuarios.find((u) => u.id === payload.sub);
  if (!usuario) throw naoAutenticado("Usuário não encontrado. Entre novamente.");

  req.usuario = usuario;
  next();
}

// Use depois de autenticar: exigirTipo("prestador")
export const exigirTipo = (...tipos) => (req, res, next) => {
  if (!tipos.includes(req.usuario?.tipo)) {
    throw proibido(tipos.includes("prestador") ? "Área exclusiva para prestadores." : "Área exclusiva para clientes.");
  }
  next();
};
