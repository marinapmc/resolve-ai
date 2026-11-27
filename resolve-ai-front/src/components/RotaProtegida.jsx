import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Carregando } from "./Estado.jsx";

// Só mostra a página se houver alguém logado (e do tipo certo, se `tipo` for passado).
// Sem login, manda para /entrar e volta para cá depois.
export default function RotaProtegida({ tipo, children }) {
  const { usuario, carregando } = useAuth();
  const { pathname, search } = useLocation();

  if (carregando) return <main id="main" className="container"><Carregando /></main>;

  if (!usuario) {
    const voltar = encodeURIComponent(pathname + search);
    
    return <Navigate to={`/entrar?voltar=${voltar}`} replace />;
  }

  if (tipo && usuario.tipo !== tipo) {
    return (
      <main id="main">
        <div className="container pt-8 pb-16">
          <section className="bg-surface border border-line rounded-md shadow-sm px-7 py-10 text-center max-w-[560px] mx-auto">
            <h1 className="mb-2">Área exclusiva para {tipo === "prestador" ? "prestadores" : "clientes"}</h1>
            <p className="mb-5 text-ink-muted">
              Você entrou como {usuario.tipo}. {tipo === "prestador" ? "Crie uma conta de prestador para oferecer serviços." : "Entre com uma conta de cliente para contratar serviços."}
            </p>
            <Link
              to={usuario.tipo === "prestador" ? "/prestador" : "/pedidos"}
              className="inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full px-[22px] py-3 text-[0.95rem] bg-primary text-white shadow-sm hover:bg-primary-dark"
            >
              Ir para minha área
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return children;
}
