import { Link } from "react-router-dom";

// Menu suspenso do avatar no Header: nome, e-mail, atalho para a área do usuário e "Sair".
// Uso: {aberto && <MenuUsuario usuario={usuario} aoSair={fazerLogout} />}
export default function MenuUsuario({ usuario, aoSair }) {
  const prestador = usuario.tipo === "prestador";

  return (
    <div role="menu" className="absolute right-0 top-11 w-60 bg-surface border border-line rounded-md shadow-lg py-2 z-[110]">
      <div className="px-4 py-2 border-b border-line mb-1">
        <strong className="block text-[0.9rem] truncate">{usuario.nome}</strong>
        <span className="block text-ink-muted text-[0.8rem] truncate">{usuario.email}</span>
      </div>
      <Link role="menuitem" to={prestador ? "/prestador" : "/pedidos"} className="block px-4 py-2 text-[0.9rem] hover:bg-page">
        {prestador ? "Painel do prestador" : "Meus pedidos"}
      </Link>
      <button role="menuitem" type="button" onClick={aoSair} className="block w-full text-left px-4 py-2 text-[0.9rem] text-danger hover:bg-page">
        Sair
      </button>
    </div>
  );
}
