import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Icon from "../components/Icon.jsx";
import Pagina from "../components/Pagina.jsx";
import Trilha from "../components/Trilha.jsx";
import { Carregando, Erro } from "../components/Estado.jsx";
import BarraBusca from "../components/catalogo/BarraBusca.jsx";
import CardProfissional from "../components/catalogo/CardProfissional.jsx";
import MapaResultados from "../components/catalogo/MapaResultados.jsx";
import PainelFiltros from "../components/catalogo/PainelFiltros.jsx";
import { useAdiado } from "../hooks/useAdiado.js";
import { useApi } from "../hooks/useApi.js";

import { FILTROS_INICIAIS, ORDENACOES, contarFiltros, paramsDaBusca } from "../lib/filtrarProfissionais.js";
import { localPadrao, resolverCidade } from "../lib/geo.js";
import { botao, card, input } from "../lib/ui.js";

// Local inicial: ?cidade= (vindo da Home) ou ?lat=&lng= (localização do usuário).
function localDaUrl(params) {
  const cidade = params.get("cidade")?.trim();
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const temGps = params.has("lat") && Number.isFinite(lat) && Number.isFinite(lng);
  
  if (cidade && temGps) return { rotulo: cidade, lat, lng, fonte: "gps" };
  if (cidade) return { rotulo: cidade, fonte: "cidade", pendente: true }; // ainda precisa ser conferida
  return localPadrao();
}

