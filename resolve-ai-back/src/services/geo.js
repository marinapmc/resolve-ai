// Acesso às APIs públicas de geografia, sempre com cache em memória:
//
//  - IBGE (servicodados.ibge.gov.br): lista oficial dos municípios, usada no
//    autocomplete de cidade. Baixada uma vez e reaproveitada.
//  - Nominatim (OpenStreetMap): endereço/cidade -> coordenadas e o inverso.
//    A política de uso pede no máximo 1 requisição por segundo, um User-Agent
//    que identifique a aplicação e nada de autocomplete, por isso as chamadas
//    passam por uma fila e só acontecem em ações explícitas do usuário.

import { normalizar } from "../lib/texto.js";

const IBGE_MUNICIPIOS = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado";
const NOMINATIM = process.env.NOMINATIM_URL || "https://nominatim.openstreetmap.org";
const USER_AGENT = process.env.GEO_USER_AGENT || "ResolveAi/0.1 (projeto academico)";
const TIMEOUT_MS = 6000;

async function buscarJSON(url, timeout = TIMEOUT_MS) {
  const resposta = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, "Accept-Language": "pt-BR" },
    signal: AbortSignal.timeout(timeout),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} em ${url}`);
  return resposta.json();
}

// ---------- MUNICÍPIOS (IBGE) ----------

let municipios = null; // [{ nome, uf, rotulo, chave }]
let carregandoMunicipios = null;

async function listaDeMunicipios() {
  if (municipios) return municipios;
  // Várias requisições simultâneas esperam o mesmo download.
  carregandoMunicipios ??= buscarJSON(IBGE_MUNICIPIOS, 15000)
    .then((dados) => {
      municipios = dados.map((m) => ({
        nome: m["municipio-nome"],
        uf: m["UF-sigla"],
        rotulo: `${m["municipio-nome"]}, ${m["UF-sigla"]}`,
        chave: normalizar(m["municipio-nome"]),
      }));
      return municipios;
    })
    .finally(() => {
      carregandoMunicipios = null;
    });
  return carregandoMunicipios;
}

// Cidades cujo nome começa com o texto (depois as que contêm o texto).
// "sao car" -> São Carlos, SP; "carlos" -> São Carlos, SP; "ribeirao preto sp" também funciona.
// `prioritarias`: rótulos ("São Carlos, SP") que vêm primeiro, ex.: cidades com profissionais.
export async function sugerirCidades(texto, limite = 8, prioritarias = []) {
  const [parteNome, parteUf = ""] = String(texto).split(",");
  let termo = normalizar(parteNome);
  let uf = normalizar(parteUf);
  // "ribeirao preto sp": a última palavra com 2 letras pode ser a UF
  const m = !uf && termo.match(/^(.*\S)\s+([a-z]{2})$/);
  if (m) [termo, uf] = [m[1], m[2]];
  if (termo.length < 2) return [];

  const lista = await listaDeMunicipios();
  const daUf = (c) => !uf || normalizar(c.uf) === uf;
  const destaque = new Set(prioritarias.map(normalizar));
  const peso = (c) => (destaque.has(normalizar(c.rotulo)) ? 0 : 2) + (c.chave.startsWith(termo) ? 0 : 1);
  return lista
    .filter((c) => c.chave.includes(termo) && daUf(c))
    .sort((a, b) => peso(a) - peso(b) || a.nome.length - b.nome.length || a.nome.localeCompare(b.nome))
    .slice(0, limite).map(({ nome, uf: sigla, rotulo }) => ({ nome, uf: sigla, rotulo }));
}

// ---------- NOMINATIM ----------

const cache = new Map();
let fila = Promise.resolve();
let ultimaChamada = 0;

// Garante o intervalo mínimo de 1s entre chamadas ao Nominatim.
function naFila(tarefa) {
  const execucao = fila.then(async () => {
    const espera = ultimaChamada + 1100 - Date.now();
    if (espera > 0) await new Promise((r) => setTimeout(r, espera));
    ultimaChamada = Date.now();
    return tarefa();
  });
  fila = execucao.catch(() => {});
  return execucao;
}

async function comCache(chave, buscar) {
  if (cache.has(chave)) return cache.get(chave);
  const valor = await naFila(buscar);
  cache.set(chave, valor);
  return valor;
}

const paraPonto = (r) => ({ lat: Number(r.lat), lng: Number(r.lon) });

// Texto livre (endereço, bairro, cidade) -> { lat, lng, rotulo } ou null.
export function geocodificar(texto) {
  const q = String(texto ?? "").trim();
  if (!q) return Promise.resolve(null);
  return comCache(`busca:${normalizar(q)}`, async () => {
    const url = `${NOMINATIM}/search?format=jsonv2&limit=1&countrycodes=br&q=${encodeURIComponent(q)}`;
    const [r] = await buscarJSON(url);
    return r ? { ...paraPonto(r), rotulo: r.display_name } : null;
  });
}

// "São Carlos, SP" -> centro da área urbana. O Nominatim devolve tanto o
// município inteiro (centro geométrico, às vezes na zona rural) quanto a
// cidade; preferimos a cidade.
export function coordenadasDaCidade(cidade) {
  const [nome, uf = ""] = String(cidade ?? "").split(",").map((s) => s.trim());
  if (!nome) return Promise.resolve(null);
  return comCache(`cidade:${normalizar(cidade)}`, async () => {
    const params = new URLSearchParams({ format: "jsonv2", limit: "5", countrycodes: "br", city: nome });
    if (uf) params.set("state", uf);
    const resultados = await buscarJSON(`${NOMINATIM}/search?${params}`);
    const r =
      resultados.find((x) => ["city", "town", "village"].includes(x.addresstype)) ?? resultados[0];
    return r ? paraPonto(r) : null;
  });
}

// Siglas das UFs pelo nome que o Nominatim devolve.
const UFS = {
  acre: "AC", alagoas: "AL", amapa: "AP", amazonas: "AM", bahia: "BA", ceara: "CE", "distrito federal": "DF",
  "espirito santo": "ES", goias: "GO", maranhao: "MA", "mato grosso": "MT", "mato grosso do sul": "MS",
  "minas gerais": "MG", para: "PA", paraiba: "PB", parana: "PR", pernambuco: "PE", piaui: "PI",
  "rio de janeiro": "RJ", "rio grande do norte": "RN", "rio grande do sul": "RS", rondonia: "RO",
  roraima: "RR", "santa catarina": "SC", "sao paulo": "SP", sergipe: "SE", tocantins: "TO",
};

// Coordenadas -> { cidade: "São Carlos, SP", bairro } ou null.
export function enderecoDoPonto({ lat, lng }) {
  // Arredonda (~100 m) para aproveitar o cache entre pontos vizinhos.
  const chave = `reverso:${lat.toFixed(3)},${lng.toFixed(3)}`;
  return comCache(chave, async () => {
    const url = `${NOMINATIM}/reverse?format=jsonv2&zoom=16&lat=${lat}&lon=${lng}`;
    const r = await buscarJSON(url);
    const a = r?.address;
    if (!a) return null;
    const nome = a.city || a.town || a.village || a.municipality;
    const uf = (a["ISO3166-2-lvl4"] || "").replace("BR-", "") || UFS[normalizar(a.state)] || "";
    return {
      cidade: nome ? (uf ? `${nome}, ${uf}` : nome) : null,
      bairro: a.suburb || a.neighbourhood || a.quarter || null,
    };
  });
}

// Versão "melhor esforço": nunca lança erro, devolve null se a API falhar.
// Usada ao gravar pedidos e cadastros, que não podem falhar por causa do mapa.
export async function geocodificarSemFalhar(...partes) {
  try {
    return await geocodificar(partes.filter(Boolean).join(", "));
  } catch (e) {
    console.warn("Geocodificação falhou:", e.message);
    return null;
  }
}
