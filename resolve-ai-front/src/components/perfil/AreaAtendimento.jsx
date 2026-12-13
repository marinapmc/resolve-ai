import Icon from "../Icon.jsx";
import Mapa from "../Mapa.jsx";

import { cardSecao } from "../../lib/ui.js";

// Região onde o profissional fica. Mostramos um círculo, não o ponto exato,
// para não expor o endereço de ninguém.
export default function AreaAtendimento({ pro }) {
  if (!Number.isFinite(pro.lat) || !Number.isFinite(pro.lng)) return null;

  const atendeEmCasa = pro.atendimento?.includes("domicilio");

  return (
    <section className={cardSecao} aria-labelledby="titulo-area">
      <h2 id="titulo-area" className="text-[1.25rem] mb-1">Área de atendimento</h2>
      <p className="text-[0.9rem] mb-4 flex items-center gap-1.5">
        <Icon name="map-marker" className="size-4 text-primary" />
        Região de {pro.bairro}, {pro.cidade}
        {atendeEmCasa && " · vai até você"}
      </p>
      <Mapa
        rotulo={`Região de atendimento de ${pro.nome}`}
        circulos={[{ lat: pro.lat, lng: pro.lng, raio: 900 }]}
        className="h-[240px] md:h-[280px] rounded-md border border-line"
      />
      <p className="text-ink-muted text-[0.8rem] mt-2">Localização aproximada. O endereço exato só é compartilhado após a confirmação do serviço.</p>
    </section>
  );
}
