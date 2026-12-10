// Busca do catálogo (GET /api/profissionais): texto, filtros, cidade e distância.

import { distanciaKm, mesmaCidade } from "./geo.js";
import { normalizar } from "./texto.js";

export { normalizar };

const palavras = (texto) => normalizar(texto).split(/[^a-z0-9]+/).filter(Boolean);

export function sugerirCategorias(categorias, texto) {
  const t = normalizar(texto);
  if (!t) return [];
  return categorias.filter((categoria) => normalizar(categoria).includes(t));
}

export const ORDENACOES = ["nota", "preco", "distancia"];

const comparadores = {
  nota: (a, b) => b.nota - a.nota || b.avaliacoes - a.avaliacoes,
  preco: (a, b) => a.precoBase - b.precoBase,
  // Quem não tem coordenada (distância null) vai para o fim.
  distancia: (a, b) => (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity),
};

export const SEM_FILTROS = {
  categorias: [],
  precoMin: null,
  precoMax: null,
  notaMin: null,
  distanciaMax: null,
  atendimento: [],
  cidade: null,
};

// filtros: { categorias: [], precoMin: number|null, precoMax, notaMin, distanciaMax, atendimento: [], cidade: string|null }
// origem: { lat, lng } a partir de onde a distância é medida (null = sem distância).
// Devolve cópias dos profissionais com `distanciaKm` calculada.
export function filtrarProfissionais(lista, termo, filtros, ordenacao = "nota", origem = null) {
  const tokens = palavras(termo);
  const f = { ...SEM_FILTROS, ...filtros };

  return lista
    .map((p) => ({ ...p, distanciaKm: distanciaKm(origem, p) }))
    .filter((p) => {
      if (f.cidade && !mesmaCidade(f.cidade, p.cidade)) return false;
      if (tokens.length) {
        // Cada palavra digitada precisa COMEÇAR alguma palavra do nome, bairro ou profissão.
        const alvo = [...palavras(`${p.nome} ${p.bairro}`), ...palavras(p.categoria)];
        if (!tokens.every((tk) => alvo.some((w) => w.startsWith(tk)))) return false;
      }
      if (f.categorias.length && !f.categorias.includes(p.categoria)) return false;
      if (f.precoMin !== null && p.precoBase < f.precoMin) return false;
      if (f.precoMax !== null && p.precoBase > f.precoMax) return false;
      if (f.notaMin !== null && p.nota < f.notaMin) return false;
      if (f.distanciaMax !== null && !(p.distanciaKm <= f.distanciaMax)) return false;
      if (f.atendimento.length && !p.atendimento.some((a) => f.atendimento.includes(a))) return false;
      return true;
    })
    .sort(comparadores[ordenacao] ?? comparadores.nota);
}
