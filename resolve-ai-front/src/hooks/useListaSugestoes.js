import { useState } from "react";

// Comportamento de teclado/foco de um campo com lista de sugestões (combobox).
// Compartilhado pela busca de profissão e pelo campo de cidade.
//
//   const lista = useListaSugestoes({ itens, aoEscolher, aoEnviar });
//   <input {...lista.propsInput} />  e  lista.aberta / lista.ativo / lista.propsItem(i)
//
// Enter: com um item destacado, escolhe o item; sem destaque, chama aoEnviar
// (ou deixa o formulário ser enviado normalmente, se aoEnviar não for passado).
export function useListaSugestoes({ id, itens, aoEscolher, aoEnviar }) {
  const [focado, setFocado] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const aberta = focado && itens.length > 0;

  const escolher = (item) => {
    setAtivo(-1);
    setFocado(false);
    aoEscolher(item);
  };

  const fechar = () => {
    setAtivo(-1);
    setFocado(false);
  };

  const aoTeclar = (e) => {
    if (e.key === "Enter") {
      if (aberta && ativo >= 0) {
        e.preventDefault(); // não envia o formulário: usa a sugestão destacada
        escolher(itens[ativo]);
        return;
      }
      fechar();
      if (aoEnviar) {
        e.preventDefault();
        aoEnviar();
      }
      return;
    }
    if (e.key === "Escape") return fechar();
    if (!aberta) {
      if (e.key === "ArrowDown" && itens.length) setFocado(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => (i + 1) % itens.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => (i <= 0 ? itens.length - 1 : i - 1));
    }
  };

  return {
    aberta,
    ativo,
    fechar,
    // Chamar no onChange do input: reabre a lista e tira o destaque.
    aoDigitar: () => {
      setAtivo(-1);
      setFocado(true);
    },
    propsInput: {
      role: "combobox",
      "aria-expanded": aberta,
      "aria-controls": id,
      "aria-autocomplete": "list",
      "aria-activedescendant": aberta && ativo >= 0 ? `${id}-${ativo}` : undefined,
      autoComplete: "off",
      onFocus: () => setFocado(true),
      onBlur: fechar,
      onKeyDown: aoTeclar,
    },
    propsLista: { id, role: "listbox" },
    propsItem: (i) => ({
      id: `${id}-${i}`,
      role: "option",
      "aria-selected": i === ativo,
      // onMouseDown (e não onClick): roda antes do onBlur do input, que fecharia a lista.
      onMouseDown: (e) => {
        e.preventDefault();
        escolher(itens[i]);
      },
      onMouseEnter: () => setAtivo(i),
      onMouseLeave: () => setAtivo(-1),
    }),
  };
}
