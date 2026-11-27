import { useState } from "react";
import { Link } from "react-router-dom";

import Icon from "../components/Icon.jsx";
import { Aviso, Carregando, Erro } from "../components/Estado.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../lib/api.js";
import { brl, corAvatar, dataMedia, iniciais } from "../lib/formatar.js";

const ABAS = [
  ["todos", "Todos"],
  ["aguardando", "Aguardando"],
  ["confirmado", "Confirmado"],
  ["concluido", "Concluído"],
];

const STATUS = {
  aguardando: ["Aguardando", "bg-warning-light text-warning-dark"],
  confirmado: ["Confirmado", "bg-info-light text-primary-dark"],
  concluido: ["Concluído", "bg-success-light text-success-dark"],
  cancelado: ["Cancelado", "bg-danger-light text-danger-dark"],
  recusado: ["Recusado", "bg-danger-light text-danger-dark"],
};

const btnSm =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-4 py-2 text-[0.85rem] disabled:opacity-60";

export default function Pedidos() {
  const [tab, setTab] = useState("todos");
  // Busca todos uma vez e filtra a aba localmente (as contagens vêm da API).
  const { dados, erro, carregando, recarregar, setDados } = useApi("/pedidos");
  const [ocupado, setOcupado] = useState(null); // id do pedido com ação em andamento
  const [erroAcao, setErroAcao] = useState("");

  // Troca um pedido na lista pelo que a API devolveu e recalcula as contagens.
  const atualizarPedido = (novo) =>
    setDados((d) => {
      const pedidos = d.pedidos.map((p) => (p.id === novo.id ? novo : p));
      const contar = (s) => pedidos.filter((p) => p.status === s).length;
      return {
        pedidos,
        contagens: { todos: pedidos.length, aguardando: contar("aguardando"), confirmado: contar("confirmado"), concluido: contar("concluido") },
      };
    });

  const executar = async (id, acao) => {
    setOcupado(id);
    setErroAcao("");
    try {
      atualizarPedido(await acao());
    } catch (e) {
      setErroAcao(e.message);
    } finally {
      setOcupado(null);
    }
  };

  const cancelar = (p) => {
    if (!window.confirm(`Cancelar o pedido "${p.titulo}" com ${p.profissional?.nome}?`)) return;
    executar(p.id, () => api(`/pedidos/${p.id}/cancelar`, { metodo: "PATCH" }));
  };

  const avaliar = (p, nota) => executar(p.id, () => api(`/pedidos/${p.id}/avaliacao`, { metodo: "POST", corpo: { nota } }));

  const lista = dados ? (tab === "todos" ? dados.pedidos : dados.pedidos.filter((p) => p.status === tab)) : [];

  return (
    <main id="main">
      <div className="container pt-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div>
            <h1>Meus pedidos</h1>
            <p className="mt-1">Acompanhe o status dos seus chamados e avalie os serviços concluídos</p>
          </div>
          <Link
            to="/catalogo"
            className="inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition active:scale-[0.98] px-[22px] py-3 text-[0.95rem] bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md"
          >
            <Icon name="plus" className="size-5" /> Novo chamado
          </Link>
        </div>

        {erro ? (
          <Erro erro={erro} aoTentarDeNovo={recarregar} />
        ) : carregando && !dados ? (
          <Carregando texto="Carregando seus pedidos…" />
        ) : (
          <div>
            <div className="flex gap-1 min-[481px]:gap-2 border-b border-line mb-6 overflow-x-auto" role="tablist">
              {ABAS.map(([valor, rotulo]) => (
                <button
                  key={valor}
                  role="tab"
                  aria-selected={tab === valor}
                  className={`tab-btn px-3 py-2.5 text-[0.85rem] min-[481px]:px-[18px] min-[481px]:py-3 min-[481px]:text-[1rem] font-semibold text-ink-secondary border-b-2 border-transparent whitespace-nowrap [&.active]:text-primary [&.active]:border-primary ${tab === valor ? "active" : ""}`}
                  onClick={() => setTab(valor)}
                >
                  {rotulo} ({dados.contagens[valor] ?? 0})
                </button>
              ))}
            </div>

            <Aviso>{erroAcao}</Aviso>

            <div className="flex flex-col gap-3.5" role="tabpanel">
              {lista.length === 0 && (
                <section className="bg-surface border border-line rounded-md shadow-sm p-10 text-center">
                  <Icon name="clipboard-clock-outline" className="size-12 text-ink-muted mx-auto mb-3" />
                  <h3 className="mb-1.5">Nenhum pedido por aqui</h3>
                  <p className="mb-5">Quando você contratar um serviço, ele aparece nesta lista.</p>
                  <Link to="/catalogo" className={`${btnSm} bg-primary text-white shadow-sm hover:bg-primary-dark`}>Buscar profissionais</Link>
                </section>
              )}

              {lista.map((p) => (
                <CartaoPedido
                  key={p.id}
                  pedido={p}
                  ocupado={ocupado === p.id}
                  aoCancelar={() => cancelar(p)}
                  aoAvaliar={(nota) => avaliar(p, nota)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function CartaoPedido({ pedido: p, ocupado, aoCancelar, aoAvaliar }) {
  const [rotulo, cor] = STATUS[p.status] ?? [p.status, "bg-line text-ink"];
  const podeCancelar = p.status === "aguardando" || p.status === "confirmado";

  return (
    <article className="flex flex-wrap min-[701px]:flex-nowrap items-center gap-4 bg-surface border border-line rounded-md shadow-sm px-5 py-[18px]">
      <div className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 size-14 text-[1.1rem] ${corAvatar(p.profissional?.id)}`}>
        {iniciais(p.profissional?.nome)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-[1.02rem]">{p.titulo}</h3>
          <span className={`inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-3 py-[5px] rounded-full before:content-[''] before:size-[7px] before:rounded-full before:bg-current ${cor}`}>
            {rotulo}
          </span>
        </div>
        <p className="text-ink-muted text-[0.85rem]">
          {p.profissional ? (
            <Link to={`/perfil?pro=${p.profissional.id}`} className="hover:text-primary">
              {p.profissional.nome} · {p.profissional.categoria}
            </Link>
          ) : (
            "Profissional removido"
          )}{" "}
          · {p.id}
        </p>
        <p className="text-ink-muted text-[0.85rem]">
          <Icon name="calendar" className="size-[15px] !align-text-bottom" /> {dataMedia(p.data, p.horario)}
        </p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0 flex-wrap w-full justify-between pt-3 mt-1 border-t border-line min-[701px]:w-auto min-[701px]:justify-end min-[701px]:pt-0 min-[701px]:mt-0 min-[701px]:border-t-0">
        <strong className="font-heading text-[1.05rem] min-w-[92px] text-right">{brl(p.total)}</strong>

        {podeCancelar && (
          <button
            type="button"
            disabled={ocupado}
            onClick={aoCancelar}
            className={`${btnSm} bg-transparent text-danger border-[1.5px] border-danger hover:bg-danger-light`}
          >
            {ocupado ? "Cancelando…" : "Cancelar"}
          </button>
        )}

        {p.status === "concluido" &&
          (p.avaliacao ? (
            <span className="inline-flex items-center gap-1 text-[0.85rem] text-ink-muted font-semibold">
              <Icon name="star" className="size-[18px] text-warning" /> Você avaliou: {p.avaliacao.nota.toFixed(1)}
            </span>
          ) : (
            <AvaliarEstrelas desabilitado={ocupado} aoEscolher={aoAvaliar} />
          ))}
      </div>
    </article>
  );
}

// 5 estrelas clicáveis: passa o mouse para ver a nota e clica para enviar.
function AvaliarEstrelas({ desabilitado, aoEscolher }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="inline-flex gap-0.5" role="group" aria-label="Avaliar serviço" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={desabilitado}
          aria-label={`Avaliar com ${n} ${n === 1 ? "estrela" : "estrelas"}`}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          onClick={() => aoEscolher(n)}
          className={`transition-colors duration-100 disabled:opacity-60 ${n <= hover ? "text-warning" : "text-line-strong"}`}
        >
          <Icon name="star" className="size-5" />
        </button>
      ))}
    </div>
  );
}
