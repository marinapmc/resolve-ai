// Erro com status HTTP. O tratador de erros do app.js usa `status` e `campos`.
export class HttpError extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.status = status;
    if (campos) this.campos = campos;
  }
}

export const naoEncontrado = (msg = "Não encontrado") => new HttpError(404, msg);
export const requisicaoInvalida = (msg, campos) => new HttpError(400, msg, campos);
export const conflito = (msg) => new HttpError(409, msg);
export const proibido = (msg = "Acesso negado") => new HttpError(403, msg);
export const naoAutenticado = (msg = "É preciso entrar na sua conta") => new HttpError(401, msg);
