import { Fragment } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";

// Breadcrumb: <Trilha itens={[["Início", "/"], ["Resultados"]]} />
// O último item (sem link) é a página atual.
export default function Trilha({ itens }) {
  return (
    <nav aria-label="Você está em" className="mb-5">
      <ol className="flex items-center gap-1.5 text-[0.88rem] text-ink-muted flex-wrap">
        {itens.map(([texto, para], i) => (
          <Fragment key={i}>
            {i > 0 && <Icon name="chevron-right" className="size-4" />}
            <li className="min-w-0">
              {para ? (
                <Link to={para} className="hover:text-primary">{texto}</Link>
              ) : (
                <span aria-current="page" className="text-ink-secondary">{texto}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
