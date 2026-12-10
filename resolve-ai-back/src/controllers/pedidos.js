import crypto from "node:crypto";
import { ler, proximoId, transacao } from "../db/index.js";
import { pedidoParaCliente } from "../lib/apresentar.js";
import { dataHora, hojeISO, validarISODate } from "../lib/datas.js";
import { conflito, naoEncontrado, requisicaoInvalida } from "../lib/erros.js";
import { distanciaKm } from "../lib/geo.js";
import { finalDoCartao, validarCartao } from "../lib/pagamento.js";
import { geocodificarSemFalhar } from "../services/geo.js";
import { buscarProfissional, horariosDoDia } from "./profissionais.js";

export const STATUS_PEDIDO = ["aguardando", "confirmado", "concluido", "cancelado", "recusado"];
const ABAS = ["aguardando", "confirmado", "concluido"];

function gerarNumeroPedido(pedidos) {
  let id;
  do id = `RA-${crypto.randomInt(100000, 1000000)}`;
  while (pedidos.some((p) => p.id === id));
  return id;
}

// Busca um pedido do cliente logado (404 também se for de outra pessoa).
function pedidoDoCliente(db, id, usuario) {
  const pedido = db.pedidos.find((p) => p.id === id && p.clienteId === usuario.id);
  if (!pedido) throw naoEncontrado("Pedido não encontrado.");
  return pedido;
}

// POST /api/pedidos
// { profissionalId, data, horario, endereco, bairro?, descricao, titulo?,
//   pagamento: { metodo: "pix" | "cartao", parcelas?, cartao?: { numero, nome, validade, cvv } } }
export async function criar(req, res) {
  const b = req.body ?? {};
  const campos = {};

  const data = validarISODate(b.data);
  if (!data) campos.data = "Escolha uma data válida.";
  else if (data < hojeISO()) campos.data = "A data não pode estar no passado.";
  if (!b.horario) campos.horario = "Escolha um horário.";
  if (!String(b.endereco ?? "").trim()) campos.endereco = "Informe o endereço de atendimento.";
  if (!String(b.descricao ?? "").trim()) campos.descricao = "Descreva o problema.";

  const pagamento = b.pagamento ?? {};
  if (!["pix", "cartao"].includes(pagamento.metodo)) campos.pagamento = "Escolha Pix ou cartão.";
  if (Object.keys(campos).length) throw requisicaoInvalida("Confira os dados do pedido.", campos);

  // Coordenadas do endereço para o mapa do prestador. Feito antes da transação
  // (que é síncrona); se a API de mapas falhar, o pedido é criado sem elas.
  const proAntes = buscarProfissional(ler(), b.profissionalId);
  const bairro = String(b.bairro ?? "").trim() || null;
  const local = await geocodificarSemFalhar(String(b.endereco).trim(), bairro, proAntes.cidade);

  const pedido = transacao((db) => {
    const pro = buscarProfissional(db, b.profissionalId);
    if (!pro.disponivel) throw conflito(`${pro.nome} não está aceitando novos chamados no momento.`);

    const slot = horariosDoDia(db, pro.id, data).find((h) => h.horario === b.horario);
    if (!slot) throw requisicaoInvalida("Horário inválido.", { horario: `Horários possíveis: ${db.config.horarios.join(", ")}.` });
    if (!slot.disponivel) throw conflito("Esse horário não está mais disponível. Escolha outro.");

    const total = pro.precoBase + db.config.taxaPlataforma;
    let dadosPagamento = { metodo: "pix", parcelas: 1 };

    if (pagamento.metodo === "cartao") {
      const erros = validarCartao(pagamento.cartao);
      if (Object.keys(erros).length) {
        throw requisicaoInvalida("Confira os dados do cartão.", Object.fromEntries(Object.entries(erros).map(([k, v]) => [`cartao.${k}`, v])));
      }
      const parcelas = Number(pagamento.parcelas ?? 1);
      if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > db.config.maxParcelas) {
        throw requisicaoInvalida(`Parcelamento em até ${db.config.maxParcelas}x.`, { parcelas: "Número de parcelas inválido." });
      }
      // Só guardamos o final do cartão — nunca o número completo nem o CVV.
      dadosPagamento = { metodo: "cartao", final: finalDoCartao(pagamento.cartao.numero), parcelas };
    }

    const agora = new Date();
    const novo = {
      id: gerarNumeroPedido(db.pedidos),
      clienteId: req.usuario.id,
      profissionalId: pro.id,
      titulo: String(b.titulo ?? "").trim() || `Serviço de ${pro.categoria.toLowerCase()}`,
      status: "aguardando",
      descricao: b.descricao.trim(),
      data,
      horario: b.horario,
      endereco: b.endereco.trim(),
      bairro,
      lat: local?.lat ?? null,
      lng: local?.lng ?? null,
      distanciaKm: distanciaKm(pro, local),
      valorServico: pro.precoBase,
      taxa: db.config.taxaPlataforma,
      total,
      pagamento: dadosPagamento,
      avaliacao: null,
      criadoEm: agora.toISOString(),
      expiraEm: new Date(agora.getTime() + db.config.minutosParaResponder * 60_000).toISOString(),
    };
    db.pedidos.push(novo);
    return pedidoParaCliente(novo, db);
  });

  res.status(201).json(pedido);
}

