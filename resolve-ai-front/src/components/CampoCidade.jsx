import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";
import ListaSugestoes from "./ListaSugestoes.jsx";
import { useAdiado } from "../hooks/useAdiado.js";
import { useApi } from "../hooks/useApi.js";
import { useListaSugestoes } from "../hooks/useListaSugestoes.js";
import { comCoordenadas, minhaLocalizacao, resolverCidade } from "../lib/geo.js";
import { iconeDoCampo, inputComIcone } from "../lib/ui.js";

// Campo de cidade com autocomplete (municípios do IBGE) e botão "usar minha localização".
//
//   <CampoCidade valor={local} aoMudar={setLocal} />
//
// `valor` é o local confirmado ({ rotulo, lat?, lng?, fonte }) ou null (todas as cidades).
// O texto digitado só vira um local ao escolher uma sugestão, apertar Enter ou sair do campo.
// aoEnviar(local) é chamado no Enter, depois de confirmar a cidade.
export default function CampoCidade({ id = "cidade", valor, aoMudar, aoEnviar, name, className = inputComIcone, rotulo = "Cidade" }) {
  const [texto, setTexto] = useState(valor?.rotulo ?? "");
  const [ocupado, setOcupado] = useState(null); // "gps" | "resolvendo" | null
  const [erro, setErro] = useState("");

  // Quando o local muda por fora (ex.: limpar filtros), o texto acompanha.
  useEffect(() => setTexto(valor?.rotulo ?? ""), [valor?.rotulo]);

  const termo = useAdiado(texto.trim(), 250);
  const buscarSugestoes = termo.length >= 2 && termo !== valor?.rotulo;
  const { dados } = useApi(buscarSugestoes ? "/geo/cidades" : null, { q: termo, limite: 6 });
  const sugestoes = buscarSugestoes && termo === texto.trim() ? dados?.cidades ?? [] : [];

  const confirmar = async (promessa, tipo) => {
    setOcupado(tipo);
    setErro("");
    try {
      const local = await promessa;
      if (local) {
        setTexto(local.rotulo);
        aoMudar(local);
        return { ok: true, local };
      }
      setErro("Cidade não encontrada. Escolha uma das sugestões.");
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(null);
    }
    return { ok: false };
  };

  // Texto livre -> cidade. Vazio = todas as cidades.
  // Devolve { ok, local } com o local que passou a valer.
  const confirmarTexto = async () => {
    const t = texto.trim();
    if (ocupado || t === (valor?.rotulo ?? "")) return { ok: true, local: valor };
    if (!t) {
      setErro("");
      aoMudar(null);
      return { ok: true, local: null };
    }
    return confirmar(resolverCidade(t), "resolvendo");
  };

  const lista = useListaSugestoes({
    id: `${id}-sugestoes`,
    itens: sugestoes,
    aoEscolher: (cidade) => {
      setTexto(cidade.rotulo);
      confirmar(comCoordenadas(cidade.rotulo), "resolvendo");
    },
    // Enter: confirma o texto e avisa quem usa o campo, já com o local resolvido.
    aoEnviar: async () => {
      const { ok, local } = await confirmarTexto();
      if (ok && aoEnviar) aoEnviar(local);
    },
  });

  const usarGps = () => confirmar(minhaLocalizacao(), "gps");

  return (
    <div className="relative">
      <Icon name={valor?.fonte === "gps" ? "current-location" : "map-marker"} className={`${iconeDoCampo} ${valor?.fonte === "gps" ? "!text-primary" : ""}`} />
      <input
        {...lista.propsInput}
        id={id}
        name={name}
        type="text"
        aria-label={rotulo}
        aria-describedby={erro ? `${id}-erro` : undefined}
        placeholder="Cidade (ex.: São Carlos)"
        className={`${className} !pr-12`}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setErro("");
          lista.aoDigitar();
        }}
        onBlur={(e) => {
          lista.propsInput.onBlur(e);
          confirmarTexto();
        }}
      />
      <button
        type="button"
        onClick={usarGps}
        disabled={Boolean(ocupado)}
        title="Usar minha localização"
        aria-label="Usar minha localização"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 size-9 inline-flex items-center justify-center rounded-full text-primary hover:bg-primary-light disabled:opacity-60"
      >
        {ocupado ? (
          <span className="size-4 rounded-full border-2 border-line border-t-primary animate-spin" aria-hidden="true" />
        ) : (
          <Icon name="target-lock" className="size-5" />
        )}
      </button>
      <ListaSugestoes
        lista={lista}
        itens={sugestoes}
        rotulo="Cidades sugeridas"
        renderizar={(c) => (
          <span className="flex items-center gap-2">
            <Icon name="map-marker" className="size-4 opacity-60" />
            <span className="font-semibold">{c.nome}</span>
            <span className="text-ink-muted text-[0.85rem]">{c.uf}</span>
          </span>
        )}
      />
      {erro && (
        <p id={`${id}-erro`} role="alert" className="absolute left-0 right-0 top-full mt-1 z-20 text-[0.8rem] text-danger-dark bg-danger-light rounded-sm px-3 py-1.5">
          {erro}
        </p>
      )}
    </div>
  );
}
