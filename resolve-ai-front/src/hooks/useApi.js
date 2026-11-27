import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";

// Busca dados de um GET e devolve { dados, erro, carregando, recarregar }.
// Refaz a busca quando `caminho` ou `params` mudam. caminho = null não busca nada.
//   const { dados } = useApi(`/profissionais/${id}`);
export function useApi(caminho, params) {
  const [estado, setEstado] = useState({ dados: null, erro: null, carregando: Boolean(caminho) });
  const [versao, setVersao] = useState(0);
  const chaveParams = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!caminho) return;
    const controle = new AbortController();
    setEstado((e) => ({ ...e, erro: null, carregando: true }));

    api(caminho, { params: JSON.parse(chaveParams), signal: controle.signal })
      .then((dados) => setEstado({ dados, erro: null, carregando: false }))
      .catch((erro) => {
        if (erro.name !== "AbortError") setEstado((e) => ({ ...e, erro, carregando: false }));
      });

    return () => controle.abort();
  }, [caminho, chaveParams, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  // Permite atualizar os dados localmente após uma ação (ex.: cancelar pedido).
  const setDados = useCallback((fn) => setEstado((e) => ({ ...e, dados: typeof fn === "function" ? fn(e.dados) : fn })), []);

  return { ...estado, recarregar, setDados };
}