// GET /api/pedidos?status=aguardando|confirmado|concluido
export function listar(req, res) {
  const { status } = req.query;
  if (status && !STATUS_PEDIDO.includes(status)) throw requisicaoInvalida(`Status inválido. Use: ${STATUS_PEDIDO.join(", ")}.`);

  const db = ler();
  const meus = db.pedidos
    .filter((p) => p.clienteId === req.usuario.id)
    // Mais recentes (pela data do atendimento) primeiro.
    .sort((a, b) => dataHora(b.data, b.horario) - dataHora(a.data, a.horario));

  const contagens = { todos: meus.length, ...Object.fromEntries(ABAS.map((s) => [s, meus.filter((p) => p.status === s).length])) };
  const filtrados = status ? meus.filter((p) => p.status === status) : meus;

  res.json({ contagens, pedidos: filtrados.map((p) => pedidoParaCliente(p, db)) });
}

// GET /api/pedidos/:id
export function detalhe(req, res) {
  const db = ler();
  res.json(pedidoParaCliente(pedidoDoCliente(db, req.params.id, req.usuario), db));
}

// PATCH /api/pedidos/:id/cancelar
export function cancelar(req, res) {
  const pedido = transacao((db) => {
    const p = pedidoDoCliente(db, req.params.id, req.usuario);
    if (!["aguardando", "confirmado"].includes(p.status)) throw conflito("Só é possível cancelar pedidos aguardando ou confirmados.");
    p.status = "cancelado";
    p.canceladoEm = new Date().toISOString();
    return pedidoParaCliente(p, db);
  });
  res.json(pedido);
}

// POST /api/pedidos/:id/avaliacao  { nota: 1..5, comentario? }
export function avaliar(req, res) {
  const nota = Number(req.body?.nota);
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) throw requisicaoInvalida("A nota deve ser um número inteiro de 1 a 5.", { nota: "Escolha de 1 a 5 estrelas." });
  const comentario = String(req.body?.comentario ?? "").trim();

  const pedido = transacao((db) => {
    const p = pedidoDoCliente(db, req.params.id, req.usuario);
    if (p.status !== "concluido") throw conflito("Só é possível avaliar serviços concluídos.");
    if (p.avaliacao) throw conflito("Este serviço já foi avaliado.");

    const hoje = hojeISO();
    p.avaliacao = { nota, comentario, data: hoje };
    db.avaliacoes.push({
      id: proximoId(db.avaliacoes),
      profissionalId: p.profissionalId,
      pedidoId: p.id,
      autor: req.usuario.nome,
      nota,
      comentario,
      data: hoje,
    });

    // Média ponderada com as avaliações que o profissional já tinha.
    const pro = db.profissionais.find((x) => x.id === p.profissionalId);
    if (pro) {
      pro.nota = Math.round(((pro.nota * pro.avaliacoes + nota) / (pro.avaliacoes + 1)) * 10) / 10;
      pro.avaliacoes += 1;
    }
    return pedidoParaCliente(p, db);
  });

  res.status(201).json(pedido);
}
