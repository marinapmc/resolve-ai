import Icon from "../Icon.jsx";
import { Aviso } from "../Estado.jsx";
import { brl, dataLonga, km } from "../../lib/formatar.js";
import { botao, card } from "../../lib/ui.js";

const MENSAGEM = {
  confirmado: ["Você aceitou este chamado.", "bg-info-light text-primary-dark", "check-circle"],
  concluido: ["Serviço concluído.", "bg-success-light text-success-dark", "check-circle"],
  recusado: ["Você recusou este chamado.", "bg-danger-light text-danger-dark", "x-circle"],
  cancelado: ["O cliente cancelou este chamado.", "bg-danger-light text-danger-dark", "x-circle"],
};

const pagamento = (p) =>
  p?.metodo === "cartao" ? `Cartão final ${p.final}${p.parcelas > 1 ? ` · ${p.parcelas}x` : ""}` : "Pix";

function Item({ icone, rotulo, children }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-line last:border-b-0">
      <span className="size-9 rounded-full bg-page text-primary inline-flex items-center justify-center shrink-0">
        <Icon name={icone} className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <dt className="text-[0.78rem] text-ink-muted">{rotulo}</dt>
        <dd className="font-semibold text-[0.92rem] text-ink">{children}</dd>
      </div>
    </div>
  );
}

// Coluna lateral: valor, dados do atendimento e as ações (aceitar, recusar, concluir).
export default function ResumoChamado({ chamado: c, enviando, erro, aoAgir }) {
  const pendente = c.status === "aguardando";
  const [mensagem, cor, icone] = MENSAGEM[c.status] ?? [];
  const distancia = km(c.distanciaKm);

  return (
    <aside className={`${card} p-5 md:p-6 xl:sticky xl:top-below-header`} aria-label="Resumo do chamado">
      <p className="text-[0.82rem] text-ink-muted font-semibold uppercase tracking-wide">Você recebe</p>
      <strong className="block font-heading text-[2rem] leading-tight">{brl(c.valorServico)}</strong>
      <p className="text-[0.82rem] text-ink-muted">Cliente paga {brl(c.total)} (inclui taxa de {brl(c.taxa)})</p>

      <dl className="mt-4">
        <Item icone="calendar" rotulo="Quando">{dataLonga(c.data, c.horario)}</Item>
        {distancia && <Item icone="map-marker" rotulo="Distância">{distancia} da sua base</Item>}
        <Item icone="wallet" rotulo="Pagamento">{pagamento(c.pagamento)} · garantido pela plataforma</Item>
      </dl>

      <div className="mt-4">
        <Aviso>{erro}</Aviso>
      </div>

      {pendente ? (
        <>
          {c.minutosParaExpirar > 0 ? (
            <p className="flex items-center gap-2 bg-warning-light text-warning-dark px-3.5 py-2.5 rounded-sm text-[0.85rem] font-semibold mb-3">
              <Icon name="clock-outline" className="size-5" /> Responda em até {c.minutosParaExpirar} min
            </p>
          ) : (
            <p className="bg-page text-ink-secondary px-3.5 py-2.5 rounded-sm text-[0.85rem] font-semibold mb-3">Prazo de resposta encerrado</p>
          )}
          <div className="flex flex-col gap-2.5">
            <button className={botao("primario", { largo: true })} type="button" disabled={Boolean(enviando)} onClick={() => aoAgir("aceitar")}>
              <Icon name="check" className="size-5" /> {enviando === "aceitar" ? "Aceitando…" : "Aceitar chamado"}
            </button>
            <button className={botao("perigo", { largo: true })} type="button" disabled={Boolean(enviando)} onClick={() => aoAgir("recusar")}>
              <Icon name="close" className="size-5" /> {enviando === "recusar" ? "Recusando…" : "Recusar"}
            </button>
          </div>
        </>
      ) : (
        <>
          {mensagem && (
            <p className={`flex items-center gap-2 rounded-sm px-3.5 py-2.5 text-[0.9rem] font-semibold ${cor}`}>
              <Icon name={icone} className="size-5" /> {mensagem}
            </p>
          )}
          {c.status === "confirmado" && (
            <button className={`${botao("sucesso", { largo: true })} mt-3`} type="button" disabled={Boolean(enviando)} onClick={() => aoAgir("concluir")}>
              <Icon name="check-circle" className="size-5" /> {enviando ? "Salvando…" : "Marcar como concluído"}
            </button>
          )}
        </>
      )}
    </aside>
  );
}
