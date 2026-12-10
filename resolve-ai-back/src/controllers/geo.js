import { ler } from "../db/index.js";
import { HttpError, requisicaoInvalida } from "../lib/erros.js";
import { coordenadaValida } from "../lib/geo.js";
import { coordenadasDaCidade, enderecoDoPonto, geocodificar, sugerirCidades } from "../services/geo.js";

// Falha de rede ao falar com IBGE/Nominatim vira 502 com mensagem amigável.
async function servicoExterno(fn) {
  try {
    return await fn();
  } catch (e) {
    console.warn("Serviço de geolocalização indisponível:", e.message);
    throw new HttpError(502, "Serviço de localização indisponível no momento. Tente de novo em instantes.");
  }
}

// GET /api/geo/cidades?q=sao car&limite=8
export async function cidades(req, res) {
  const limite = Math.min(Math.max(Number(req.query.limite) || 8, 1), 20);
  // Cidades onde já há profissionais aparecem primeiro.
  const atendidas = [...new Set(ler().profissionais.map((p) => p.cidade).filter(Boolean))];
  const lista = await servicoExterno(() => sugerirCidades(req.query.q ?? "", limite, atendidas));
  res.json({ cidades: lista });
}

// GET /api/geo/coordenadas?cidade=São Carlos, SP   (ou ?q=endereço livre)
export async function coordenadas(req, res) {
  const { cidade, q } = req.query;
  if (!cidade && !q) throw requisicaoInvalida('Informe "cidade" ou "q".');
  const ponto = await servicoExterno(() => (cidade ? coordenadasDaCidade(cidade) : geocodificar(q)));
  if (!ponto) throw new HttpError(404, "Local não encontrado.");
  res.json(ponto);
}

// GET /api/geo/reverso?lat=-22.01&lng=-47.89
export async function reverso(req, res) {
  const ponto = { lat: Number(req.query.lat), lng: Number(req.query.lng) };
  if (!coordenadaValida(ponto)) throw requisicaoInvalida("Coordenadas inválidas.");
  const endereco = await servicoExterno(() => enderecoDoPonto(ponto));
  if (!endereco?.cidade) throw new HttpError(404, "Não foi possível identificar a cidade dessa localização.");
  res.json({ ...endereco, ...ponto });
}
