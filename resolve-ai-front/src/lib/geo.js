// Localização no front: GPS do navegador + rotas /api/geo do back
// (que conversam com IBGE e OpenStreetMap/Nominatim).

import { api } from "./api.js";

export const CIDADE_PADRAO = "São Carlos, SP";

// Local da busca: { rotulo: "São Carlos, SP", lat?, lng?, fonte: "cidade" | "gps" }
// null = todas as cidades.
export const localPadrao = () => ({ rotulo: CIDADE_PADRAO, fonte: "cidade" });

// Texto digitado ("araraq", "ribeirao preto sp") -> cidade oficial com coordenadas.
// Devolve null se nenhuma cidade combinar.
export async function resolverCidade(texto) {
  const { cidades } = await api("/geo/cidades", {
    params: { q: texto, limite: 1 },
  });
  if (!cidades.length) return null;
  return comCoordenadas(cidades[0].rotulo);
}

// Busca o centro da cidade; se a API de mapas falhar, segue só com o nome
// (o back calcula a distância a partir dos próprios profissionais).
export async function comCoordenadas(rotulo) {
  try {
    const { lat, lng } = await api("/geo/coordenadas", {
      params: { cidade: rotulo },
    });
    return { rotulo, lat, lng, fonte: "cidade" };
  } catch {
    return { rotulo, fonte: "cidade" };
  }
}

const ERROS_GPS = {
  1: "Permissão de localização negada. Libere o acesso no navegador ou digite a cidade.",
  2: "Não foi possível obter sua localização agora.",
  3: "A localização demorou demais para responder. Tente de novo.",
};

// Pede a posição ao navegador e descobre a cidade (GET /api/geo/reverso).
export function minhaLocalizacao() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error("Seu navegador não oferece localização. Digite a cidade."),
      );

      return;
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const r = await api("/geo/reverso", {
            params: { lat: coords.latitude, lng: coords.longitude },
          });
          resolve({
            rotulo: r.cidade,
            bairro: r.bairro,
            lat: coords.latitude,
            lng: coords.longitude,
            fonte: "gps",
          });
        } catch (e) {
          reject(e);
        }
      },
      (erro) => reject(new Error(ERROS_GPS[erro.code] ?? ERROS_GPS[2])),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60_000 },
    );
  });
}

// Links para traçar rota em apps de mapa.
export const linkRota = (origem, destino) =>
  origem
    ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origem.lat},${origem.lng};${destino.lat},${destino.lng}`
    : `https://www.openstreetmap.org/?mlat=${destino.lat}&mlon=${destino.lng}#map=16/${destino.lat}/${destino.lng}`;

export const linkGoogleMaps = (destino) =>
  `https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}`;
