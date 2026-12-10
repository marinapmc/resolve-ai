import { useEffect, useState } from "react";
import CardProfissional from "./CardProfissional.jsx";
import Icon from "../Icon.jsx";
import Mapa from "../Mapa.jsx";
import { botaoIcone } from "../../lib/ui.js";

// Resultados da busca no mapa: um marcador com o preço de cada profissional.
// Clicar num marcador mostra o cartão do profissional sobre o mapa.
export default function MapaResultados({ resultados, local, origem }) {
  const [selecionado, setSelecionado] = useState(null);
  const escolhido = resultados.find((p) => p.id === selecionado);

  // Se o profissional selecionado sumiu da busca, fecha o cartão.
  useEffect(() => {
    if (selecionado && !escolhido) setSelecionado(null);
  }, [selecionado, escolhido]);

  const semLocalizacao = resultados.filter((p) => p.lat === null || p.lng === null).length;

  const pontos = [
    ...resultados.map((p) => ({
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      rotulo: `${p.nome} · ${p.categoria}`,
      texto: `R$ ${Math.round(p.precoBase)}`,
    })),
    ...(local?.fonte === "gps" ? [{ id: "voce", lat: local.lat, lng: local.lng, tipo: "voce", rotulo: "Você está aqui" }] : []),
  ];

  return (
    <div className="relative">
      <Mapa
        pontos={pontos}
        centro={origem}
        selecionado={selecionado}
        aoSelecionar={(id) => id !== "voce" && setSelecionado(id)}
        rotulo="Mapa dos profissionais encontrados"
        className="h-[60vh] min-h-[380px] max-h-[640px] rounded-md border border-line"
      />
      {escolhido && (
        <div className="absolute left-3 right-3 bottom-3 z-[500] sm:left-auto sm:w-[340px]">
          <button
            type="button"
            className={`${botaoIcone} !size-8 absolute -top-3 -right-2 z-10 shadow-md`}
            aria-label="Fechar"
            onClick={() => setSelecionado(null)}
          >
            <Icon name="close" className="size-4" />
          </button>
          <div className="shadow-lg rounded-md">
            <CardProfissional profissional={escolhido} compacto />
          </div>
        </div>
      )}
      {semLocalizacao > 0 && (
        <p className="text-ink-muted text-[0.82rem] mt-2">
          {semLocalizacao === 1 ? "1 profissional não aparece" : `${semLocalizacao} profissionais não aparecem`} no mapa por
          não ter localização cadastrada.
        </p>
      )}
    </div>
  );
}
