import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { Aviso } from "../Estado.jsx";
import { useApi } from "../../hooks/useApi.js";
import { brl, hojeISO, somarDias } from "../../lib/formatar.js";
import { botao, card, iconeDoCampo, input, inputComIcone, inputErro, msgErro, rotulo } from "../../lib/ui.js";

// Amanhã, no formato AAAA-MM-DD (data inicial do agendamento).
const amanha = () => somarDias(hojeISO(), 1);

function Campo({ id, titulo, erro, children }) {
  return (
    <div className="mb-5">
      {id ? <label htmlFor={id} className={rotulo}>{titulo}</label> : <span className={rotulo} id="horario-rotulo">{titulo}</span>}
      {children}
      {erro && <p role="alert" className={msgErro}>{erro}</p>}
    </div>
  );
}

// Coluna "Agendar serviço" do perfil. Valida e manda os dados pela URL para o checkout.
export default function FormAgendamento({ pro }) {
  const navigate = useNavigate();
  const { dados: config } = useApi("/pagamento/config");
  const taxa = config?.taxaPlataforma ?? 0;

  const [form, setForm] = useState({ data: amanha(), horario: "", endereco: "", descricao: "" });
  const [erros, setErros] = useState({});
  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const horarios = useApi(form.data ? `/profissionais/${pro.id}/horarios` : null, { data: form.data });
  const listaHorarios = horarios.dados?.horarios ?? [];

  // Se o horário escolhido deixou de estar livre (troca de data), limpa a escolha.
  useEffect(() => {
    if (form.horario && horarios.dados && !listaHorarios.some((h) => h.horario === form.horario && h.disponivel)) {
      setForm((f) => ({ ...f, horario: "" }));
    }
  }, [horarios.dados]); // eslint-disable-line react-hooks/exhaustive-deps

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

  return (
    <aside className={`${card} p-5 md:p-6 xl:sticky xl:top-below-header scroll-mt-below-header`} id="agendamento" aria-labelledby="titulo-agendar">
      <h2 id="titulo-agendar" className="text-[1.3rem] mb-0.5">Agendar serviço</h2>
      <p className="text-ink-muted text-[0.85rem]">Escolha o melhor horário para você</p>

      {!pro.disponivel ? (
        <p className="mt-[18px] bg-warning-light text-warning-dark rounded-sm px-4 py-3.5 text-[0.9rem]">
          {pro.nome} não está aceitando novos chamados no momento. Tente mais tarde ou{" "}
          <Link to={`/catalogo?categoria=${encodeURIComponent(pro.categoria)}`} className="underline">veja outros profissionais</Link>.
        </p>
      ) : (
        <form className="mt-[18px]" onSubmit={handleSubmit} noValidate>
          <Campo id="data" titulo="Data" erro={erros.data}>
            <input className={`${input} ${erros.data ? inputErro : ""}`} type="date" id="data" name="data" min={hojeISO()} value={form.data} onChange={mudar("data")} />
          </Campo>

          <Campo titulo="Horário disponível" erro={erros.horario}>
            {horarios.carregando && !horarios.dados ? (
              <p className="text-ink-muted text-[0.85rem]">Carregando horários…</p>
            ) : horarios.erro ? (
              <p className="text-danger-dark text-[0.85rem]">{horarios.erro.message}</p>
            ) : (
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="horario-rotulo">
                {listaHorarios.map((h) => (
                  <label
                    key={h.horario}
                    className={`block py-2.5 px-1.5 border-[1.5px] border-line rounded-sm font-semibold text-[0.9rem] text-center text-ink transition has-[:checked]:border-primary has-[:checked]:bg-primary-light has-[:checked]:text-primary-dark has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                      h.disponivel ? "cursor-pointer hover:border-primary" : "opacity-40 line-through cursor-not-allowed"
                    }`}
                  >
                    <input type="radio" name="horario" className="sr-only" value={h.horario} disabled={!h.disponivel} checked={form.horario === h.horario} onChange={mudar("horario")} />
                    {h.horario}
                  </label>
                ))}
              </div>
            )}
            {listaHorarios.length > 0 && !listaHorarios.some((h) => h.disponivel) && (
              <p className="text-ink-muted text-[0.85rem] mt-2">Nenhum horário livre nesta data. Escolha outro dia.</p>
            )}
          </Campo>

          <Campo id="endereco" titulo="Endereço de atendimento" erro={erros.endereco}>
            <div className="relative">
              <Icon name="map-marker" className={iconeDoCampo} />
              <input
                className={`${inputComIcone} ${erros.endereco ? inputErro : ""}`}
                type="text"
                id="endereco"
                name="endereco"
                placeholder="Rua, número, bairro"
                autoComplete="street-address"
                value={form.endereco}
                onChange={mudar("endereco")}
              />
            </div>
          </Campo>

          <Campo id="descricao" titulo="Descreva o problema" erro={erros.descricao}>
            <textarea
              className={`${input} resize-y min-h-[100px] ${erros.descricao ? inputErro : ""}`}
              id="descricao"
              name="descricao"
              placeholder="Ex: disjuntor desarmando sozinho, preciso trocar tomadas..."
              value={form.descricao}
              onChange={mudar("descricao")}
            />
          </Campo>

          <dl className="bg-page rounded-sm px-4 py-3.5 mb-[18px] text-[0.9rem]">
            <div className="flex justify-between py-1 text-ink-secondary">
              <dt>Valor do serviço</dt>
              <dd>{brl(pro.precoBase)}</dd>
            </div>
            <div className="flex justify-between py-1 text-ink-secondary">
              <dt>Taxa da plataforma</dt>
              <dd>{brl(taxa)}</dd>
            </div>
            <div className="flex justify-between border-t border-line mt-1.5 pt-2.5 pb-1 font-bold text-ink text-[1rem]">
              <dt>Total estimado</dt>
              <dd>{brl(pro.precoBase + taxa)}</dd>
            </div>
          </dl>

          <Aviso>{Object.keys(erros).length > 0 && "Preencha os campos destacados para continuar."}</Aviso>

          <button type="submit" className={botao("destaque", { largo: true })}>Confirmar e ir para pagamento</button>
          <p className="text-ink-muted text-[0.82rem] text-center mt-3 flex items-start justify-center gap-1.5">
            <Icon name="lock-outline" className="size-4 mt-0.5" /> Pagamento só é liberado ao prestador após a confirmação do serviço.
          </p>
        </form>
      )}
    </aside>
  );
}
