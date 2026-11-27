import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";

// Telas de "carregando" e "deu erro", reaproveitadas pelas páginas.

export function Carregando({ texto = "Carregando…" }) {
  return (
    <div className="py-16 text-center text-ink-muted" role="status" aria-live="polite">
      <span className="inline-block size-8 rounded-full border-[3px] border-line border-t-primary animate-spin mb-3" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export function Erro({ erro, aoTentarDeNovo }) {
  return (
    <div className="bg-surface border border-line rounded-md shadow-sm px-7 py-10 text-center max-w-[560px] mx-auto" role="alert">
      <h2 className="mb-2">Algo deu errado</h2>
      <p className="mb-5 text-ink-muted">{erro?.message || "Não foi possível carregar os dados."}</p>
      <div className="flex gap-3 justify-center flex-wrap">
        {aoTentarDeNovo && (
          <button
            type="button"
            onClick={aoTentarDeNovo}
            className="inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full px-[22px] py-3 text-[0.95rem] bg-primary text-white shadow-sm hover:bg-primary-dark"
          >
            Tentar de novo
          </button>
        )}
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full px-[22px] py-3 text-[0.95rem] bg-transparent text-primary border-[1.5px] border-primary hover:bg-primary-light"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

// Aviso inline (erros de formulário/ação).
export function Aviso({ children, tipo = "erro" }) {
  if (!children) return null;
  const cores = tipo === "erro" ? "bg-danger-light text-danger-dark" : "bg-success-light text-success-dark";
  return (
    <p role="alert" className={`${cores} rounded-sm px-3.5 py-2.5 text-[0.88rem] mb-4`}>
      {children}
    </p>
  );
}

// Estrelas de 1 a 5 (preenchidas até `nota`).
export function Estrelas({ nota, className = "size-[18px]" }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-label={`${nota} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" className={`${className} ${n <= Math.round(nota) ? "text-warning" : "text-line"}`} />
      ))}
    </span>
  );
}
