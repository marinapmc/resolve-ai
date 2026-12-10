import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import Pagina from "../components/Pagina.jsx";
import Trilha from "../components/Trilha.jsx";
import { Carregando, Erro } from "../components/Estado.jsx";
import LocalAtendimento from "../components/chamado/LocalAtendimento.jsx";
import ResumoChamado from "../components/chamado/ResumoChamado.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../lib/api.js";
import { ano, diaRelativo, paraISO } from "../lib/formatar.js";
import { STATUS_PEDIDO, cardSecao, selo } from "../lib/ui.js";

const hora = (iso) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function PrestadorChamado() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const navigate = useNavigate();
  const { dados: c, erro, recarregar, setDados } = useApi(id ? `/prestador/chamados/${id}` : null);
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

  if (!id) return <Pagina><Erro erro={{ message: "Nenhum chamado selecionado." }} /></Pagina>;
  if (erro) return <Pagina><Erro erro={erro} aoTentarDeNovo={recarregar} /></Pagina>;
  if (!c) return <Pagina><Carregando texto="Carregando chamado…" /></Pagina>;

  const [status, corStatus] = STATUS_PEDIDO[c.status] ?? [c.status, "bg-line text-ink"];
  const recebido = `${diaRelativo(paraISO(new Date(c.criadoEm))).toLowerCase()} às ${hora(c.criadoEm)}`;

  return (
    <Pagina>
      <Trilha itens={[["Painel do prestador", "/prestador"], [`Chamado ${c.id}`]]} />

      <header className="mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[clamp(1.6rem,1.3rem+1.2vw,2.3rem)]">{c.titulo}</h1>
          <span className={`${selo} ${corStatus} before:content-[''] before:size-[7px] before:rounded-full before:bg-current`}>{status}</span>
        </div>
        <p className="text-ink-muted mt-1 text-[0.92rem]">
          Chamado {c.id} · recebido {recebido}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="min-w-0">
          <section className={cardSecao} aria-labelledby="titulo-problema">
            <h2 id="titulo-problema" className="text-[1.25rem] mb-3">Descrição do problema</h2>
            <blockquote className="border-l-4 border-primary bg-primary-soft rounded-r-sm px-4 py-3 text-ink leading-relaxed">
              {c.descricao}
            </blockquote>
          </section>

          <LocalAtendimento chamado={c} />

          <section className={cardSecao} aria-labelledby="titulo-cliente">
            <h2 id="titulo-cliente" className="text-[1.25rem] mb-4">Cliente</h2>
            <div className="flex items-center gap-3.5">
              <Avatar nome={c.cliente?.nome} id={c.cliente?.id} />
              <div className="min-w-0">
                <strong className="block">{c.cliente?.nome ?? "Cliente removido"}</strong>
                <p className="text-ink-muted text-[0.85rem] flex items-center gap-x-2 gap-y-0.5 flex-wrap">
                  {c.cliente?.clienteDesde && <span>Cliente desde {ano(c.cliente.clienteDesde)}</span>}
                  {c.cliente?.notaCliente != null && (
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-secondary">
                      <Icon name="star" className="size-4 text-warning" /> {c.cliente.notaCliente.toFixed(1)} como cliente
                    </span>
                  )}
                </p>
              </div>
            </div>
          </section>
        </div>

        <ResumoChamado chamado={c} enviando={enviando} erro={erroAcao} aoAgir={agir} />
      </div>
    </Pagina>
  );
}
