import { useEffect } from "react";
import Icon from "../Icon.jsx";
import { botao, botaoIcone, input } from "../../lib/ui.js";

const opcao = "flex items-center gap-2.5 py-1 text-[0.9rem] text-ink-secondary cursor-pointer hover:text-ink";
const marcador = "size-[18px] accent-primary shrink-0";

const NOTAS = [[4.5, "4.5 ou mais"], [4, "4.0 ou mais"], [3, "3.0 ou mais"], [null, "Qualquer avaliação"]];
const DISTANCIAS = [[2, "Até 2 km"], [5, "Até 5 km"], [15, "Até 15 km"], [null, "Qualquer distância"]];

// Liga/desliga um item de uma lista sem alterar a original: ["a"] + "b" -> ["a", "b"]
const alternar = (lista, item) => (lista.includes(item) ? lista.filter((i) => i !== item) : [...lista, item]);

function Grupo({ titulo, children, ultimo = false }) {
  return (
    <fieldset className={ultimo ? "pb-2" : "pb-4 mb-4 border-b border-line"}>
      <legend className="font-heading font-semibold text-[1rem] text-ink mb-2.5">{titulo}</legend>
      {children}
    </fieldset>
  );
}

// Filtros do catálogo. No desktop (xl) é uma coluna fixa ao rolar;
// abaixo disso vira um painel deslizante aberto pelo botão "Filtros".
export default function PainelFiltros({ filtros, aoMudar, categorias, atendimentos, total, aberto, aoFechar, aoLimpar, qtdFiltros }) {
  const set = (campo, valor) => aoMudar({ ...filtros, [campo]: valor });

  // Painel aberto no mobile: Esc fecha e a página de trás não rola.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", aoTeclar);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
    };
  }, [aberto, aoFechar]);

  return (
    <>
      <aside
        id="painel-filtros"
        aria-label="Filtros"
        className={[
          "bg-surface flex flex-col",
          // desktop: coluna que acompanha a rolagem, com rolagem própria se for mais alta que a tela
          "xl:sticky xl:top-below-header xl:max-h-[calc(100vh-104px)] xl:border xl:border-line xl:rounded-md xl:shadow-sm",
          // mobile/tablet: gaveta lateral
          "max-xl:fixed max-xl:inset-y-0 max-xl:left-0 max-xl:z-[200] max-xl:w-[min(340px,90vw)] max-xl:transition-transform max-xl:duration-[250ms]",
          aberto ? "max-xl:translate-x-0 max-xl:shadow-lg" : "max-xl:-translate-x-[105%] max-xl:invisible",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-line">
          <h2 className="text-[1.15rem] flex items-center gap-2">
            <Icon name="tune" className="size-5 text-primary" /> Filtros
            {qtdFiltros > 0 && (
              <span className="text-[0.75rem] font-semibold bg-primary text-white rounded-full px-2 py-0.5">{qtdFiltros}</span>
            )}
          </h2>
          {qtdFiltros > 0 && (
            <button type="button" onClick={aoLimpar} className="text-[0.85rem] font-semibold text-primary hover:underline xl:block max-xl:hidden">
              Limpar
            </button>
          )}
          <button type="button" className={`${botaoIcone} xl:hidden`} aria-label="Fechar filtros" onClick={aoFechar}>
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-4">
          <Grupo titulo="Categoria">
            {categorias.map((c) => (
              <label key={c} className={opcao}>
                <input type="checkbox" className={marcador} checked={filtros.categorias.includes(c)} onChange={() => set("categorias", alternar(filtros.categorias, c))} />
                {c}
              </label>
            ))}
          </Grupo>

          <Grupo titulo="Preço base">
            {/* Enter num campo de preço não recarrega a página (não há formulário para enviar). */}
            <form className="grid grid-cols-2 gap-3" onSubmit={(e) => e.preventDefault()}>
              {[["precoMin", "Mínimo", "R$ 0"], ["precoMax", "Máximo", "R$ 500"]].map(([campo, rotulo, exemplo]) => (
                <div key={campo}>
                  <label htmlFor={campo} className="block text-[0.82rem] font-semibold text-ink-muted mb-1">{rotulo}</label>
                  <input
                    id={campo}
                    className={`${input} !py-2.5`}
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder={exemplo}
                    value={filtros[campo]}
                    onChange={(e) => set(campo, e.target.value)}
                  />
                </div>
              ))}
            </form>
          </Grupo>

          <Grupo titulo="Avaliação mínima">
            {NOTAS.map(([v, rotulo]) => (
              <label key={rotulo} className={opcao}>
                <input type="radio" name="nota" className={marcador} checked={filtros.notaMin === v} onChange={() => set("notaMin", v)} />
                {v !== null && <Icon name="star" className="size-4 text-warning" />}
                {rotulo}
              </label>
            ))}
          </Grupo>

          <Grupo titulo="Distância">
            {DISTANCIAS.map(([v, rotulo]) => (
              <label key={rotulo} className={opcao}>
                <input type="radio" name="distancia" className={marcador} checked={filtros.distanciaMax === v} onChange={() => set("distanciaMax", v)} />
                {rotulo}
              </label>
            ))}
          </Grupo>

          <Grupo titulo="Tipo de atendimento" ultimo>
            {Object.entries(atendimentos).map(([valor, rotulo]) => (
              <label key={valor} className={opcao}>
                <input type="checkbox" className={marcador} checked={filtros.atendimento.includes(valor)} onChange={() => set("atendimento", alternar(filtros.atendimento, valor))} />
                {rotulo}
              </label>
            ))}
          </Grupo>
        </div>

        {/* Rodapé fixo da gaveta (só no mobile) */}
        <div className="xl:hidden flex flex-col gap-1 px-5 py-4 border-t border-line bg-surface">
          <button type="button" className={botao("primario", { largo: true })} onClick={aoFechar}>
            Ver {total} {total === 1 ? "resultado" : "resultados"}
          </button>
          <button type="button" className={botao("fantasma", { largo: true })} onClick={aoLimpar} disabled={qtdFiltros === 0}>
            Limpar filtros
          </button>
        </div>
      </aside>

      {aberto && <div className="xl:hidden fixed inset-0 bg-overlay z-[190]" onClick={aoFechar} aria-hidden="true" />}
    </>
  );
}
