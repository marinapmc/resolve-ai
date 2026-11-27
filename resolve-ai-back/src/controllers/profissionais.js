import { ler } from "../db/index.js";
import { avaliacaoPublica, detalheProfissional } from "../lib/apresentar.js";
import { dataHora, hojeISO, validarISODate } from "../lib/datas.js";
import { naoEncontrado, requisicaoInvalida } from "../lib/erros.js";

// Status que ocupam um horário na agenda do profissional.
export const STATUS_QUE_OCUPAM = ["aguardando", "confirmado"];

export function buscarProfissional(db, id) {
  const pro = db.profissionais.find((p) => p.id === Number(id));
  if (!pro) throw naoEncontrado("Profissional não encontrado.");
  return pro;
}

// Lista de horários do dia com a indicação de livre/ocupado.
export function horariosDoDia(db, profissionalId, data) {
  const agora = new Date();
  const ocupados = new Set(
    db.pedidos
      .filter((p) => p.profissionalId === profissionalId && p.data === data && STATUS_QUE_OCUPAM.includes(p.status))
      .map((p) => p.horario),
  );
  return db.config.horarios.map((horario) => ({
    horario,
    disponivel: !ocupados.has(horario) && dataHora(data, horario) > agora,
  }));
}

const avaliacoesDe = (db, id) =>
  db.avaliacoes.filter((a) => a.profissionalId === id).sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

// GET /api/profissionais/:id
export function detalhe(req, res) {
  const db = ler();
  const pro = buscarProfissional(db, req.params.id);
  res.json({
    ...detalheProfissional(pro, db.config.cidade),
    avaliacoesRecentes: avaliacoesDe(db, pro.id).slice(0, 3).map(avaliacaoPublica),
  });
}

// GET /api/profissionais/:id/avaliacoes?pagina=1&limite=10
export function avaliacoes(req, res) {
  const db = ler();
  const pro = buscarProfissional(db, req.params.id);
  const pagina = Math.max(Number(req.query.pagina) || 1, 1);
  const limite = Math.min(Math.max(Number(req.query.limite) || 10, 1), 50);

  const todas = avaliacoesDe(db, pro.id);
  res.json({
    total: todas.length,
    pagina,
    limite,
    avaliacoes: todas.slice((pagina - 1) * limite, pagina * limite).map(avaliacaoPublica),
  });
}

// GET /api/profissionais/:id/horarios?data=AAAA-MM-DD
export function horarios(req, res) {
  const db = ler();
  const pro = buscarProfissional(db, req.params.id);
  const data = req.query.data === undefined ? hojeISO() : validarISODate(req.query.data);
  if (!data) throw requisicaoInvalida("Data inválida. Use o formato AAAA-MM-DD.");
  res.json({ data, disponivel: pro.disponivel, horarios: horariosDoDia(db, pro.id, data) });
}
