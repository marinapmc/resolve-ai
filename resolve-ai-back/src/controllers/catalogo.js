import { ler } from "../db/index.js";
import { ORDENACOES, filtrarProfissionais, sugerirCategorias } from "../lib/filtrarProfissionais.js";
import { resumoProfissional } from "../lib/apresentar.js";
import { requisicaoInvalida } from "../lib/erros.js";

// "a,b" ou ?x=a&x=b -> ["a", "b"]
const lista = (v) => (v === undefined ? [] : [v].flat().flatMap((s) => String(s).split(",")).map((s) => s.trim()).filter(Boolean));

// "" / ausente -> null; número inválido -> erro
function numero(v, nome) {
  if (v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) throw requisicaoInvalida(`O parâmetro "${nome}" precisa ser um número.`);
  return n;
}

// GET /api/categorias
export function listarCategorias(req, res) {
  const { categorias, pluralCategoria, atendimentos } = ler();
  res.json({ categorias, pluralCategoria, atendimentos });
}

// GET /api/categorias/sugestoes?q=
export function sugestoes(req, res) {
  res.json({ sugestoes: sugerirCategorias(ler().categorias, req.query.q ?? "") });
}

// GET /api/profissionais?q=&categorias=&precoMin=&precoMax=&notaMin=&distanciaMax=&atendimento=&ordenacao=
export function buscarProfissionais(req, res) {
  const q = req.query;
  const ordenacao = q.ordenacao ?? "nota";
  if (!ORDENACOES.includes(ordenacao)) {
    throw requisicaoInvalida(`Ordenação inválida. Use: ${ORDENACOES.join(", ")}.`);
  }

  const filtros = {
    categorias: lista(q.categorias ?? q.categoria),
    precoMin: numero(q.precoMin, "precoMin"),
    precoMax: numero(q.precoMax, "precoMax"),
    notaMin: numero(q.notaMin, "notaMin"),
    distanciaMax: numero(q.distanciaMax, "distanciaMax"),
    atendimento: lista(q.atendimento),
  };

  const resultados = filtrarProfissionais(ler().profissionais, q.q ?? "", filtros, ordenacao).map(resumoProfissional);
  res.json({ total: resultados.length, resultados });
}

// GET /api/profissionais/destaques?limite=4
export function destaques(req, res) {
  const limite = Math.min(Math.max(Number(req.query.limite) || 4, 1), 20);
  const resultados = filtrarProfissionais(
    ler().profissionais.filter((p) => p.disponivel),
    "",
    { categorias: [], precoMin: null, precoMax: null, notaMin: null, distanciaMax: null, atendimento: [] },
    "nota",
  )
    .slice(0, limite)
    .map(resumoProfissional);
  res.json({ resultados });
}

// GET /api/pagamento/config
export function configPagamento(req, res) {
  const { taxaPlataforma, maxParcelas } = ler().config;
  res.json({ taxaPlataforma, maxParcelas });
}
