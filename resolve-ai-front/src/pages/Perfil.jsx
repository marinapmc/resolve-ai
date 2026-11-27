import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import Icon from "../components/Icon.jsx";
import { Aviso, Carregando, Erro, Estrelas } from "../components/Estado.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../lib/api.js";
import { brl, corAvatar, dataCurta, hojeISO, iniciais, somarDias } from "../lib/formatar.js";

const inputCls =
  "w-full px-3.5 py-3 border-[1.5px] rounded-sm text-[0.95rem] transition focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-light)] border-line bg-surface";
const card = "bg-surface border border-line rounded-md shadow-sm";
const btnOutline =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-[22px] py-3 text-[0.95rem] bg-transparent text-primary border-[1.5px] border-primary hover:bg-primary-light w-full disabled:opacity-60";
const btnAccent =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-[22px] py-3 text-[0.95rem] bg-accent text-white shadow-sm hover:bg-accent-dark hover:shadow-md w-full";

// Amanhã, no formato AAAA-MM-DD (data inicial do agendamento).
const amanha = () => somarDias(hojeISO(), 1);

export default function Perfil() {
  const [params] = useSearchParams();
  const id = params.get("pro") || "1";
  const navigate = useNavigate();

  const { dados: pro, erro, carregando, recarregar } = useApi(`/profissionais/${id}`);
  const { dados: config } = useApi("/pagamento/config");

  // ---------- AVALIAÇÕES ("Ver todas" carrega as próximas páginas) ----------
  const [maisAvaliacoes, setMaisAvaliacoes] = useState({ lista: [], pagina: 0, total: null, carregando: false });
  useEffect(() => setMaisAvaliacoes({ lista: [], pagina: 0, total: null, carregando: false }), [id]);

  const carregarAvaliacoes = async () => {
    setMaisAvaliacoes((m) => ({ ...m, carregando: true }));
    try {
      const pagina = maisAvaliacoes.pagina + 1;
      const r = await api(`/profissionais/${id}/avaliacoes`, { params: { pagina, limite: 5 } });
      setMaisAvaliacoes((m) => ({ lista: [...m.lista, ...r.avaliacoes], pagina, total: r.total, carregando: false }));
    } catch {
      setMaisAvaliacoes((m) => ({ ...m, carregando: false }));
    }
  };
  const avaliacoes = maisAvaliacoes.pagina > 0 ? maisAvaliacoes.lista : pro?.avaliacoesRecentes ?? [];
  const temMaisAvaliacoes = maisAvaliacoes.total === null ? (pro?.avaliacoes ?? 0) > avaliacoes.length : maisAvaliacoes.total > avaliacoes.length;

  // ---------- AGENDAMENTO ----------
  const [form, setForm] = useState({ data: amanha(), horario: "", endereco: "", descricao: "" });
  const [erros, setErros] = useState({});
  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const horarios = useApi(form.data ? `/profissionais/${id}/horarios` : null, { data: form.data });
  const listaHorarios = horarios.dados?.horarios ?? [];

  // Se o horário escolhido deixou de estar livre (troca de data), limpa a escolha.
  useEffect(() => {
    if (form.horario && horarios.dados && !listaHorarios.some((h) => h.horario === form.horario && h.disponivel)) {
      setForm((f) => ({ ...f, horario: "" }));
    }
  }, [horarios.dados]); // eslint-disable-line react-hooks/exhaustive-deps

  const taxa = config?.taxaPlataforma ?? 0;

  function handleSubmit(event) {
    event.preventDefault();
    const e = {};
    if (!form.data) e.data = "Escolha uma data.";
    if (!form.horario) e.horario = "Escolha um horário disponível.";
    if (!form.endereco.trim()) e.endereco = "Informe o endereço de atendimento.";
    if (!form.descricao.trim()) e.descricao = "Descreva o problema.";
    setErros(e);
    if (Object.keys(e).length) return;

    // O agendamento vai pela URL: sobrevive a um recarregamento e ao redirecionamento do login.
    const qs = new URLSearchParams({ pro: String(pro.id), ...form, endereco: form.endereco.trim(), descricao: form.descricao.trim() });
    navigate(`/checkout?${qs}`);
  }

  if (erro) {
    return (
      <main id="main">
        <div className="container pt-8 pb-16">
          <Erro erro={erro} aoTentarDeNovo={erro.status === 404 ? undefined : recarregar} />
        </div>
      </main>
    );
  }
  if (carregando || !pro) return <main id="main" className="container"><Carregando texto="Carregando perfil…" /></main>;

  return (
    <main id="main">
      <div className="container pt-8 pb-16">
        <nav className="flex items-center gap-1.5 text-[0.88rem] text-ink-muted mb-5 flex-wrap" aria-label="breadcrumb">
          <Link to="/" className="hover:text-primary">Início</Link>
          <Icon name="chevron-right" className="size-4" />
          <Link to={`/catalogo?categoria=${encodeURIComponent(pro.categoria)}`} className="hover:text-primary">{pro.categoria}</Link>
          <Icon name="chevron-right" className="size-4" />
          <span>{pro.nome}</span>
        </nav>

        <section className={`${card} overflow-hidden mb-6`}>
          <div className="h-[140px] bg-brand-deep" />
          <div className="flex items-end gap-5 flex-wrap px-[18px] pb-5 md:px-7 md:pb-6">
            <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-32 text-[2.2rem] ${corAvatar(pro.id)} border-[5px] border-surface -mt-12 shadow-md`}>
              {iniciais(pro.nome)}
            </div>
            <div className="flex-1 min-w-[220px] pt-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1>{pro.nome}</h1>
                {pro.verificado && (
                  <span className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-3 py-[5px] rounded-full bg-success-light text-success-dark">
                    <Icon name="check-decagram" className="size-3.5" /> Verificado
                  </span>
                )}
                {!pro.disponivel && (
                  <span className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-3 py-[5px] rounded-full bg-warning-light text-warning-dark">
                    Indisponível no momento
                  </span>
                )}
              </div>
              <p className="text-ink-muted">{pro.categoria} · {pro.bairro} · {pro.cidade}</p>
              <div className="flex items-center gap-2 flex-wrap mt-2 text-[0.9rem]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[0.9rem]">
                  <Icon name="star" className="size-5 text-warning" /> {pro.nota.toFixed(1)}{" "}
                  <span className="text-ink-muted">({pro.avaliacoes} avaliações)</span>
                </span>
                <span className="text-ink-muted">·</span>
                <span className="text-ink-muted">
                  <Icon name="briefcase-outline" className="size-4 !align-text-bottom" /> {pro.chamadosConcluidos} chamados concluídos
                </span>
                <span className="text-ink-muted">·</span>
                <span className="text-ink-muted">
                  <Icon name="clock-outline" className="size-4 !align-text-bottom" /> Responde em ~{pro.tempoRespostaMin} min
                </span>
              </div>
            </div>
            <div className="flex flex-col items-stretch w-full md:items-end md:w-auto gap-1.5 pt-3">
              <span className="text-ink-muted text-[0.85rem]">a partir de</span>
              <strong className="font-heading text-[1.6rem] self-center md:self-auto">{brl(pro.precoBase)}</strong>
              <a href="#agendamento" className={`${btnAccent} mt-1`}>Agendar agora</a>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
          <div>
            <section className={`${card} px-7 py-6 mb-5`}>
              <h2 className="mb-3">Sobre</h2>
              <p>{pro.sobre}</p>
            </section>

            <section className={`${card} px-7 py-6 mb-5`}>
              <div className="flex items-baseline justify-between gap-4 flex-wrap mb-4">
                <h2 className="mb-3">Trabalhos anteriores</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 1].map((c, i) => (
                  <div key={i} className={`aspect-[4/3] rounded-sm opacity-90 avatar-c${c}`} />
                ))}
              </div>
            </section>

            <section className={`${card} px-7 py-6 mb-5`}>
              <div className="flex items-baseline justify-between gap-4 flex-wrap mb-4">
                <div>
                  <h2 className="mb-3">Avaliações</h2>
                  <p className="mt-1.5">{pro.avaliacoes} avaliações · nota média {pro.nota.toFixed(1)}</p>
                </div>
              </div>

              {avaliacoes.length === 0 && <p className="text-ink-muted py-4">Este profissional ainda não tem avaliações escritas.</p>}
              {avaliacoes.map((a, i) => (
                <article key={a.id} className={`flex gap-3.5 py-[18px] ${i < avaliacoes.length - 1 ? "border-b border-line" : ""}`}>
                  <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-9 text-[0.8rem] ${corAvatar(a.id + 2)}`}>
                    {iniciais(a.autor)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <strong>{a.autor}</strong>
                      <Estrelas nota={a.nota} />
                    </div>
                    <p className="text-ink-muted text-[0.85rem] mt-1.5">Serviço em {dataCurta(a.data)}</p>
                    {a.comentario && <p className="mt-1.5">{a.comentario}</p>}
                  </div>
                </article>
              ))}

              {temMaisAvaliacoes && avaliacoes.length > 0 && (
                <button type="button" className={btnOutline} onClick={carregarAvaliacoes} disabled={maisAvaliacoes.carregando}>
                  {maisAvaliacoes.carregando ? "Carregando…" : maisAvaliacoes.pagina === 0 ? "Ver todas as avaliações" : "Ver mais avaliações"}
                </button>
              )}
            </section>
          </div>

          <aside className={`${card} p-6 xl:sticky xl:top-below-header`} id="agendamento">
            <h2 className="mb-1">Agendar serviço</h2>
            <p className="text-ink-muted text-[0.85rem]">Escolha o melhor horário para você</p>

            {!pro.disponivel ? (
              <p className="mt-[18px] bg-warning-light text-warning-dark rounded-sm px-4 py-3.5 text-[0.9rem]">
                {pro.nome} não está aceitando novos chamados no momento. Tente mais tarde ou{" "}
                <Link to={`/catalogo?categoria=${encodeURIComponent(pro.categoria)}`} className="underline">veja outros profissionais</Link>.
              </p>
            ) : (
              <form className="mt-[18px]" onSubmit={handleSubmit} noValidate>
                <div className="mb-5">
                  <label htmlFor="data" className="block font-semibold text-[0.9rem] mb-2 text-ink">Data</label>
                  <input
                    className={`${inputCls} ${erros.data ? "!border-danger" : ""}`}
                    type="date"
                    id="data"
                    name="data"
                    min={hojeISO()}
                    value={form.data}
                    onChange={mudar("data")}
                  />
                  {erros.data && <p role="alert" className="mt-1.5 text-[0.82rem] text-danger-dark">{erros.data}</p>}
                </div>

                <div className="mb-5">
                  <span className="block font-semibold text-[0.9rem] mb-2 text-ink" id="horario-rotulo">Horário disponível</span>
                  {horarios.carregando && !horarios.dados ? (
                    <p className="text-ink-muted text-[0.85rem]">Carregando horários…</p>
                  ) : horarios.erro ? (
                    <p className="text-danger-dark text-[0.85rem]">{horarios.erro.message}</p>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2" role="radiogroup" aria-labelledby="horario-rotulo">
                      {listaHorarios.map((h) => (
                        <label
                          key={h.horario}
                          className={`block py-2.5 px-1.5 mb-2 border-[1.5px] border-line rounded-sm font-semibold text-[0.9rem] text-center text-ink transition has-[:checked]:border-primary has-[:checked]:bg-primary-light has-[:checked]:text-primary-dark ${
                            h.disponivel ? "cursor-pointer" : "opacity-40 line-through cursor-not-allowed"
                          }`}
                        >
                          <input
                            type="radio"
                            name="horario"
                            className="sr-only"
                            value={h.horario}
                            disabled={!h.disponivel}
                            checked={form.horario === h.horario}
                            onChange={mudar("horario")}
                          />{" "}
                          {h.horario}
                        </label>
                      ))}
                    </div>
                  )}
                  {listaHorarios.length > 0 && !listaHorarios.some((h) => h.disponivel) && (
                    <p className="text-ink-muted text-[0.85rem]">Nenhum horário livre nesta data. Escolha outro dia.</p>
                  )}
                  {erros.horario && <p role="alert" className="mt-1.5 text-[0.82rem] text-danger-dark">{erros.horario}</p>}
                </div>

                <div className="mb-5">
                  <label htmlFor="endereco" className="block font-semibold text-[0.9rem] mb-2 text-ink">Endereço de atendimento</label>
                  <div className="relative">
                    <Icon name="map-marker" className="size-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      className={`${inputCls.replace("px-3.5", "pl-11 pr-3.5")} ${erros.endereco ? "!border-danger" : ""}`}
                      type="text"
                      id="endereco"
                      name="endereco"
                      placeholder="Rua, número, bairro"
                      autoComplete="street-address"
                      value={form.endereco}
                      onChange={mudar("endereco")}
                    />
                  </div>
                  {erros.endereco && <p role="alert" className="mt-1.5 text-[0.82rem] text-danger-dark">{erros.endereco}</p>}
                </div>

                <div className="mb-5">
                  <label htmlFor="descricao" className="block font-semibold text-[0.9rem] mb-2 text-ink">Descreva o problema</label>
                  <textarea
                    className={`${inputCls} resize-y min-h-[100px] ${erros.descricao ? "!border-danger" : ""}`}
                    id="descricao"
                    name="descricao"
                    placeholder="Ex: disjuntor desarmando sozinho, preciso trocar tomadas..."
                    value={form.descricao}
                    onChange={mudar("descricao")}
                  />
                  {erros.descricao && <p role="alert" className="mt-1.5 text-[0.82rem] text-danger-dark">{erros.descricao}</p>}
                </div>

                <div className="bg-page rounded-sm px-4 py-3.5 mb-[18px] text-[0.9rem]">
                  <div className="flex justify-between py-1 text-ink-secondary">
                    <span>Valor do serviço</span>
                    <span>{brl(pro.precoBase)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-ink-secondary">
                    <span>Taxa da plataforma</span>
                    <span>{brl(taxa)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line mt-1.5 pt-2.5 pb-1 font-bold text-ink text-[1rem]">
                    <span>Total estimado</span>
                    <span>{brl(pro.precoBase + taxa)}</span>
                  </div>
                </div>

                <Aviso>{Object.keys(erros).length > 0 && "Preencha os campos destacados para continuar."}</Aviso>

                <button type="submit" className={btnAccent}>Confirmar e ir para pagamento</button>
                <p className="text-ink-muted text-[0.85rem] text-center mt-3">
                  <Icon name="lock-outline" className="size-3.5 !align-text-bottom" /> Pagamento só é liberado ao prestador após a confirmação do serviço.
                </p>
              </form>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
