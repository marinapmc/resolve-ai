import { ler } from "../db/index.js";
import { ORDENACOES, SEM_FILTROS, filtrarProfissionais, sugerirCategorias } from "../lib/filtrarProfissionais.js";
import { centroide, coordenadaValida, mesmaCidade } from "../lib/geo.js";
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

// Ponto de onde medir as distâncias:
//  1. lat/lng enviados (localização do usuário ou centro da cidade escolhida);
//  2. a cidade padrão do sistema, quando a busca é nela (ou não tem cidade);
//  3. o centro dos profissionais daquela cidade.
function origemDaBusca(db, cidade, lat, lng) {
  const enviada = { lat, lng };
  if (coordenadaValida(enviada)) return enviada;
  if (!cidade || mesmaCidade(cidade, db.config.cidade)) return db.config.centro ?? null;
  return centroide(db.profissionais.filter((p) => mesmaCidade(cidade, p.cidade)));
}

// GET /api/profissionais?q=&categorias=&precoMin=&precoMax=&notaMin=&distanciaMax=&atendimento=&ordenacao=
//                       &cidade=São Carlos, SP&lat=&lng=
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
    cidade: String(q.cidade ?? "").trim() || null,
  };

  const db = ler();
  const origem = origemDaBusca(db, filtros.cidade, numero(q.lat, "lat"), numero(q.lng, "lng"));
  const resultados = filtrarProfissionais(db.profissionais, q.q ?? "", filtros, ordenacao, origem).map(resumoProfissional);
  res.json({ total: resultados.length, origem, resultados });
}

// GET /api/profissionais/destaques?limite=4
export function destaques(req, res) {
  const limite = Math.min(Math.max(Number(req.query.limite) || 4, 1), 20);
  const db = ler();
  const resultados = filtrarProfissionais(
    db.profissionais.filter((p) => p.disponivel),
    "",
    SEM_FILTROS,
    "nota",
    db.config.centro,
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
