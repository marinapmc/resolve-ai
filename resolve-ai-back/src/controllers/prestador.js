import { ler, transacao } from "../db/index.js";
import { chamadoParaPrestador, porDataDoAtendimento } from "../lib/apresentar.js";
import { hojeISO, somarDias, validarISODate } from "../lib/datas.js";
import { conflito, naoEncontrado, proibido, requisicaoInvalida } from "../lib/erros.js";
import { STATUS_PEDIDO } from "./pedidos.js";

function profissionalDoUsuario(db, usuario) {
  const pro = db.profissionais.find((p) => p.id === usuario.profissionalId);
  if (!pro) throw proibido("Sua conta não está vinculada a um perfil de prestador.");
  return pro;
}

function chamadoDoPrestador(db, id, pro) {
  const pedido = db.pedidos.find((p) => p.id === id && p.profissionalId === pro.id);
  if (!pedido) throw naoEncontrado("Chamado não encontrado.");
  return pedido;
}

// GET /api/prestador/painel
export function painel(req, res) {
  const db = ler();
  const pro = profissionalDoUsuario(db, req.usuario);
  const meus = db.pedidos.filter((p) => p.profissionalId === pro.id);
  const mesAtual = hojeISO().slice(0, 7); // "AAAA-MM"

  res.json({
    prestador: {
      id: pro.id,
      nome: pro.nome,
      categoria: pro.categoria,
      nota: pro.nota,
      avaliacoes: pro.avaliacoes,
      disponivel: pro.disponivel,
    },
    resumo: {
      rendimentoMes: meus
        .filter((p) => p.status === "concluido" && p.data.startsWith(mesAtual))
        .reduce((soma, p) => soma + p.valorServico, 0),
      chamadosConcluidos: pro.chamadosConcluidos,
      chamadosPendentes: meus.filter((p) => p.status === "aguardando").length,
      avaliacaoMedia: pro.nota,
    },
  });
}

// PATCH /api/prestador/disponibilidade  { disponivel: boolean }
export function disponibilidade(req, res) {
  const { disponivel } = req.body ?? {};
  if (typeof disponivel !== "boolean") throw requisicaoInvalida('Envie { "disponivel": true | false }.');

  const resultado = transacao((db) => {
    const pro = profissionalDoUsuario(db, req.usuario);
    pro.disponivel = disponivel;
    return { disponivel: pro.disponivel };
  });
  res.json(resultado);
}

// GET /api/prestador/chamados?status=aguardando
export function listarChamados(req, res) {
  const status = req.query.status ?? "aguardando";
  if (!STATUS_PEDIDO.includes(status)) throw requisicaoInvalida(`Status inválido. Use: ${STATUS_PEDIDO.join(", ")}.`);

  const db = ler();
  const pro = profissionalDoUsuario(db, req.usuario);
  const chamados = db.pedidos
    .filter((p) => p.profissionalId === pro.id && p.status === status)
    .sort(porDataDoAtendimento)
    .map((p) => chamadoParaPrestador(p, db));
  res.json({ chamados });
}

// GET /api/prestador/chamados/:id
export function detalheChamado(req, res) {
  const db = ler();
  const pro = profissionalDoUsuario(db, req.usuario);
  res.json(chamadoParaPrestador(chamadoDoPrestador(db, req.params.id, pro), db, { detalhe: true }));
}

// Muda o status de um chamado validando o status atual.
const mudarStatus = (de, para, mensagem, extra) => (req, res) => {
  const chamado = transacao((db) => {
    const pro = profissionalDoUsuario(db, req.usuario);
    const p = chamadoDoPrestador(db, req.params.id, pro);
    if (p.status !== de) throw conflito(mensagem);
    p.status = para;
    p[`${para}Em`] = new Date().toISOString();
    extra?.(p, pro);
    return chamadoParaPrestador(p, db, { detalhe: true });
  });
  res.json(chamado);
};

// POST /api/prestador/chamados/:id/aceitar
export const aceitar = mudarStatus("aguardando", "confirmado", "Só é possível aceitar chamados aguardando resposta.");

// POST /api/prestador/chamados/:id/recusar
export const recusar = mudarStatus("aguardando", "recusado", "Só é possível recusar chamados aguardando resposta.");

// POST /api/prestador/chamados/:id/concluir
export const concluir = mudarStatus("confirmado", "concluido", "Só é possível concluir chamados confirmados.", (p, pro) => {
  pro.chamadosConcluidos += 1;
});

// GET /api/prestador/agenda?inicio=AAAA-MM-DD&fim=AAAA-MM-DD  (padrão: próximos 7 dias)
export function agenda(req, res) {
  const inicio = req.query.inicio === undefined ? hojeISO() : validarISODate(req.query.inicio);
  const fim = req.query.fim === undefined && inicio ? somarDias(inicio, 6) : validarISODate(req.query.fim);
  if (!inicio || !fim) throw requisicaoInvalida("Datas inválidas. Use o formato AAAA-MM-DD.");
  if (fim < inicio) throw requisicaoInvalida("A data final deve ser depois da inicial.");

  const db = ler();
  const pro = profissionalDoUsuario(db, req.usuario);
  const chamados = db.pedidos
    .filter((p) => p.profissionalId === pro.id && p.status === "confirmado" && p.data >= inicio && p.data <= fim)
    .sort(porDataDoAtendimento)
    .map((p) => chamadoParaPrestador(p, db));
  res.json({ inicio, fim, chamados });
}
