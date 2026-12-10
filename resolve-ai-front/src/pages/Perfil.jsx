import { useSearchParams } from "react-router-dom";

import Pagina from "../components/Pagina.jsx";
import Trilha from "../components/Trilha.jsx";
import { Carregando, Erro } from "../components/Estado.jsx";
import AreaAtendimento from "../components/perfil/AreaAtendimento.jsx";
import Avaliacoes from "../components/perfil/Avaliacoes.jsx";
import CabecalhoPerfil from "../components/perfil/CabecalhoPerfil.jsx";
import FormAgendamento from "../components/perfil/FormAgendamento.jsx";
import { useApi } from "../hooks/useApi.js";
import { cardSecao } from "../lib/ui.js";

export default function Perfil() {
  const [params] = useSearchParams();
  const id = params.get("pro") || "1";

  const { dados: pro, erro, carregando, recarregar } = useApi(`/profissionais/${id}`);

  if (erro) {
    return (
      <Pagina>
        <Erro erro={erro} aoTentarDeNovo={erro.status === 404 ? undefined : recarregar} />
      </Pagina>
    );
  }

  if (carregando || !pro) return <Pagina><Carregando texto="Carregando perfil…" /></Pagina>;

  return (
    <Pagina>
      <Trilha
        itens={[
          ["Início", "/"],
          [pro.categoria, `/catalogo?categoria=${encodeURIComponent(pro.categoria)}`],
          [pro.nome],
        ]}
      />

      <CabecalhoPerfil pro={pro} />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
        <div className="min-w-0">
          <section className={cardSecao} aria-labelledby="titulo-sobre">
            <h2 id="titulo-sobre" className="text-[1.25rem] mb-2.5">Sobre</h2>
            <p>{pro.sobre}</p>
          </section>

          <section className={cardSecao} aria-labelledby="titulo-trabalhos">
            <h2 id="titulo-trabalhos" className="text-[1.25rem] mb-4">Trabalhos anteriores</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 1].map((c, i) => (
                <div key={i} className={`aspect-[4/3] rounded-sm opacity-90 avatar-c${c}`} />
              ))}
            </div>
          </section>

          <AreaAtendimento pro={pro} />
          <Avaliacoes pro={pro} />
        </div>

        <FormAgendamento pro={pro} />
      </div>
    </Pagina>
  );
}
