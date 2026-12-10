import { Link } from "react-router-dom";
import Avatar from "../Avatar.jsx";
import Icon from "../Icon.jsx";
import { brl, km } from "../../lib/formatar.js";
import { botao, card, seloCategoria } from "../../lib/ui.js";

// Cartão de um profissional na lista de resultados (e no mapa, em modo compacto).
export default function CardProfissional({ profissional: p, destacado = false, compacto = false }) {
  const distancia = km(p.distanciaKm);
  return (
    <article
      className={`${card} h-full flex flex-col transition hover:shadow-md ${compacto ? "p-4" : "p-[18px] hover:-translate-y-0.5"} ${
        destacado ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar nome={p.nome} id={p.id} tamanho={compacto ? "sm" : "md"} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[1.02rem] leading-snug truncate">
              <Link to={`/perfil?pro=${p.id}`} className="hover:text-primary">
                {p.nome}
              </Link>
            </h3>
            <span className="inline-flex items-center gap-1 font-semibold text-[0.88rem] shrink-0">
              <Icon name="star" className="size-4 text-warning" /> {p.nota.toFixed(1)}
              <span className="text-ink-muted font-normal">({p.avaliacoes})</span>
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={seloCategoria}>{p.categoria}</span>
            {p.verificado && (
              <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-success-dark">
                <Icon name="check-decagram" className="size-3.5" /> Verificado
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="text-ink-muted flex items-center gap-1 text-[0.85rem] mt-3">
        <Icon name="map-marker" className="size-4 shrink-0" />
        <span className="truncate">
          {distancia && <strong className="font-semibold text-ink-secondary">{distancia}</strong>}
          {distancia && " · "}
          {p.bairro}
          {p.cidade && `, ${p.cidade}`}
        </span>
      </p>

      {!compacto && <p className="text-[0.88rem] mt-2 flex-1 line-clamp-2">{p.descricao}</p>}

      <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-line">
        <div className="leading-tight">
          <span className="text-ink-muted text-[0.78rem]">a partir de</span>
          <strong className="block font-heading text-[1.1rem] text-ink">{brl(p.precoBase)}</strong>
        </div>
        <Link to={`/perfil?pro=${p.id}`} className={botao("primario", { tamanho: "sm" })}>
          Ver perfil
        </Link>
      </div>
    </article>
  );
}
