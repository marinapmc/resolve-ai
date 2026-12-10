// Cálculos geográficos puros (sem rede): distância, validação de coordenadas
// e comparação de nomes de cidade.

import { normalizar } from "./texto.js";

const RAIO_TERRA_KM = 6371;
const rad = (graus) => (graus * Math.PI) / 180;

// Coordenada válida? { lat, lng } com números dentro dos limites.
export const coordenadaValida = (c) =>
  Boolean(c) &&
  Number.isFinite(c.lat) &&
  Number.isFinite(c.lng) &&
  Math.abs(c.lat) <= 90 &&
  Math.abs(c.lng) <= 180;

// Distância em linha reta (fórmula de haversine), em km com 1 casa decimal.
// Devolve null se algum dos pontos não tiver coordenada.
export function distanciaKm(a, b) {
  if (!coordenadaValida(a) || !coordenadaValida(b)) return null;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * RAIO_TERRA_KM * Math.asin(Math.sqrt(h)) * 10) / 10;
}

// Centro geométrico de uma lista de pontos (ignora os sem coordenada).
export function centroide(pontos) {
  const validos = pontos.filter(coordenadaValida);
  if (!validos.length) return null;
  const soma = validos.reduce((s, p) => ({ lat: s.lat + p.lat, lng: s.lng + p.lng }), { lat: 0, lng: 0 });
  return { lat: soma.lat / validos.length, lng: soma.lng / validos.length };
}

// "São Carlos, SP" e "sao carlos - sp" e "São Carlos" viram a mesma chave.
// Sem UF, compara só o nome da cidade.
export function chaveCidade(texto) {
  const [nome = "", uf = ""] = String(texto ?? "").split(/\s*[,\-/]\s*/);
  return { nome: normalizar(nome), uf: normalizar(uf) };
}

export function mesmaCidade(a, b) {
  const x = chaveCidade(a);
  const y = chaveCidade(b);
  if (!x.nome || x.nome !== y.nome) return false;
  return !x.uf || !y.uf || x.uf === y.uf;
}
