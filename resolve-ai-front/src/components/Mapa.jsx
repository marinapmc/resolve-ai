import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Mapa (Leaflet + mapa base do OpenStreetMap).
//
//   <Mapa
//     pontos={[{ id: 1, lat, lng, tipo: "pro" | "cliente" | "voce", rotulo: "Rafael", texto: "R$ 90" }]}
//     circulos={[{ lat, lng, raio: 800 }]}     // em metros
//     rota                                     // liga os dois primeiros pontos com uma linha
//     selecionado={1} aoSelecionar={(id) => …}
//     centro={{ lat, lng }}                    // usado quando não há pontos
//   />
//
// O mapa se ajusta para mostrar todos os pontos sempre que eles mudam.

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATRIBUICAO = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const AZUL = "#2F6FED"; // = --color-primary (atributos SVG não aceitam var())

const escapar = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function icone({ tipo = "pro", texto, ativo }) {
  const html = `<span class="marcador marcador-${tipo}${ativo ? " ativo" : ""}">${texto ? escapar(texto) : ""}</span>`;
  return L.divIcon({ html, className: "marcador-caixa", iconSize: null, iconAnchor: [0, 0] });
}

export default function Mapa({ pontos = [], circulos = [], rota = false, centro, zoom = 13, selecionado, aoSelecionar, className = "", rotulo = "Mapa" }) {
  const elemento = useRef(null);
  const mapa = useRef(null);
  const camada = useRef(null);
  const aoSelecionarRef = useRef(aoSelecionar);
  aoSelecionarRef.current = aoSelecionar;

  // Cria o mapa uma vez.
  useEffect(() => {
    const m = L.map(elemento.current, { scrollWheelZoom: false, zoomControl: true });
    L.tileLayer(TILES, { attribution: ATRIBUICAO, maxZoom: 19 }).addTo(m);
    // A rolagem da página não dá zoom no mapa sem querer: só depois de clicar nele.
    m.on("click focus", () => m.scrollWheelZoom.enable());
    m.on("mouseout blur", () => m.scrollWheelZoom.disable());
    camada.current = L.layerGroup().addTo(m);
    mapa.current = m;

    // Recalcula o tamanho quando o container muda (ex.: troca lista/mapa, painel abre).
    const obs = new ResizeObserver(() => m.invalidateSize());
    obs.observe(elemento.current);
    return () => {
      obs.disconnect();
      m.remove();
    };
  }, []);

  const validos = pontos.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  const chavePontos = JSON.stringify([validos.map((p) => [p.id, p.lat, p.lng]), circulos, centro]);

  // Desenha marcadores, círculos e rota.
  useEffect(() => {
    const grupo = camada.current;
    grupo.clearLayers();
    for (const c of circulos) {
      L.circle([c.lat, c.lng], {
        radius: c.raio,
        color: AZUL,
        weight: 1.5,
        fillColor: AZUL,
        fillOpacity: 0.12,
      }).addTo(grupo);
    }
    if (rota && validos.length >= 2) {
      L.polyline([[validos[0].lat, validos[0].lng], [validos[1].lat, validos[1].lng]], {
        color: AZUL,
        weight: 3,
        dashArray: "6 8",
      }).addTo(grupo);
    }
    for (const p of validos) {
      const ativo = p.id === selecionado;
      const marcador = L.marker([p.lat, p.lng], {
        icon: icone({ ...p, ativo }),
        keyboard: Boolean(aoSelecionarRef.current),
        title: p.rotulo,
        alt: p.rotulo,
        zIndexOffset: ativo ? 1000 : 0,
      }).addTo(grupo);
      if (p.rotulo) marcador.bindTooltip(escapar(p.rotulo), { direction: "top", offset: [0, -14] });
      marcador.on("click", () => aoSelecionarRef.current?.(p.id));
    }
  }, [chavePontos, selecionado, rota]); // eslint-disable-line react-hooks/exhaustive-deps

  // Enquadra tudo quando o conjunto de pontos muda (não quando só a seleção muda).
  useEffect(() => {
    const m = mapa.current;
    const coords = [...validos.map((p) => [p.lat, p.lng]), ...circulos.map((c) => [c.lat, c.lng])];
    if (coords.length === 1 && !circulos.length) m.setView(coords[0], 15);
    else if (coords.length) {
      const limites = L.latLngBounds(coords);
      for (const c of circulos) limites.extend(L.latLng(c.lat, c.lng).toBounds(c.raio * 2));
      m.fitBounds(limites, { padding: [36, 36], maxZoom: 15 });
    } else if (centro) m.setView([centro.lat, centro.lng], zoom);
    else m.setView([-14.2, -51.9], 4); // Brasil inteiro
  }, [chavePontos]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={elemento}
      role="region"
      aria-label={rotulo}
      // isolate: os painéis do Leaflet (z-index 400+) ficam abaixo do header fixo.
      className={`mapa isolate z-0 bg-page ${className}`}
    />
  );
}
