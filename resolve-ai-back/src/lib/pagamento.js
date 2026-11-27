// Validação do cartão no servidor (o front valida também, mas não dá para confiar só nele).
// Mesmas regras de resolve-ai-front/src/lib/pagamento.js.

const soDigitos = (v) => String(v ?? "").replace(/\D/g, "");

export function luhnValido(numero) {
  let soma = 0;
  let dobrar = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let d = Number(numero[i]);
    if (dobrar) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    soma += d;
    dobrar = !dobrar;
  }
  return soma % 10 === 0;
}

function validarNumero(v) {
  const d = soDigitos(v);
  if (!d) return "Informe o número do cartão.";
  if (d.length < 13 || d.length > 19) return "O número do cartão está incompleto.";
  if (!luhnValido(d)) return "Número de cartão inválido.";
  return "";
}

function validarNome(v) {
  const partes = String(v ?? "").trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "Informe o nome impresso no cartão.";
  if (partes.length < 2) return "Digite o nome completo, como está no cartão.";
  return "";
}

function validarValidade(v, hoje = new Date()) {
  const m = String(v ?? "").match(/^(\d{2})\/(\d{2})$/);
  if (!m) return "Use o formato MM/AA.";
  const mes = Number(m[1]);
  const ano = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return "Mês inválido.";
  const fimDoMes = new Date(ano, mes, 0, 23, 59, 59);
  if (fimDoMes < hoje) return "Cartão vencido.";
  return "";
}

function validarCvv(v) {
  const d = soDigitos(v);
  if (!d) return "Informe o CVV.";
  if (d.length < 3 || d.length > 4) return "O CVV tem 3 ou 4 dígitos.";
  return "";
}

// Devolve { campo: mensagem } só com os campos inválidos.
export function validarCartao(c = {}) {
  const erros = {
    numero: validarNumero(c.numero),
    nome: validarNome(c.nome),
    validade: validarValidade(c.validade),
    cvv: validarCvv(c.cvv),
  };
  return Object.fromEntries(Object.entries(erros).filter(([, msg]) => msg));
}

export const finalDoCartao = (numero) => soDigitos(numero).slice(-4);
