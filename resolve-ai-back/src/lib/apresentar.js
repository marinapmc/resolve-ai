// Monta o formato que a API devolve para cada entidade (sem campos internos como senhaHash).

import { dataHora } from "./datas.js";

export const usuarioPublico = ({ senhaHash, ...u }) => u;

export const resumoProfissional = (p) => ({
  id: p.id,
  nome: p.nome,
  categoria: p.categoria,
  nota: p.nota,
  avaliacoes: p.avaliacoes,
  distanciaKm: p.distanciaKm ?? null,
  bairro: p.bairro,
  cidade: p.cidade,
  lat: p.lat ?? null,
  lng: p.lng ?? null,
  precoBase: p.precoBase,
  atendimento: p.atendimento,
  descricao: p.descricao,
  verificado: p.verificado,
  disponivel: p.disponivel,
});

export const detalheProfissional = (p, cidadePadrao) => ({
  ...resumoProfissional(p),
  sobre: p.sobre,
  chamadosConcluidos: p.chamadosConcluidos,
  tempoRespostaMin: p.tempoRespostaMin,
  cidade: p.cidade ?? cidadePadrao,
});

export const avaliacaoPublica = ({ id, autor, nota, comentario, data }) => ({ id, autor, nota, comentario, data });

const pagamentoPublico = (p) =>
  p.metodo === "cartao" ? { metodo: "cartao", final: p.final, parcelas: p.parcelas } : { metodo: "pix" };

const camposPedido = (p) => ({
  id: p.id,
  titulo: p.titulo,
  descricao: p.descricao,
  status: p.status,
  data: p.data,
  horario: p.horario,
  endereco: p.endereco,
  bairro: p.bairro,
  lat: p.lat ?? null,
  lng: p.lng ?? null,
  distanciaKm: p.distanciaKm ?? null,
  valorServico: p.valorServico,
  taxa: p.taxa,
  total: p.total,
  pagamento: pagamentoPublico(p.pagamento),
  avaliacao: p.avaliacao,
  criadoEm: p.criadoEm,
});

// Visão do cliente: traz o profissional.
export function pedidoParaCliente(pedido, db) {
  const pro = db.profissionais.find((p) => p.id === pedido.profissionalId);
  return {
    ...camposPedido(pedido),
    profissional: pro ? { id: pro.id, nome: pro.nome, categoria: pro.categoria } : null,
  };
}

// Visão do prestador: traz o cliente e o prazo para responder.
// No detalhe vai também a localização do prestador, para o mapa do atendimento.
export function chamadoParaPrestador(pedido, db, { detalhe = false } = {}) {
  const cliente = db.usuarios.find((u) => u.id === pedido.clienteId);
  const pro = detalhe && db.profissionais.find((p) => p.id === pedido.profissionalId);
  const msRestantes = new Date(pedido.expiraEm).getTime() - Date.now();
  return {
    ...camposPedido(pedido),
    cliente: cliente
      ? {
          id: cliente.id,
          nome: cliente.nome,
          ...(detalhe && { clienteDesde: cliente.clienteDesde, notaCliente: cliente.notaCliente }),
        }
      : null,
    ...(pro && { prestador: { bairro: pro.bairro, cidade: pro.cidade, lat: pro.lat ?? null, lng: pro.lng ?? null } }),
    ...(pedido.status === "aguardando" && {
      expiraEm: pedido.expiraEm,
      minutosParaExpirar: Math.max(0, Math.ceil(msRestantes / 60_000)),
    }),
  };
}

// Ordena por data/horário do atendimento.
export const porDataDoAtendimento = (a, b) => dataHora(a.data, a.horario) - dataHora(b.data, b.horario);
