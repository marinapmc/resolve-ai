import { useEffect, useState } from "react";
import Avatar from "../Avatar.jsx";
import { Estrelas } from "../Estado.jsx";
import { api } from "../../lib/api.js";
import { dataCurta } from "../../lib/formatar.js";
import { botao, cardSecao } from "../../lib/ui.js";

// Avaliações do perfil: começa com as recentes (vêm no perfil) e
// "Ver todas" carrega as próximas páginas de /profissionais/:id/avaliacoes.
export default function Avaliacoes({ pro }) {
  const [mais, setMais] = useState({ lista: [], pagina: 0, total: null, carregando: false });

  useEffect(() => setMais({ lista: [], pagina: 0, total: null, carregando: false }), [pro.id]);

  const carregar = async () => {
    setMais((m) => ({ ...m, carregando: true }));
    
    try {
      const pagina = mais.pagina + 1;
      const r = await api(`/profissionais/${pro.id}/avaliacoes`, { params: { pagina, limite: 5 } });
      setMais((m) => ({ lista: [...m.lista, ...r.avaliacoes], pagina, total: r.total, carregando: false }));
    } catch {
      setMais((m) => ({ ...m, carregando: false }));
    }
  };

  const avaliacoes = mais.pagina > 0 ? mais.lista : pro.avaliacoesRecentes ?? [];
  const temMais = (mais.total ?? pro.avaliacoes ?? 0) > avaliacoes.length;

  return (
    <section className={cardSecao} aria-labelledby="titulo-avaliacoes">
      <h2 id="titulo-avaliacoes" className="text-[1.25rem]">Avaliações</h2>
      <p className="mt-1 mb-2 text-[0.9rem] flex items-center gap-2 flex-wrap">
        <Estrelas nota={pro.nota} className="size-4" />
        <strong className="text-ink">{pro.nota.toFixed(1)}</strong> · {pro.avaliacoes} avaliações
      </p>

      {avaliacoes.length === 0 && <p className="text-ink-muted py-4">Este profissional ainda não tem avaliações escritas.</p>}
      <ul>
        {avaliacoes.map((a) => (
          <li key={a.id} className="flex gap-3.5 py-4 border-b border-line last:border-b-0">
            <Avatar nome={a.autor} id={a.id + 2} tamanho="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <strong>{a.autor}</strong>
                <Estrelas nota={a.nota} className="size-4" />
              </div>
              <p className="text-ink-muted text-[0.82rem] mt-0.5">Serviço em {dataCurta(a.data)}</p>
              {a.comentario && <p className="mt-1.5">{a.comentario}</p>}
            </div>
          </li>
        ))}
      </ul>

      {temMais && avaliacoes.length > 0 && (
        <button type="button" className={`${botao("contorno", { largo: true })} mt-3`} onClick={carregar} disabled={mais.carregando}>
          {mais.carregando ? "Carregando…" : mais.pagina === 0 ? "Ver todas as avaliações" : "Ver mais avaliações"}
        </button>
      )}
    </section>
  );
}
