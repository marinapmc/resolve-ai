import { useMemo } from "react";
import CampoCidade from "../CampoCidade.jsx";
import Icon from "../Icon.jsx";
import ListaSugestoes from "../ListaSugestoes.jsx";
import { useListaSugestoes } from "../../hooks/useListaSugestoes.js";
import { sugerirCategorias } from "../../lib/filtrarProfissionais.js";
import { botao, iconeDoCampo, inputComIcone } from "../../lib/ui.js";

// Barra de busca do catálogo: texto (com sugestões de profissão) + cidade + botões.
// Enter no campo de texto busca; com uma sugestão destacada (setas), aplica a profissão.
export default function BarraBusca({ texto, aoDigitar, categorias, aoEscolherCategoria, local, aoMudarLocal, aoBuscar, qtdFiltros, aoAbrirFiltros }) {
  const sugestoes = useMemo(() => sugerirCategorias(categorias, texto), [categorias, texto]);
  const lista = useListaSugestoes({ id: "sugestoes-profissao", itens: sugestoes, aoEscolher: aoEscolherCategoria });

  const enviar = (e) => {
    e.preventDefault();
    lista.fechar();
    aoBuscar();
  };

  return (
    <form
      onSubmit={enviar}
      role="search"
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_auto] gap-2.5 bg-surface border border-line rounded-md shadow-sm p-3 md:p-3.5 mb-6"
    >
      <div className="relative">
        <Icon name="magnify" className={iconeDoCampo} />
        <input
          {...lista.propsInput}
          className={inputComIcone}
          type="search"
          aria-label="Buscar profissão, serviço ou nome"
          placeholder="Ex.: eletricista, pintura, Rafael"
          value={texto}
          onChange={(e) => {
            aoDigitar(e.target.value);
            lista.aoDigitar();
          }}
        />
        <ListaSugestoes
          lista={lista}
          itens={sugestoes}
          rotulo="Profissões sugeridas"
          renderizar={(c) => (
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">{c}</span>
              <span className="text-[0.78rem] text-ink-muted">filtrar profissão</span>
            </span>
          )}
        />
      </div>

      <div>
        <CampoCidade id="local-busca" valor={local} aoMudar={aoMudarLocal} aoEnviar={aoBuscar} rotulo="Cidade da busca" />
      </div>

      <div className="md:col-span-2 xl:col-span-1 flex gap-2.5">
        <button type="submit" className={`${botao("destaque")} flex-1`}>
          <Icon name="magnify" className="size-5" /> Buscar
        </button>
        <button
          type="button"
          className={`${botao("contorno")} xl:hidden flex-1 md:flex-none`}
          onClick={aoAbrirFiltros}
          aria-controls="painel-filtros"
        >
          <Icon name="tune" className="size-5" />
          Filtros{qtdFiltros > 0 && ` (${qtdFiltros})`}
        </button>
      </div>
    </form>
  );
}
