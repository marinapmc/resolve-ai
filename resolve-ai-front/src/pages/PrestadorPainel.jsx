import { useState } from "react";
import { Link } from "react-router-dom";

import Icon from "../components/Icon.jsx";
import { Aviso, Carregando, Erro } from "../components/Estado.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../lib/api.js";
import { brl, corAvatar, diaDaAgenda, diaRelativo, hojeISO, iniciais, km, somarDias } from "../lib/formatar.js";

const btnSm =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-4 py-2 text-[0.85rem] disabled:opacity-60";

export default function PrestadorPainel() {
  const painel = useApi("/prestador/painel");
  const pendentes = useApi("/prestador/chamados", { status: "aguardando" });
  const [agendaCompleta, setAgendaCompleta] = useState(false);
  const hoje = hojeISO();
  const agenda = useApi("/prestador/agenda", { inicio: hoje, fim: somarDias(hoje, agendaCompleta ? 30 : 6) });

  const [ocupado, setOcupado] = useState(null);
  const [erroAcao, setErroAcao] = useState("");

  const alternarDisponibilidade = async (disponivel) => {
    setErroAcao("");
    painel.setDados((d) => ({ ...d, prestador: { ...d.prestador, disponivel } })); // otimista
    try {
      await api("/prestador/disponibilidade", { metodo: "PATCH", corpo: { disponivel } });
    } catch (e) {
      painel.setDados((d) => ({ ...d, prestador: { ...d.prestador, disponivel: !disponivel } }));
      setErroAcao(e.message);
    }
  };

  const aceitar = async (id) => {
    setOcupado(id);
    setErroAcao("");
    try {
      await api(`/prestador/chamados/${id}/aceitar`, { metodo: "POST" });
      pendentes.recarregar();
      agenda.recarregar();
      painel.recarregar();
    } catch (e) {
      setErroAcao(e.message);
    } finally {
      setOcupado(null);
    }
  };

  if (painel.erro) return <main id="main"><div className="container pt-8 pb-16"><Erro erro={painel.erro} aoTentarDeNovo={painel.recarregar} /></div></main>;
  if (!painel.dados) return <main id="main" className="container"><Carregando texto="Carregando seu painel…" /></main>;

  const { prestador, resumo } = painel.dados;
  const primeiroNome = prestador.nome.split(" ")[0];

  return (
    <main id="main">
      <div className="container pt-8 pb-16">
        <div className="flex flex-col items-start md:flex-row md:items-center justify-between gap-5 mb-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-24 text-[1.8rem] ${corAvatar(prestador.id)}`}>
              {iniciais(prestador.nome)}
            </div>
            <div>
              <h1 className="text-[1.6rem]">Olá, {primeiroNome}!</h1>
              <p className="text-ink-muted">
                {prestador.nome} · {prestador.categoria} ·{" "}
                <span className="inline-flex items-center gap-1.5 font-semibold text-[0.9rem]">
                  <Icon name="star" className="size-4 text-warning" /> {prestador.nota.toFixed(1)} ({prestador.avaliacoes})
                </span>
              </p>
              <Link to={`/perfil?pro=${prestador.id}`} className="text-primary text-[0.85rem] font-semibold hover:underline">
                Ver meu perfil público
              </Link>
            </div>
          </div>
          <label className="group flex items-center gap-3 font-semibold text-[0.92rem] cursor-pointer bg-surface border border-line px-[18px] py-2.5 rounded-full">
            <input
              type="checkbox"
              className="absolute opacity-0 w-0 h-0"
              checked={prestador.disponivel}
              onChange={(e) => alternarDisponibilidade(e.target.checked)}
            />
            <span className="relative w-[42px] h-6 rounded-full bg-line-strong transition-colors duration-200 shrink-0 group-has-[:checked]:bg-success">
              <span className="absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white transition-transform duration-200 group-has-[:checked]:translate-x-[18px]" />
            </span>
            <span>{prestador.disponivel ? "Disponível para novos chamados" : "Indisponível no momento"}</span>
          </label>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
          <Indicador icone="cash-multiple" cor="bg-success-light text-success" valor={brl(resumo.rendimentoMes)} rotulo="Rendimento este mês" />
          <Indicador icone="checkbox-marked-circle-outline" cor="bg-info-light text-primary" valor={resumo.chamadosConcluidos} rotulo="Chamados concluídos" />
          <Indicador icone="clipboard-clock-outline" cor="bg-warning-light text-warning-dark" valor={resumo.chamadosPendentes} rotulo="Chamados pendentes" />
          <Indicador icone="star" cor="bg-accent-light text-accent-dark" valor={resumo.avaliacaoMedia.toFixed(1)} rotulo="Avaliação média" />
        </div>

        <Aviso>{erroAcao}</Aviso>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
          <section className="bg-surface border border-line rounded-md shadow-sm px-7 py-6">
            <div className="flex items-baseline justify-between gap-4 flex-wrap mb-4">
              <div>
                <h2>Chamados pendentes</h2>
                <p className="mt-1.5">Aceite ou recuse dentro do prazo para manter sua nota de resposta</p>
              </div>
            </div>

            {pendentes.erro ? (
              <p className="text-danger-dark">{pendentes.erro.message}</p>
            ) : !pendentes.dados ? (
              <Carregando />
            ) : pendentes.dados.chamados.length === 0 ? (
              <p className="text-ink-muted py-6 text-center">Nenhum chamado pendente no momento.</p>
            ) : (
              pendentes.dados.chamados.map((c, i, todos) => (
                <article
                  key={c.id}
                  className={`flex flex-wrap md:flex-nowrap items-center gap-4 ${i === 0 ? "pt-1" : "pt-[18px]"} pb-[18px] ${i < todos.length - 1 ? "border-b border-line" : ""}`}
                >
                  <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-14 text-[1.1rem] ${corAvatar(c.cliente?.id)}`}>
                    {iniciais(c.cliente?.nome)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[1rem] mb-0.5">{c.titulo}</h3>
                    <p className="text-ink-muted text-[0.85rem]">
                      {c.cliente?.nome} · {km(c.distanciaKm)}{c.bairro ? ` · ${c.bairro}` : ""}
                    </p>
                    <p className="text-ink-muted text-[0.85rem]">
                      <Icon name="calendar" className="size-[15px] !align-text-bottom" /> {diaRelativo(c.data)}, {c.horario}
                      {c.minutosParaExpirar > 0 ? ` · responda em ${c.minutosParaExpirar} min` : " · prazo de resposta encerrado"}
                    </p>
                  </div>
                  <div className="flex flex-row items-stretch justify-between gap-2 shrink-0 w-full pt-3 mt-1 border-t border-line md:flex-col md:items-end md:w-auto md:pt-0 md:mt-0 md:border-t-0">
                    <strong>{brl(c.valorServico)}</strong>
                    <div className="flex gap-2 flex-1 flex-wrap md:flex-initial md:flex-nowrap">
                      <Link
                        to={`/prestador/chamado?id=${c.id}`}
                        className={`${btnSm} bg-transparent text-primary border-[1.5px] border-primary hover:bg-primary-light max-md:flex-[1_1_100%] max-md:min-w-0`}
                      >
                        Ver detalhes
                      </Link>
                      <button
                        type="button"
                        disabled={ocupado === c.id}
                        onClick={() => aceitar(c.id)}
                        className={`${btnSm} bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md max-md:flex-[1_1_100%] max-md:min-w-0`}
                      >
                        <Icon name="check" className="size-4" /> {ocupado === c.id ? "Aceitando…" : "Aceitar"}
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>

          <aside className="bg-surface border border-line rounded-md shadow-sm px-7 py-6">
            <h2 className="mb-0.5">{agendaCompleta ? "Próximos 30 dias" : "Sua semana"}</h2>
            <p className="text-ink-muted text-[0.85rem]">Chamados já confirmados</p>
            {agenda.erro ? (
              <p className="text-danger-dark my-[18px]">{agenda.erro.message}</p>
            ) : !agenda.dados ? (
              <Carregando />
            ) : agenda.dados.chamados.length === 0 ? (
              <p className="text-ink-muted my-[18px]">Nenhum chamado confirmado neste período.</p>
            ) : (
              <ul className="my-[18px] flex flex-col gap-1">
                {agenda.dados.chamados.map((c, i, todos) => {
                  const { semana, dia } = diaDaAgenda(c.data);
                  return (
                    <li key={c.id} className={`flex gap-3.5 py-3 ${i < todos.length - 1 ? "border-b border-line" : ""}`}>
                      <span className="text-center text-[0.75rem] text-ink-muted leading-[1.3] min-w-[34px]">
                        {semana}
                        <br />
                        <strong className="text-[1.05rem] text-ink font-heading">{dia}</strong>
                      </span>
                      <div>
                        <Link to={`/prestador/chamado?id=${c.id}`} className="block text-[0.9rem] mb-0.5 font-bold hover:text-primary">
                          {c.horario} — {c.titulo}
                        </Link>
                        <p className="text-ink-muted text-[0.85rem]">Cliente: {c.cliente?.nome}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setAgendaCompleta((v) => !v)}
              className="inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-[22px] py-3 text-[0.95rem] bg-transparent text-primary border-[1.5px] border-primary hover:bg-primary-light w-full"
            >
              {agendaCompleta ? "Ver só esta semana" : "Ver agenda completa"}
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Indicador({ icone, cor, valor, rotulo }) {
  return (
    <div className="flex items-center gap-3.5 bg-surface border border-line rounded-md shadow-sm p-[18px]">
      <span className={`size-[46px] rounded-full flex items-center justify-center shrink-0 ${cor}`}>
        <Icon name={icone} className="size-5" />
      </span>
      <div>
        <strong className="block font-heading text-[1.35rem]">{valor}</strong>
        <p className="text-ink-muted text-[0.85rem]">{rotulo}</p>
      </div>
    </div>
  );
}
