import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import Icon from "../components/Icon.jsx";
import { Aviso, Carregando, Erro } from "../components/Estado.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../lib/api.js";
import { ano, brl, corAvatar, diaRelativo, iniciais, km, paraISO } from "../lib/formatar.js";

const btn =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-[22px] py-3 text-[0.95rem] w-full disabled:opacity-60";
const card = "bg-surface border border-line rounded-md shadow-sm";

const STATUS = {
  confirmado: "Você aceitou este chamado.",
  concluido: "Serviço concluído.",
  recusado: "Você recusou este chamado.",
  cancelado: "O cliente cancelou este chamado.",
};

const hora = (iso) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function PrestadorChamado() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const navigate = useNavigate();
  const { dados: c, erro, recarregar, setDados } = useApi(id ? `/prestador/chamados/${id}` : null);
  const { dados: painel } = useApi("/prestador/painel");
  const [enviando, setEnviando] = useState(null);
  const [erroAcao, setErroAcao] = useState("");

  const agir = async (acao) => {
    setEnviando(acao);
    setErroAcao("");
    try {
      const atualizado = await api(`/prestador/chamados/${id}/${acao}`, { metodo: "POST" });
      if (acao === "concluir") setDados(atualizado);
      else navigate("/prestador");
    } catch (e) {
      setErroAcao(e.message);
    } finally {
      setEnviando(null);
    }
  };

  if (!id) {
    return (
      <main id="main">
        <div className="container pt-8 pb-16">
          <Erro erro={{ message: "Nenhum chamado selecionado." }} />
        </div>
      </main>
    );
  }
  if (erro) return <main id="main"><div className="container pt-8 pb-16"><Erro erro={erro} aoTentarDeNovo={recarregar} /></div></main>;
  if (!c) return <main id="main" className="container"><Carregando texto="Carregando chamado…" /></main>;

  const pendente = c.status === "aguardando";
  const quando = `${diaRelativo(c.data)}, ${c.horario}`;

  return (
    <main id="main">
      <div className="container pt-8 pb-16">
        <nav className="flex items-center gap-1.5 text-[0.88rem] text-ink-muted mb-5 flex-wrap" aria-label="breadcrumb">
          <Link to="/prestador" className="hover:text-primary">Painel do prestador</Link>
          <Icon name="chevron-right" className="size-4" />
          <span>Detalhe do chamado</span>
        </nav>
        <h1>{c.titulo}</h1>
        <p className="text-ink-muted mb-6">
          Chamado {c.id} · recebido {diaRelativo(paraISO(new Date(c.criadoEm))).toLowerCase()} às {hora(c.criadoEm)}
          {pendente && (c.minutosParaExpirar > 0 ? ` · expira em ${c.minutosParaExpirar} minutos` : " · prazo de resposta encerrado")}
        </p>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
          <div>
            <section className={`${card} px-7 py-6 mb-5`}>
              <h2 className="mb-3.5">Cliente</h2>
              <div className="flex items-center gap-3.5">
                <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-14 text-[1.1rem] ${corAvatar(c.cliente?.id)}`}>
                  {iniciais(c.cliente?.nome)}
                </div>
                <div className="flex-1">
                  <strong>{c.cliente?.nome}</strong>
                  <p className="text-ink-muted text-[0.85rem]">
                    Cliente ResolveAí desde {ano(c.cliente?.clienteDesde)}
                    {c.cliente?.notaCliente != null && (
                      <>
                        {" "}·{" "}
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[0.9rem]">
                          <Icon name="star" className="size-[15px] text-warning" /> {c.cliente.notaCliente.toFixed(1)} como cliente
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </section>

            <section className={`${card} px-7 py-6 mb-5`}>
              <h2 className="mb-3.5">Descrição do problema</h2>
              <p>“{c.descricao}”</p>
            </section>

            <section className={`${card} px-7 py-6 mb-5`}>
              <h2 className="mb-3.5">Local do atendimento</h2>
              <p className="text-ink-muted mb-3.5">
                <Icon name="map-marker" className="size-4 !align-text-bottom" /> {c.endereco}
                {c.bairro ? ` — ${c.bairro}` : ""} · {km(c.distanciaKm)} de você
              </p>
              <div className="aspect-[16/7] rounded-md bg-page bg-map-stripes border border-dashed border-line-strong flex items-center justify-center gap-2 text-ink-muted font-semibold text-[0.9rem]">
                <Icon name="map-outline" className="size-5" /> Mapa ilustrativo (mock-up)
              </div>
            </section>
          </div>

          <aside className={`${card} p-6 xl:sticky xl:top-below-header`}>
            <h2 className="mb-1">{pendente ? "Aceitar chamado?" : "Resumo do chamado"}</h2>
            <p className="text-ink-muted text-[0.85rem]">
              {quando}
              {painel?.prestador && ` — ${painel.prestador.categoria}`}
            </p>
            <strong className="font-heading text-[1.8rem]">{brl(c.valorServico)}</strong>
            <ul>
              <li><Icon name="calendar" className="size-5" /> {quando}</li>
              <li><Icon name="map-marker" className="size-5" /> {km(c.distanciaKm)} de distância</li>
              <li><Icon name="cash-multiple" className="size-5" /> Pagamento garantido pela plataforma</li>
            </ul>

            <div className="mt-[18px]">
              <Aviso>{erroAcao}</Aviso>
            </div>

            {pendente ? (
              <>
                <div className="flex flex-col gap-2.5">
                  <button
                    className={`${btn} bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md`}
                    type="button"
                    disabled={Boolean(enviando)}
                    onClick={() => agir("aceitar")}
                  >
                    <Icon name="check" className="size-5" /> {enviando === "aceitar" ? "Aceitando…" : "Aceitar chamado"}
                  </button>
                  <button
                    className={`${btn} bg-transparent text-danger border-[1.5px] border-danger hover:bg-danger-light`}
                    type="button"
                    disabled={Boolean(enviando)}
                    onClick={() => agir("recusar")}
                  >
                    <Icon name="close" className="size-5" /> {enviando === "recusar" ? "Recusando…" : "Recusar"}
                  </button>
                </div>
                {c.minutosParaExpirar > 0 && (
                  <div className="flex items-center gap-2 bg-warning-light text-warning-dark px-3.5 py-2.5 rounded-sm text-[0.85rem] font-semibold mt-4">
                    <Icon name="clock-outline" className="size-5" /> Responda em até {c.minutosParaExpirar} minutos
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="bg-page rounded-sm px-3.5 py-2.5 text-[0.9rem] font-semibold">{STATUS[c.status]}</p>
                {c.status === "confirmado" && (
                  <button
                    className={`${btn} bg-success text-white shadow-sm hover:opacity-90 mt-3`}
                    type="button"
                    disabled={Boolean(enviando)}
                    onClick={() => agir("concluir")}
                  >
                    <Icon name="check-circle" className="size-5" /> {enviando ? "Salvando…" : "Marcar como concluído"}
                  </button>
                )}
              </>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
