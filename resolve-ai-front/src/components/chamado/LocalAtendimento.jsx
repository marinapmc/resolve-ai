import Icon from "../Icon.jsx";
import Mapa from "../Mapa.jsx";
import { km } from "../../lib/formatar.js";
import { linkGoogleMaps, linkRota } from "../../lib/geo.js";
import { botao, cardSecao } from "../../lib/ui.js";

const temCoordenada = (p) => p && Number.isFinite(p.lat) && Number.isFinite(p.lng);

// Endereço do cliente no mapa, junto com a base do prestador e a linha entre os dois.
export default function LocalAtendimento({ chamado: c }) {
  const destino = temCoordenada(c) ? { lat: c.lat, lng: c.lng } : null;
  const base = temCoordenada(c.prestador) ? { lat: c.prestador.lat, lng: c.prestador.lng } : null;
  const distancia = km(c.distanciaKm);
  const enderecoCompleto = [c.endereco, c.bairro, c.prestador?.cidade].filter(Boolean).join(", ");

  return (
    <section className={cardSecao} aria-labelledby="titulo-local">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <h2 id="titulo-local" className="text-[1.25rem]">Local do atendimento</h2>
          <p className="mt-1 text-ink flex items-start gap-1.5">
            <Icon name="map-marker" className="size-5 text-accent mt-0.5" />
            <span>
              <strong className="font-semibold">{c.endereco}</strong>
              {c.bairro && <span className="text-ink-secondary"> — {c.bairro}</span>}
              {c.prestador?.cidade && <span className="block text-ink-muted text-[0.88rem]">{c.prestador.cidade}</span>}
            </span>
          </p>
        </div>
        {distancia && (
          <span className="inline-flex items-center gap-1.5 bg-primary-light text-primary-dark font-semibold text-[0.85rem] rounded-full px-3 py-1.5">
            <Icon name="navigation" className="size-4" /> {distancia} de você
          </span>
        )}
      </div>

      {destino ? (
        <>
          <Mapa
            rotulo="Mapa do local do atendimento"
            rota={Boolean(base)}
            pontos={[
              { id: "cliente", ...destino, tipo: "cliente", texto: "Cliente", rotulo: `Atendimento: ${c.endereco}` },
              ...(base ? [{ id: "base", ...base, tipo: "pro", texto: "Você", rotulo: `Sua base: ${c.prestador.bairro}` }] : []),
            ]}
            className="h-[260px] md:h-[320px] rounded-md border border-line"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <p className="flex items-center gap-4 text-[0.82rem] text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-accent" /> Cliente</span>
              {base && <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-primary bg-surface" /> Sua base ({c.prestador.bairro})</span>}
            </p>
            <div className="flex gap-2 flex-wrap">
              <a href={linkRota(base, destino)} target="_blank" rel="noreferrer" className={botao("contorno", { tamanho: "sm" })}>
                <Icon name="directions" className="size-4" /> Ver rota
              </a>
              <a href={linkGoogleMaps(destino)} target="_blank" rel="noreferrer" className={botao("fantasma", { tamanho: "sm" })}>
                Google Maps <Icon name="link-external" className="size-4" />
              </a>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-md bg-page border border-dashed border-line-strong px-5 py-8 text-center">
          <Icon name="map-alt" className="size-8 text-ink-muted mx-auto mb-2" />
          <p className="text-[0.9rem] mb-3">Não foi possível localizar este endereço no mapa automaticamente.</p>
          <a
            href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(enderecoCompleto)}`}
            target="_blank"
            rel="noreferrer"
            className={botao("contorno", { tamanho: "sm" })}
          >
            Procurar no mapa <Icon name="link-external" className="size-4" />
          </a>
        </div>
      )}
    </section>
  );
}
