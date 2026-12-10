import Avatar from "../Avatar.jsx";
import Icon from "../Icon.jsx";
import { brl } from "../../lib/formatar.js";
import { botao, card, selo } from "../../lib/ui.js";

// Capa do perfil: avatar, nome, selos, números e o preço com o atalho para agendar.
export default function CabecalhoPerfil({ pro }) {
  return (
    <section className={`${card} overflow-hidden mb-6`}>
      <div className="h-[96px] md:h-[140px] bg-brand-deep" />
      <div className="flex flex-col md:flex-row md:items-end gap-4 md:gap-5 px-5 pb-5 md:px-7 md:pb-6">
        <Avatar nome={pro.nome} id={pro.id} tamanho="xl" className="!size-24 md:!size-32 !text-[1.8rem] md:!text-[2.2rem] border-[5px] border-surface -mt-12 md:-mt-14 shadow-md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-[clamp(1.6rem,1.3rem+1.2vw,2.3rem)]">{pro.nome}</h1>
            {pro.verificado && (
              <span className={`${selo} bg-success-light text-success-dark`}>
                <Icon name="check-decagram" className="size-3.5" /> Verificado
              </span>
            )}
            {!pro.disponivel && <span className={`${selo} bg-warning-light text-warning-dark`}>Indisponível no momento</span>}
          </div>
          <p className="text-ink-muted mt-0.5">
            {pro.categoria} · {pro.bairro}, {pro.cidade}
          </p>
          <ul className="flex items-center gap-x-4 gap-y-1.5 flex-wrap mt-2 text-[0.9rem] text-ink-muted">
            <li className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Icon name="star" className="size-5 text-warning" /> {pro.nota.toFixed(1)}
              <span className="text-ink-muted font-normal">({pro.avaliacoes} avaliações)</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="briefcase-outline" className="size-4" /> {pro.chamadosConcluidos} chamados concluídos
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="clock-outline" className="size-4" /> Responde em ~{pro.tempoRespostaMin} min
            </li>
          </ul>
        </div>
        <div className="flex md:flex-col items-center md:items-end justify-between gap-3 md:gap-1.5 pt-4 md:pt-0 border-t border-line md:border-0">
          <div className="md:text-right leading-tight">
            <span className="text-ink-muted text-[0.82rem]">a partir de</span>
            <strong className="block font-heading text-[1.6rem]">{brl(pro.precoBase)}</strong>
          </div>
          <a href="#agendamento" className={`${botao("destaque")} md:mt-1`}>
            Agendar agora
          </a>
        </div>
      </div>
    </section>
  );
}
