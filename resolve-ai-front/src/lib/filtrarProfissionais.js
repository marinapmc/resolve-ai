// Estado dos filtros do catálogo. A busca em si roda na API (GET /api/profissionais);
// aqui ficam só os valores iniciais, a conversão para query string e o autocomplete.

// Remove acentos e põe em minúsculas, para "eletrica" achar "Elétrica".
export const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// Sugestões de profissão para o que o usuário está digitando: as profissões
// cujo nome CONTÉM as letras digitadas ("ist" -> Eletricista, Diarista).
// Roda localmente sobre a lista vinda de GET /api/categorias, para não fazer
// uma requisição a cada tecla.
export function sugerirCategorias(categorias, texto) {
  const t = normalizar(texto);
  if (!t) return [];
  return categorias.filter((categoria) => normalizar(categoria).includes(t));
}

export const FILTROS_INICIAIS = {
  categorias: [],       // [] = todas
  precoMin: "",         // string, porque vem de <input type="number">
  precoMax: "",
  notaMin: null,        // null = qualquer
  distanciaMax: null,   // null = qualquer
  atendimento: [],      // [] = qualquer
};

export const ORDENACOES = {
  nota: "Mais bem avaliados",
  preco: "Menor preço",
  distancia: "Mais próximos",
};

// Filtros da tela -> parâmetros de GET /api/profissionais
// local: { rotulo, lat?, lng? } ou null (todas as cidades)
export const paramsDaBusca = (termo, f, ordenacao, local) => ({
  q: termo.trim(),
  categorias: f.categorias,
  precoMin: f.precoMin,
  precoMax: f.precoMax,
  notaMin: f.notaMin,
  distanciaMax: f.distanciaMax,
  atendimento: f.atendimento,
  ordenacao,
  cidade: local?.rotulo,
  lat: local?.lat,
  lng: local?.lng,
});

// Quantos filtros estão ativos (para mostrar o contador no botão "Filtros").
export function contarFiltros(f) {
  return (
    (f.categorias.length ? 1 : 0) +
    (f.precoMin !== "" || f.precoMax !== "" ? 1 : 0) +
    (f.notaMin !== null ? 1 : 0) +
    (f.distanciaMax !== null ? 1 : 0) +
    (f.atendimento.length ? 1 : 0)
  );
}