export default function Catalogo() {
  const [params] = useSearchParams();

  // texto digitado (rascunho) x termo efetivamente buscado (muda só ao enviar o formulário).
  const [rascunho, setRascunho] = useState(params.get("q") ?? "");
  const [termo, setTermo] = useState(params.get("q") ?? "");
  const [local, setLocal] = useState(() => localDaUrl(params));

  const [filtros, setFiltros] = useState(() => {
    const cat = params.get("categoria");
    return cat ? { ...FILTROS_INICIAIS, categorias: [cat] } : FILTROS_INICIAIS;
  });
  const [ordenacao, setOrdenacao] = useState("nota");
  const [visao, setVisao] = useState("lista"); // "lista" | "mapa"
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const fecharFiltros = useCallback(() => setFiltrosAbertos(false), []);

  // Cidade digitada na Home ("araraquara") -> cidade oficial com coordenadas.
  useEffect(() => {
    if (!local?.pendente) return;
    let ativo = true;
    resolverCidade(local.rotulo)
      .then((c) => ativo && setLocal(c ?? { rotulo: local.rotulo, fonte: "cidade" }))
      .catch(() => ativo && setLocal({ rotulo: local.rotulo, fonte: "cidade" }));
    return () => {
      ativo = false;
    };
  }, [local]);

  // Categorias, plurais e tipos de atendimento vêm da API (GET /api/categorias).
  const { dados: meta } = useApi("/categorias");
  const categorias = meta?.categorias ?? [];
  const plural = meta?.pluralCategoria ?? {};

  // A busca roda na API. useAdiado espera o usuário parar de digitar (preço) antes de buscar.
  const paramsBusca = useAdiado(paramsDaBusca(termo, filtros, ordenacao, local?.pendente ? null : local), 250);
  const busca = useApi(local?.pendente ? null : "/profissionais", paramsBusca);
  const resultados = busca.dados?.resultados ?? [];
  const qtdFiltros = contarFiltros(filtros);

  const oque = filtros.categorias.length === 1 ? plural[filtros.categorias[0]] ?? filtros.categorias[0] : "Profissionais";
  const titulo = !local
    ? `${oque} em todas as cidades`
    : local.fonte === "gps"
      ? `${oque} perto de você`
      : `${oque} em ${local.rotulo}`;

  const buscar = () => setTermo(rascunho);

  // Escolher uma sugestão aplica o filtro daquela profissão e limpa o texto.
  const escolherCategoria = (categoria) => {
    setFiltros((f) => ({ ...f, categorias: [categoria] }));
    setRascunho("");
    setTermo("");
  };

  const limpar = () => {
    setFiltros(FILTROS_INICIAIS);
    setRascunho("");
    setTermo("");
  };

  const carregandoPrimeiraVez = (busca.carregando || local?.pendente) && !busca.dados;
  const contagem = carregandoPrimeiraVez
    ? "Buscando profissionais…"
    : `${resultados.length} ${resultados.length === 1 ? "profissional encontrado" : "profissionais encontrados"}`;

  return (
    <Pagina>
      <Trilha itens={[["Início", "/"], ["Resultados da busca"]]} />

      <BarraBusca
        texto={rascunho}
        aoDigitar={setRascunho}
        categorias={categorias}
        aoEscolherCategoria={escolherCategoria}
        local={local}
        aoMudarLocal={setLocal}
        aoBuscar={buscar}
        qtdFiltros={qtdFiltros}
        aoAbrirFiltros={() => setFiltrosAbertos(true)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[272px_1fr] gap-7 items-start">
        <PainelFiltros
          filtros={filtros}
          aoMudar={setFiltros}
          categorias={categorias}
          atendimentos={meta?.atendimentos ?? {}}
          total={resultados.length}
          aberto={filtrosAbertos}
          aoFechar={fecharFiltros}
          aoLimpar={limpar}
          qtdFiltros={qtdFiltros}
        />

        <section aria-labelledby="titulo-resultados" className="min-w-0">
          {/* TÍTULO + VISÃO + ORDENAÇÃO */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between mb-5">
            <div className="min-w-0">
              <h1 id="titulo-resultados" className="text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)]">{titulo}</h1>
              <p className="mt-1 text-[0.9rem]" aria-live="polite">
                {contagem}
                {termo && <> para “{termo}”</>}
                {local?.fonte === "gps" && !carregandoPrimeiraVez && <> · {local.rotulo}</>}
              </p>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap lg:flex-nowrap lg:shrink-0">
              <div className="inline-flex p-1 bg-surface border border-line rounded-full" role="group" aria-label="Forma de exibir">
                {[["lista", "list-ul", "Lista"], ["mapa", "map-alt", "Mapa"]].map(([valor, icone, rotulo]) => (
                  <button
                    key={valor}
                    type="button"
                    aria-pressed={visao === valor}
                    onClick={() => setVisao(valor)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[0.85rem] font-semibold transition ${
                      visao === valor ? "bg-primary text-white" : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <Icon name={icone} className="size-4" /> {rotulo}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-[0.88rem] font-semibold text-ink-secondary">
                <span className="max-sm:sr-only">Ordenar por</span>
                <select className={`${input} !w-auto !py-2 !pl-3 !pr-8 !rounded-full`} value={ordenacao} onChange={(e) => setOrdenacao(e.target.value)}>
                  {Object.entries(ORDENACOES).map(([valor, rotulo]) => (
                    <option key={valor} value={valor}>{rotulo}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* RESULTADOS */}
          {busca.erro ? (
            <Erro erro={busca.erro} aoTentarDeNovo={busca.recarregar} />
          ) : carregandoPrimeiraVez ? (
            <Carregando texto="Buscando profissionais…" />
          ) : resultados.length === 0 ? (
            <SemResultados local={local} aoLimpar={limpar} aoTodasCidades={() => setLocal(null)} />
          ) : (
            <div className={`transition-opacity ${busca.carregando ? "opacity-60" : ""}`} aria-busy={busca.carregando}>
              {visao === "mapa" ? (
                <MapaResultados resultados={resultados} local={local} origem={busca.dados?.origem} />
              ) : (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5" aria-label="Lista de profissionais">
                  {resultados.map((p) => (
                    <li key={p.id}>
                      <CardProfissional profissional={p} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>
    </Pagina>
  );
}

function SemResultados({ local, aoLimpar, aoTodasCidades }) {
  return (
    <div className={`${card} p-8 md:p-10 text-center`}>
      <Icon name="magnify" className="size-12 text-ink-muted mx-auto mb-3" />
      <h2 className="text-[1.25rem] mb-1.5">Nenhum profissional encontrado</h2>
      <p className="mb-5">
        {local ? `Ainda não encontramos profissionais com esses critérios em ${local.rotulo}.` : "Tente buscar por outro termo."}{" "}
        Tente remover alguns filtros{local ? " ou buscar em todas as cidades" : ""}.
      </p>
      <div className="flex gap-2.5 justify-center flex-wrap">
        <button type="button" className={botao("primario")} onClick={aoLimpar}>
          Limpar busca e filtros
        </button>
        {local && (
          <button type="button" className={botao("contorno")} onClick={aoTodasCidades}>
            Ver todas as cidades
          </button>
        )}
      </div>
    </div>
  );
}
