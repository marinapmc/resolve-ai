// Mesma lógica de busca do front (resolve-ai-front/src/lib/filtrarProfissionais.js),
// agora rodando no servidor.

export const normalizar = (texto) =>
  String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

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
  distancia: (a, b) => a.distanciaKm - b.distanciaKm,
};

// filtros: { categorias: [], precoMin: number|null, precoMax, notaMin, distanciaMax, atendimento: [] }
export function filtrarProfissionais(lista, termo, filtros, ordenacao = "nota") {
  const tokens = palavras(termo);
  const f = filtros;

  return lista
    .filter((p) => {
      if (tokens.length) {
        // Cada palavra digitada precisa COMEÇAR alguma palavra do nome, bairro ou profissão.
        const alvo = [...palavras(`${p.nome} ${p.bairro}`), ...palavras(p.categoria)];
        if (!tokens.every((tk) => alvo.some((w) => w.startsWith(tk)))) return false;
      }
      if (f.categorias.length && !f.categorias.includes(p.categoria)) return false;
      if (f.precoMin !== null && p.precoBase < f.precoMin) return false;
      if (f.precoMax !== null && p.precoBase > f.precoMax) return false;
      if (f.notaMin !== null && p.nota < f.notaMin) return false;
      if (f.distanciaMax !== null && p.distanciaKm > f.distanciaMax) return false;
      if (f.atendimento.length && !p.atendimento.some((a) => f.atendimento.includes(a))) return false;
      return true;
    })
    .sort(comparadores[ordenacao] ?? comparadores.nota);
}
